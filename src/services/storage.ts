import type { Question, UserData, UserPreferences, WrongRecord } from '../types/quiz';
import { DEFAULT_TAGS } from '../data/chapters';

const STORAGE_KEY = 'patho_shua_user_data_v1'; // 保持原 key 确保老用户刷题进度无损继承！

export const EBBINGHAUS_INTERVALS_DAYS = [1, 2, 4, 7, 15];

export const DEFAULT_PREFERENCES: UserPreferences = {
  holidayDate: '2027-01-13',
  holidayLabel: '放假',
  dailyGoal: 20,
  fontScale: 'md',
  autoAdvance: false,
};

export function formatDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCountdownDays(targetDateStr: string): number {
  const parts = targetDateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return 0;
  const target = new Date(parts[0], parts[1] - 1, parts[2]);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / (24 * 3600 * 1000));
}

export function createEmptyUserData(): UserData {
  return {
    version: 2,
    updatedAt: Date.now(),
    dailyActivity: {},
    answeredMap: {},
    wrongBook: {},
    favorites: {},
    notes: {},
    customTags: [...DEFAULT_TAGS],
    examHistory: [],
    customQuestions: [],
    preferences: { ...DEFAULT_PREFERENCES },
    lastSession: null,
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
      preferences: { ...DEFAULT_PREFERENCES, ...(parsed.preferences || {}) },
      lastSession: parsed.lastSession || null,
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

export function calculateStreakDays(dailyActivity: Record<string, number>): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let streak = 0;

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

export function getNextReviewTimestamp(record: WrongRecord): number {
  const base = record.lastReviewedAt || record.lastWrongAt;
  const stageIdx = Math.min(record.ebbinghausStage, EBBINGHAUS_INTERVALS_DAYS.length - 1);
  const hours = record.ebbinghausStage === 0 && !record.lastReviewedAt ? 0 : EBBINGHAUS_INTERVALS_DAYS[stageIdx] * 24;
  return base + hours * 3600 * 1000;
}

export function getDueReviewQuestionIds(wrongBook: Record<string, WrongRecord>, now: number = Date.now()): string[] {
  return Object.values(wrongBook)
    .filter((rec) => !rec.mastered && getNextReviewTimestamp(rec) <= now)
    .sort((a, b) => a.lastWrongAt - b.lastWrongAt)
    .map((r) => r.questionId);
}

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
