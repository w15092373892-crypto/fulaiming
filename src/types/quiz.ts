export type QuestionType =
  | 'single'
  | 'multiple'
  | 'boolean'
  | 'blank'
  | 'term'
  | 'short'
  | 'chapter_quiz';

export interface SubjectMeta {
  id: string;
  name: string;
  shortName: string;
  description: string;
  badge?: string;
}

export interface Question {
  id: string;
  source?: string;
  subject?: string; // 所属科目 id，默认 'pathology'
  type: QuestionType;
  typeName: string;
  chapterKey: string;
  chapterName: string;
  question: string;
  options?: string[] | null;
  answerRaw: number | number[] | string[][] | string | boolean;
  answerText: string;
  explanation?: string | null;
  swappableBlanks?: boolean;
  image?: string | null;
  imageCaption?: string | null;
  confusionNote?: string | null;
  custom?: boolean;
}

export interface WrongRecord {
  questionId: string;
  wrongCount: number;
  consecutiveCorrect: number;
  firstWrongAt: number;
  lastWrongAt: number;
  lastReviewedAt?: number;
  ebbinghausStage: number;
  mastered: boolean;
}

export interface FavoriteRecord {
  questionId: string;
  addedAt: number;
  tags: string[];
}

export interface ExamResult {
  id: string;
  createdAt: number;
  durationSec: number;
  timeLimitMin: number;
  totalQuestions: number;
  correctCount: number;
  score: number;
  questionIds: string[];
  wrongQuestionIds: string[];
  chapterStats: Record<string, { total: number; correct: number }>;
}

export interface UserPreferences {
  holidayDate: string; // 'YYYY-MM-DD'，默认 '2027-01-13'
  holidayLabel: string; // 默认 '放假'
  dailyGoal: number; // 默认 20
  fontScale: 'sm' | 'md' | 'lg'; // 题干与选项字号
  autoAdvance: boolean; // 答对后柔和自动切下一题
}

export interface LastSessionSnapshot {
  title: string;
  subtitle?: string;
  mode: QuizMode;
  subjectId: string;
  questionIds: string[];
  currentIndex: number;
  updatedAt: number;
}

export interface UserData {
  version: number;
  updatedAt: number;
  dailyActivity: Record<string, number>;
  answeredMap: Record<string, { lastCorrect: boolean; attempts: number; correctCount: number; lastAt: number }>;
  wrongBook: Record<string, WrongRecord>;
  favorites: Record<string, FavoriteRecord>;
  notes: Record<string, string>;
  customTags: string[];
  examHistory: ExamResult[];
  customQuestions: Question[];
  preferences: UserPreferences;
  lastSession: LastSessionSnapshot | null;
}

export type NavTab = 'home' | 'practice' | 'exam' | 'review' | 'bank' | 'download' | 'me' | 'admin';

export type QuizMode = 'practice' | 'recite' | 'wrong_redo' | 'daily';

export interface ActiveQuizSession {
  title: string;
  subtitle?: string;
  mode: QuizMode;
  questionIds: string[];
  initialIndex?: number;
  returnTab: NavTab;
}
