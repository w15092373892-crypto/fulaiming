import type { Question, UserData, WrongRecord } from '../types/quiz';
import { DEFAULT_TAGS } from '../data/chapters';

const STORAGE_KEY = 'patho_shua_user_data_v1';

/** 艾宾浩斯遗忘曲线复习间隔（天） */
export const EBBINGHAUS_INTERVALS_DAYS = [1, 2, 4, 7, 15];

export function formatDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createEmptyUserData(): UserData {
  return {
    version: 1,
    updatedAt: Date.now(),
    dailyActivity: {},
    answeredMap: {},
    wrongBook: {},
    favorites: {},
    notes: {},
    customTags: [...DEFAULT_TAGS],
    examHistory: [],
    customQuestions: [],
  };
}

export function loadUserData(): UserData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyUserData();
    const parsed = JSON.parse(raw) as Partial<UserData>;
    const base = createEmptyUserData();
    return {
      ...base,
      ...parsed,
      dailyActivity: parsed.dailyActivity || {},
      answeredMap: parsed.answeredMap || {},
      wrongBook: parsed.wrongBook || {},
      favorites: parsed.favorites || {},
      notes: parsed.notes || {},
      customTags: parsed.customTags?.length ? parsed.customTags : base.customTags,
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
      customQuestions: Array.isArray(parsed.customQuestions) ? parsed.customQuestions : [],
    };
  } catch {
    return createEmptyUserData();
  }
}

export function saveUserData(data: UserData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, updatedAt: Date.now() }));
  } catch (err) {
    console.warn('本地存储写入失败：', err);
  }
}

/** 计算连续打卡天数 */
export function calculateStreakDays(dailyActivity: Record<string, number>): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let streak = 0;

  // 若今天已刷题，从今天往回数；若今天还没刷，从昨天往回数，保持温润鼓励
  const todayKey = formatDateKey(today);
  const startOffset = (dailyActivity[todayKey] || 0) > 0 ? 0 : 1;

  for (let i = startOffset; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const k = formatDateKey(d);
    if ((dailyActivity[k] || 0) > 0) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

/** 计算某条错题的下次艾宾浩斯建议复习时间 */
export function getNextReviewTimestamp(record: WrongRecord): number {
  const base = record.lastReviewedAt || record.lastWrongAt;
  const stageIdx = Math.min(record.ebbinghausStage, EBBINGHAUS_INTERVALS_DAYS.length - 1);
  // 若从未复习过（stage 0 且刚做错），12小时后即可进入今日待复习队列，避免用户刚加错题看不到提醒
  const hours = record.ebbinghausStage === 0 && !record.lastReviewedAt ? 0 : EBBINGHAUS_INTERVALS_DAYS[stageIdx] * 24;
  return base + hours * 3600 * 1000;
}

/** 获取所有今日到期（艾宾浩斯待复习）的未斩错题 ID */
export function getDueReviewQuestionIds(wrongBook: Record<string, WrongRecord>, now: number = Date.now()): string[] {
  return Object.values(wrongBook)
    .filter((rec) => !rec.mastered && getNextReviewTimestamp(rec) <= now)
    .sort((a, b) => a.lastWrongAt - b.lastWrongAt)
    .map((r) => r.questionId);
}

/** 填空题文本标准化判分 */
export function normalizeBlankText(s: string): string {
  return String(s)
    .trim()
    .toLowerCase()
    .replace(/[\s，,。.、；;：:（）()"'“”‘’\-]/g, '');
}

export function gradeBlankAnswers(question: Question, userInputs: string[]): { allCorrect: boolean; perBlank: boolean[] } {
  const raw = question.answerRaw;
  if (!Array.isArray(raw)) return { allCorrect: false, perBlank: [] };
  const groups = raw as string[][];

  const matchesGroup = (val: string, accepted: string[]) => {
    const norm = normalizeBlankText(val);
    if (!norm) return false;
    return accepted.some((acc) => normalizeBlankText(acc) === norm);
  };

  if (question.swappableBlanks && groups.length === 2) {
    const direct = [matchesGroup(userInputs[0] || '', groups[0]), matchesGroup(userInputs[1] || '', groups[1])];
    const swapped = [matchesGroup(userInputs[0] || '', groups[1]), matchesGroup(userInputs[1] || '', groups[0])];
    const best = swapped.filter(Boolean).length > direct.filter(Boolean).length ? swapped : direct;
    return { allCorrect: best.every(Boolean), perBlank: best };
  }

  const perBlank = groups.map((g, i) => matchesGroup(userInputs[i] || '', Array.isArray(g) ? g : [String(g)]));
  return { allCorrect: perBlank.every(Boolean), perBlank };
}

/** 客观题（单选/多选/判断）自动判分 */
export function gradeObjectiveQuestion(question: Question, selected: number[]): boolean {
  if (question.type === 'single' || question.type === 'boolean') {
    const target = typeof question.answerRaw === 'boolean' ? (question.answerRaw ? 0 : 1) : Number(question.answerRaw);
    return selected.length === 1 && selected[0] === target;
  }
  if (question.type === 'multiple') {
    const expected = Array.isArray(question.answerRaw)
      ? [...(question.answerRaw as number[])].sort((a, b) => a - b)
      : [];
    const actual = [...selected].sort((a, b) => a - b);
    return expected.length === actual.length && expected.every((v, idx) => v === actual[idx]);
  }
  return false;
}
