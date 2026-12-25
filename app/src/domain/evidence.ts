import type { Entry, EntryCategory } from './types';

const STOP = new Set('about after again also always and any are because been before being but can cannot can’t could did didn’t do does doesn’t don’t enough ever every feel for from get going good had has have her him his how i’m into isn’t it’s just like more much myself never not nothing now only other our out really she should some something than that the their them then there these they thing things think this too very was wasn’t what when who why will with won’t would you your'.split(' '));

/* Only used to order what the person already wrote. It never writes or rephrases anything. */
const HINTS: [RegExp, EntryCategory[]][] = [
  [/\b(work|job|boss|client|career|project|meeting|team|skill|talent|fraud|impostor|imposter|incompetent|good enough|useless|stupid|fail|failure|failed|behind)\b/, ['accomplishment', 'strength', 'overcome']],
  [/\b(alone|lonely|nobody|no one|friend|friends|family|partner|love|loved|likes?|cares?|burden|unwanted)\b/, ['connection', 'moment', 'strength']],
  [/\b(cope|handle|can’t do|cannot do|too much|overwhelm\w*|give up|hopeless|always|never|stuck|worse)\b/, ['overcome', 'strength', 'forward']],
  [/\b(future|tomorrow|point|pointless|meaning|boring|empty|nothing)\b/, ['forward', 'moment', 'insight']],
];

const words = (s: string) => s.toLowerCase().replace(/'/g, '’').match(/[\p{L}’]{3,}/gu)?.filter((w) => !STOP.has(w)).map((w) => w.replace(/(ing|ed|es|s)$/, '')) ?? [];

/** The person’s own entries, most related to the thought first. Returns nothing when there is nothing. */
export function relatedEvidence(thought: string, entries: Entry[]): Entry[] {
  const said = new Set(words(thought)), low = thought.toLowerCase().replace(/'/g, '’');
  const hinted = HINTS.filter(([re]) => re.test(low)).map(([, c]) => c);
  const score = (e: Entry) => {
    const overlap = new Set(words(e.text).filter((w) => said.has(w))).size;
    const kind = Math.max(0, ...hinted.map((c) => { const i = c.indexOf(e.category); return i < 0 ? 0 : 3 - i; }));
    return overlap * 3 + kind;
  };
  return entries.filter((e) => e.offerInReset && (e.text.trim() || e.audioId))
    .map((e) => [e, score(e)] as const).sort((a, b) => b[1] - a[1] || b[0].createdAt - a[0].createdAt).map(([e]) => e);
}
