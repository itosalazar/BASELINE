import type { CategoryId, Session, Statement } from './types';

const DAY = 86_400_000;

interface Options { statements: Statement[]; sessions: Session[]; count: number; now?: number; random?: () => number }

/** Chooses the statements for one session.
    - Nothing from the previous session comes back, and little from the one before it.
    - Statements never seen, or not seen for a while, are favoured.
    - A statement whose answer has changed is a little more likely to return.
    - Every subject gets a share. Self-critical statements stay at a fifth or less.
    - The first two and the last one are always light and affirming. */
export function selectStatements({ statements, sessions, count, now = Date.now(), random = Math.random }: Options): Statement[] {
  const active = statements.filter((s) => s.active && s.protocol === 'rapid');
  const history = [...sessions].filter((s) => s.responses.length).sort((a, b) => b.startedAt - a.startedAt);
  const seen = new Map<number, { ago: number; at: number; answers: Set<string> }>();
  history.forEach((session, ago) => session.responses.forEach((r) => {
    const known = seen.get(r.statementId) ?? { ago, at: session.startedAt, answers: new Set<string>() };
    if (r.answer) known.answers.add(r.answer);
    seen.set(r.statementId, known);
  }));

  const weight = (s: Statement) => {
    const h = seen.get(s.id);
    if (!h) return 6;
    if (h.ago === 0) return 0.0001; /* only if there is truly nothing else */
    const base = h.ago === 1 ? 0.15 : Math.min(4, 0.6 + (now - h.at) / DAY / 5);
    return base * (h.answers.size > 1 ? 1.4 : 1);
  };

  const pool = new Set(active);
  const total = Math.min(count, active.length);
  const criticalCap = Math.floor(total / 5);
  const taken = new Map<CategoryId, number>();
  const picked: Statement[] = [];
  while (picked.length < total) {
    const open = [...new Set([...pool].map((s) => s.category))].filter((c) => c !== 'negative' || (taken.get(c) ?? 0) < criticalCap);
    if (!open.length) break;
    const least = Math.min(...open.map((c) => taken.get(c) ?? 0));
    const fair = open.filter((c) => (taken.get(c) ?? 0) === least);
    const category = fair[Math.floor(random() * fair.length)]!;
    const options = [...pool].filter((s) => s.category === category);
    const choice = weighted(options, weight, random);
    pool.delete(choice); picked.push(choice); taken.set(category, least + 1);
  }
  return arrange(picked, random);
}

function weighted<T>(items: T[], weight: (x: T) => number, random: () => number): T {
  const w = items.map(weight), sum = w.reduce((a, b) => a + b, 0);
  let r = random() * sum;
  for (let i = 0; i < items.length; i++) if ((r -= w[i]!) <= 0) return items[i]!;
  return items[items.length - 1]!;
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
  return a;
}

/** Light ends, and no two neighbours from the same subject while that can be avoided. */
function arrange(items: Statement[], random: () => number): Statement[] {
  const rest = shuffle(items, random);
  const gentle = (s: Statement) => s.intensity === 1 && s.polarity === 'affirming';
  const take = (ok: (s: Statement) => boolean) => { const i = rest.findIndex(ok); return i < 0 ? undefined : rest.splice(i, 1)[0]; };
  const last = items.length > 3 ? take(gentle) : undefined;
  const out: Statement[] = [];
  while (rest.length) {
    const prev = out[out.length - 1]?.category;
    const counts = new Map<CategoryId, number>();
    rest.forEach((s) => counts.set(s.category, (counts.get(s.category) ?? 0) + 1));
    const most = Math.max(...counts.values());
    const apart = (s: Statement) => s.category !== prev;
    const early = out.length < 2;
    out.push((early ? take((s) => gentle(s) && apart(s)) ?? take(gentle) : undefined)
      ?? take((s) => apart(s) && counts.get(s.category) === most && !early) ?? take(apart) ?? rest.shift()!);
  }
  if (last) out.push(last);
  return out;
}
