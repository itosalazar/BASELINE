import { describe, expect, it } from 'vitest';
import { statements, categories } from '../content/statements';
import { chooseQuestions, questions } from '../content/reflections';
import { relatedEvidence } from './evidence';
import { selectStatements } from './select';
import { byCategory, median, repeats, tally } from './stats';
import { ResponseTimer } from './timer';
import { needsAPerson } from '../content/care';
import appTokens from '../styles/tokens.css?raw';
import designTokens from '../../../design/tokens.css?raw';
import type { Answer, Entry, Reflection, Session } from './types';

const DAY = 86_400_000;
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const session = (at: number, ids: number[], answer: Answer = 'yes'): Session => ({
  id: 's' + at, startedAt: at, endedAt: at + 1, planned: ids,
  responses: ids.map((statementId) => ({ statementId, sessionId: 's' + at, shownAt: at, answeredAt: at, latencyMs: 1000, answer, skipped: false })),
});
const entry = (id: string, text: string, category: Entry['category'], offerInReset = true): Entry => ({ id, text, category, offerInReset, createdAt: Number(id), updatedAt: 0, source: 'manual' });

describe('library', () => {
  it('holds 200 statements, 25 for each of eight subjects, with the brief’s 100 still first', () => {
    expect(statements).toHaveLength(200);
    expect(statements.map((s) => s.id).sort((a, b) => a - b)).toEqual(Array.from({ length: 200 }, (_, i) => i + 1));
    expect(new Set(statements.map((s) => s.text.toLowerCase())).size).toBe(200);
    const count = (c: string, from = statements) => from.filter((s) => s.category === c).length;
    expect(Object.keys(categories).map((c) => count(c))).toEqual(Array(8).fill(25));
    const brief = statements.filter((s) => s.id <= 100);
    expect(Object.keys(categories).map((c) => count(c, brief))).toEqual([15, 15, 15, 15, 10, 10, 10, 10]);
    expect(statements.filter((s) => s.polarity === 'self-critical').every((s) => (s.id >= 46 && s.id <= 60) || (s.id >= 131 && s.id <= 140))).toBe(true);
  });
  it('is written to fit: short, finished sentences with curly quotes', () => {
    for (const s of statements) { expect(s.text.length, s.text).toBeLessThanOrEqual(80); expect(s.text, s.text).toMatch(/^[A-Z].*\.$/); expect(s.text + (s.followUp ?? ''), s.text).not.toMatch(/['"]/); if (s.followUp) expect(s.followUp).toMatch(/[?.]$/); }
    for (const q of questions) { expect(q.text.length, q.text).toBeLessThanOrEqual(80); expect(q.text, q.text).not.toMatch(/['"]/); expect(q.prompts, q.id).toHaveLength(3); }
    expect(new Set(questions.map((q) => q.id)).size).toBe(48);
    expect(statements.some((s) => needsAPerson(s.text)) || questions.some((q) => needsAPerson(q.text))).toBe(false);
  });
});

describe('selection', () => {
  it.each([15, 20, 25])('fills a session of %i with no duplicates, balanced and gently framed', (count) => {
    for (let seed = 1; seed < 200; seed++) {
      const picked = selectStatements({ statements, sessions: [], count, random: rng(seed), now: 0 });
      expect(new Set(picked.map((s) => s.id)).size).toBe(count);
      expect(new Set(picked.map((s) => s.category)).size).toBe(8);
      expect(picked.filter((s) => s.polarity === 'self-critical').length).toBeLessThanOrEqual(count / 5);
      for (const s of [picked[0]!, picked[1]!, picked[count - 1]!]) expect([s.intensity, s.polarity]).toEqual([1, 'affirming']);
    }
  });
  it('rarely puts two statements of one subject side by side', () => {
    let touching = 0;
    for (let seed = 1; seed <= 200; seed++) { const p = selectStatements({ statements, sessions: [], count: 20, random: rng(seed) }); p.forEach((s, i) => { if (i && p[i - 1]!.category === s.category) touching++; }); }
    expect(touching / 200).toBeLessThan(0.25);
  });
  it('never repeats the previous session, and reaches the whole library within six weeks of daily use', () => {
    const past: Session[] = [], random = rng(7), seen = new Set<number>();
    for (let day = 0; day < 42; day++) {
      const ids = selectStatements({ statements, sessions: past, count: 20, now: day * DAY, random }).map((s) => s.id);
      const before = new Set(past.at(-1)?.planned ?? []);
      expect(ids.some((id) => before.has(id))).toBe(false);
      ids.forEach((id) => seen.add(id)); past.push(session(day * DAY + 1, ids));
    }
    expect(seen.size).toBe(statements.length);
  });
  it('leaves out inactive statements', () => {
    const some = statements.map((s) => ({ ...s, active: s.id % 2 === 0 }));
    expect(selectStatements({ statements: some, sessions: [], count: 25 }).every((s) => s.id % 2 === 0)).toBe(true);
  });
});

describe('timer', () => {
  it('measures on the clock it is given', () => { let t = 100; const x = new ResponseTimer(() => t); x.start(); t = 1450.4; expect(x.stop()).toBe(1350); });
  it('reports nothing after an interruption, nor before starting', () => { let t = 0; const x = new ResponseTimer(() => t); expect(x.stop()).toBeNull(); x.start(); x.invalidate(); t = 900; expect(x.stop()).toBeNull(); });
});

describe('statistics', () => {
  it('counts without judging', () => {
    expect(median([])).toBeNull(); expect(median([3, 1, 2])).toBe(2); expect(median([1, 2, 3, 4])).toBe(2.5);
    const s = session(1, [1, 2, 46]); s.responses[1] = { ...s.responses[1]!, answer: null, skipped: true, latencyMs: null };
    expect(tally(s.responses)).toEqual({ yes: 2, no: 0, unsure: 0, skipped: 1 });
    expect(byCategory([s]).map(([c]) => c)).toEqual(['worth', 'negative']);
  });
  it('lists repeated statements, changed answers first', () => {
    const r = repeats([session(1, [1, 2]), session(2, [1, 2]), session(3, [2], 'no'), session(4, [3])]);
    expect(r.map((x) => [x.statementId, x.changed, x.answers.length])).toEqual([[2, true, 3], [1, false, 2]]);
  });
});

describe('evidence', () => {
  const all = [entry('1', 'Leo fell asleep on my shoulder.', 'moment'), entry('2', 'Presented the redesign to the whole team.', 'accomplishment'), entry('3', 'Sam called to check on me.', 'connection'), entry('4', 'Won the pitch at work.', 'accomplishment', false)];
  it('orders the person’s own entries by relevance', () => {
    expect(relatedEvidence("I'm not good enough at my job", all)[0]!.id).toBe('2');
    expect(relatedEvidence('Nobody cares about me', all)[0]!.id).toBe('3');
  });
  it('respects entries held back, and never makes anything up', () => {
    expect(relatedEvidence('work', all).some((e) => e.id === '4')).toBe(false);
    expect(relatedEvidence('I am useless', [])).toEqual([]);
  });
});

describe('reflection', () => {
  it('asks six questions from six themes and repeats none for seven sessions', () => {
    const past: Reflection[] = [], seen = new Set<string>();
    for (let w = 1; w <= 12; w++) {
      const six = chooseQuestions(past, rng(w));
      if (w <= 7) expect(six.some((x) => seen.has(x.id)), `session ${w}`).toBe(false);
      expect(new Set(six.map((x) => x.theme)).size).toBe(6);
      six.forEach((x) => seen.add(x.id));
      past.push({ id: String(w), medium: 'app', startedAt: w * 7 * DAY, finishedAt: 0, position: 0, items: six.map((x) => ({ questionId: x.id, text: '' })) });
    }
    expect(seen.size).toBe(questions.length);
  });
});

describe('care', () => {
  it('notices words about self-harm, and leaves ordinary hard thoughts alone', () => {
    for (const t of ['I want to die', 'I don’t want to be here anymore', 'thinking about suicide', 'I might hurt myself', 'quiero morirme']) expect(needsAPerson(t), t).toBe(true);
    for (const t of ['I’m not good enough at what I do.', 'This deadline is killing me', 'I hurt my friend', 'I cut the meeting short', 'I’m dying to see it']) expect(needsAPerson(t), t).toBe(false);
  });
});

it('uses the same design tokens as the approved styleguide', () => { expect(appTokens.length).toBeGreaterThan(500); expect(appTokens).toBe(designTokens); });
