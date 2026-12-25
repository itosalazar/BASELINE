import type { EntryCategory, Reflection } from '../domain/types';

export interface Question { id: string; theme: string; text: string; prompts: string[]; keepAs: EntryCategory; /** Whether the summary starts with this answer switched on. */ keep: boolean }

const q = (id: string, theme: string, keepAs: EntryCategory, text: string, prompts: string[], keep = true): Question => ({ id, theme, text, prompts, keepAs, keep });

export const questions: Question[] = [
  q('ach-1', 'achievement', 'accomplishment', 'What did you finish recently, even if nobody noticed?', ['I finished', 'It took', 'Nobody saw that I']),
  q('ach-2', 'achievement', 'accomplishment', 'What are you better at now than you were a year ago?', ['I used to', 'Now I can', 'I learned it by']),
  q('ach-3', 'achievement', 'strength', 'When did someone rely on you, and how did it go?', ['They needed', 'I was able to', 'Afterwards']),
  q('dif-1', 'difficulty', 'overcome', 'What did you handle this month that would have overwhelmed you a few years ago?', ['What helped was', 'The hard part was', 'I noticed']),
  q('dif-2', 'difficulty', 'overcome', 'What has been hard lately? You can leave it unfinished.', ['It’s hard because', 'It’s still', 'What I need is'], false),
  q('dif-3', 'difficulty', 'overcome', 'Which difficult time did you get through, and what got you through it?', ['It was', 'What got me through was', 'I still carry']),
  q('thi-1', 'thinking', 'insight', 'Which thought keeps coming back? Write it down exactly as it sounds.', ['It says', 'It shows up when', 'It started'], false),
  q('thi-2', 'thinking', 'insight', 'Where did you assume the worst this week, and what actually happened?', ['I assumed', 'What happened was', 'I still don’t know']),
  q('thi-3', 'thinking', 'insight', 'What do you expect of yourself that you’d never ask of a friend?', ['I expect', 'I’d tell a friend', 'It comes from'], false),
  q('mom-1', 'moment', 'moment', 'Which moment from this week would you like to remember?', ['I was', 'It was the way', 'I want to remember']),
  q('mom-2', 'moment', 'moment', 'What ordinary thing would you miss if it were gone?', ['I’d miss', 'Every day I', 'I hardly notice']),
  q('mom-3', 'moment', 'moment', 'When did you last lose track of time in a good way?', ['I was', 'It felt', 'I’d like more']),
  q('rel-1', 'relationships', 'connection', 'Who made your life easier lately, and how?', ['They', 'They probably don’t know', 'I’d like to tell them']),
  q('rel-2', 'relationships', 'connection', 'Who are you most yourself with?', ['With them I', 'We can', 'I don’t have to']),
  q('rel-3', 'relationships', 'connection', 'What did you do for someone that mattered to them?', ['I', 'They told me', 'It cost me']),
  q('gro-1', 'growth', 'strength', 'What did you do differently this time?', ['Last time I', 'This time I', 'I chose to']),
  q('gro-2', 'growth', 'insight', 'What have you changed your mind about?', ['I used to think', 'Now I think', 'What changed it was']),
  q('gro-3', 'growth', 'strength', 'What would your younger self be surprised you can do?', ['They’d never believe', 'I can now', 'It took']),
  q('val-1', 'values', 'insight', 'When did you last act like the person you want to be?', ['I', 'It mattered because', 'It felt']),
  q('val-2', 'values', 'insight', 'What would you protect, even if it cost you something?', ['I’d protect', 'I already gave up', 'Because']),
  q('val-3', 'values', 'insight', 'Where is your time going, and where would you like it to go?', ['Most of it goes to', 'I’d like more', 'One small change is']),
  q('for-1', 'forward', 'forward', 'What are you looking forward to, however small?', ['I’m looking forward to', 'Soon', 'If I could plan one thing']),
  q('for-2', 'forward', 'forward', 'What are you curious to see happen?', ['I wonder', 'I’d like to see', 'In a year']),
  q('for-3', 'forward', 'forward', 'What would you like next month to have more of?', ['More', 'Less', 'I could start by']),
];

const byId = new Map(questions.map((x) => [x.id, x]));
export const questionById = (id: string) => byId.get(id)!;

/** Six questions from six different themes, least recently asked first. Opens on a moment, closes by looking ahead. */
export function chooseQuestions(past: Reflection[], random: () => number = Math.random): Question[] {
  const last = new Map<string, number>();
  past.forEach((r) => r.items.forEach((i) => last.set(i.questionId, Math.max(last.get(i.questionId) ?? 0, r.startedAt))));
  const oldest = (theme: string) => questions.filter((x) => x.theme === theme)
    .map((x) => [x, (last.get(x.id) ?? 0) + random()] as const).sort((a, b) => a[1] - b[1])[0]!;
  const middle = ['achievement', 'difficulty', 'thinking', 'relationships', 'growth', 'values'].map((t) => oldest(t)).sort((a, b) => a[1] - b[1]).slice(0, 4).map(([x]) => x);
  return [oldest('moment')[0], ...middle, oldest('forward')[0]];
}

export const entryCategories: Record<EntryCategory, { name: string; plural: string }> = {
  accomplishment: { name: 'Accomplishment', plural: 'Accomplishments' },
  moment: { name: 'Moment', plural: 'Moments' },
  strength: { name: 'Strength', plural: 'Strengths' },
  overcome: { name: 'Overcome', plural: 'Overcome' },
  connection: { name: 'Connection', plural: 'Connections' },
  insight: { name: 'Insight', plural: 'Insights' },
  forward: { name: 'Looking forward', plural: 'Looking forward' },
};
