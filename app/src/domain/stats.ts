import { statementById } from '../content/statements';
import type { Answer, CategoryId, Response, Session } from './types';

/* Counts and medians only. Nothing in this file may turn answers into a score. */

export const median = (values: number[]): number | null => {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

export type Tally = Record<Answer | 'skipped', number>;
export const tally = (responses: Response[]): Tally => {
  const t: Tally = { yes: 0, no: 0, unsure: 0, skipped: 0 };
  responses.forEach((r) => { t[r.answer ?? 'skipped']++; });
  return t;
};

export const latencies = (responses: Response[]) => responses.flatMap((r) => (r.latencyMs === null ? [] : [r.latencyMs]));
export const answeredCount = (responses: Response[]) => responses.filter((r) => r.answer).length;

/** Sessions with at least one answer, newest first. There is no such thing as a failed one. */
export const pastSessions = (sessions: Session[]) => sessions.filter((s) => answeredCount(s.responses) > 0).sort((a, b) => b.startedAt - a.startedAt);

export function byCategory(sessions: Session[]): [CategoryId, Tally][] {
  const groups = new Map<CategoryId, Response[]>();
  sessions.forEach((s) => s.responses.forEach((r) => {
    const c = statementById(r.statementId)?.category;
    if (c) groups.set(c, [...(groups.get(c) ?? []), r]);
  }));
  return [...groups].map(([c, r]) => [c, tally(r)] as [CategoryId, Tally]).sort((a, b) => total(b[1]) - total(a[1]));
}
const total = (t: Tally) => t.yes + t.no + t.unsure;

export interface Repeat { statementId: number; answers: { at: number; answer: Answer }[]; changed: boolean }
/** Statements answered more than once. Those whose answer has changed come first. */
export function repeats(sessions: Session[]): Repeat[] {
  const map = new Map<number, { at: number; answer: Answer }[]>();
  [...sessions].sort((a, b) => a.startedAt - b.startedAt).forEach((s) => s.responses.forEach((r) => {
    if (r.answer) map.set(r.statementId, [...(map.get(r.statementId) ?? []), { at: s.startedAt, answer: r.answer }]);
  }));
  return [...map].filter(([, a]) => a.length > 1)
    .map(([statementId, answers]) => ({ statementId, answers, changed: new Set(answers.map((a) => a.answer)).size > 1 }))
    .sort((a, b) => Number(b.changed) - Number(a.changed) || b.answers.length - a.answers.length);
}

/** The most recent answer to one statement, if there is one. */
export function latestAnswer(sessions: Session[], statementId: number): { at: number; answer: Answer } | undefined {
  for (const s of pastSessions(sessions)) { const r = s.responses.find((x) => x.statementId === statementId && x.answer); if (r?.answer) return { at: s.startedAt, answer: r.answer }; }
  return undefined;
}

/** How many entries were kept in each month, newest first. */
export function byMonth(times: number[]): [label: string, count: number][] {
  const months = new Map<string, number>();
  [...times].sort((a, b) => b - a).forEach((t) => { const k = new Date(t).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }); months.set(k, (months.get(k) ?? 0) + 1); });
  return [...months];
}
