export type QuestionType =
  | 'single'
  | 'multiple'
  | 'boolean'
  | 'blank'
  | 'term'
  | 'short'
  | 'chapter_quiz';

export interface Question {
  id: string;
  source?: string;
  type: QuestionType;
  typeName: string;
  chapterKey: string;
  chapterName: string;
  question: string;
  options?: string[] | null; // 纯选项文本，不含 "A. " 前缀，便于灵活渲染
  answerRaw: number | number[] | string[][] | string | boolean;
  answerText: string; // 人类可读完整答案
  explanation?: string | null;
  swappableBlanks?: boolean;
  image?: string | null; // 病理切片 / 大体标本高清图 URL 或 DataURI
  imageCaption?: string | null;
  confusionNote?: string | null; // 易混淆概念对比提示
  custom?: boolean; // 是否为用户导入的自定义题目
}

export interface WrongRecord {
  questionId: string;
  wrongCount: number;
  consecutiveCorrect: number; // 连续做对次数（>=2 自动斩题）
  firstWrongAt: number;
  lastWrongAt: number;
  lastReviewedAt?: number;
  ebbinghausStage: number; // 0->1天, 1->2天, 2->4天, 3->7天, 4->15天
  mastered: boolean; // 已斩掉
}

export interface FavoriteRecord {
  questionId: string;
  addedAt: number;
  tags: string[];
}

export interface AttemptRecord {
  questionId: string;
  isCorrect: boolean;
  timestamp: number;
  chapterKey: string;
}

export interface ExamResult {
  id: string;
  createdAt: number;
  durationSec: number;
  timeLimitMin: number;
  totalQuestions: number;
  correctCount: number;
  score: number; // 0-100
  questionIds: string[];
  wrongQuestionIds: string[];
  chapterStats: Record<string, { total: number; correct: number }>;
}

export interface UserData {
  version: number;
  updatedAt: number;
  dailyActivity: Record<string, number>; // 'YYYY-MM-DD' -> count
  answeredMap: Record<string, { lastCorrect: boolean; attempts: number; correctCount: number; lastAt: number }>;
  wrongBook: Record<string, WrongRecord>;
  favorites: Record<string, FavoriteRecord>;
  notes: Record<string, string>; // questionId -> 个人口诀/笔记
  customTags: string[];
  examHistory: ExamResult[];
  customQuestions: Question[];
}

export type NavTab = 'home' | 'practice' | 'exam' | 'review' | 'bank' | 'download';

export type QuizMode = 'practice' | 'recite' | 'wrong_redo' | 'daily';

export interface ActiveQuizSession {
  title: string;
  subtitle?: string;
  mode: QuizMode;
  questionIds: string[];
  initialIndex?: number;
  returnTab: NavTab;
}
