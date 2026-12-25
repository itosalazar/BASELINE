export type CategoryId = 'worth' | 'impostor' | 'gratitude' | 'negative' | 'relationships' | 'purpose' | 'resilience' | 'life';
export type Answer = 'yes' | 'no' | 'unsure';

export interface Statement {
  id: number;
  text: string;
  category: CategoryId;
  subcategory: string;
  /** Framing only. It says nothing about what an answer means. */
  polarity: 'affirming' | 'self-critical';
  protocol: 'rapid';
  intensity: 1 | 2 | 3;
  active: boolean;
  followUp?: string;
}

export interface Response {
  statementId: number;
  sessionId: string;
  /** Wall-clock times, for the record. Latency never comes from these. */
  shownAt: number;
  answeredAt: number;
  /** From the monotonic clock. null when skipped or when the statement was interrupted. */
  latencyMs: number | null;
  answer: Answer | null;
  skipped: boolean;
}

export interface Session {
  id: string;
  startedAt: number;
  endedAt: number | null;
  planned: number[];
  responses: Response[];
}

export type EntryCategory = 'accomplishment' | 'moment' | 'connection' | 'insight' | 'overcome' | 'strength' | 'forward';

export interface Entry {
  id: string;
  createdAt: number;
  updatedAt: number;
  category: EntryCategory;
  text: string;
  source: 'manual' | 'reflection' | 'paper';
  statementId?: number;
  audioId?: string;
  offerInReset: boolean;
}

export interface ReflectionItem {
  questionId: string;
  text: string;
  audioId?: string;
}

export interface Reflection {
  id: string;
  medium: 'app' | 'paper';
  startedAt: number;
  finishedAt: number | null;
  position: number;
  items: ReflectionItem[];
}

export interface ResetRecord { id: string; at: number }

export interface Settings {
  onboarded: boolean;
  hasJournal: boolean;
  statementsPerSession: 15 | 20 | 25;
  showTimeLine: boolean;
  buttonsOnly: boolean;
  vibration: boolean;
  reduceMotion: boolean;
}

export const defaultSettings: Settings = {
  onboarded: false, hasJournal: false, statementsPerSession: 20,
  showTimeLine: true, buttonsOnly: false, vibration: true, reduceMotion: false,
};
