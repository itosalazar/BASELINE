import type { EntryCategory, Reflection } from '../domain/types';

export interface Question { id: string; theme: string; text: string; prompts: string[]; keepAs: EntryCategory; /** Whether the summary starts with this answer switched on. */ keep: boolean }

const q = (id: string, theme: string, keepAs: EntryCategory, text: string, prompts: string[], keep = true): Question => ({ id, theme, text, prompts, keepAs, keep });

export const questions: Question[] = [
  q('ach-1', 'achievement', 'accomplishment', 'What did you finish recently, even if nobody noticed?', ['I finished', 'It took', 'Nobody saw that I']),
  q('ach-2', 'achievement', 'accomplishment', 'What are you better at now than you were a year ago?', ['I used to', 'Now I can', 'I learned it by']),
  q('ach-3', 'achievement', 'strength', 'When did someone rely on you, and how did it go?', ['They needed', 'I was able to', 'Afterwards']),
  q('ach-4', 'achievement', 'accomplishment', 'What did you start, even though it would have been easier not to?', ['I started', 'I nearly didn’t', 'It led to']),
  q('ach-5', 'achievement', 'accomplishment', 'Which problem did you solve in your own way?', ['The problem was', 'I tried', 'It worked because']),
  q('dif-1', 'difficulty', 'overcome', 'What did you handle this month that would have overwhelmed you a few years ago?', ['What helped was', 'The hard part was', 'I noticed']),
  q('dif-2', 'difficulty', 'overcome', 'What has been hard lately? You can leave it unfinished.', ['It’s hard because', 'It’s still', 'What I need is'], false),
  q('dif-3', 'difficulty', 'overcome', 'Which difficult time did you get through, and what got you through it?', ['It was', 'What got me through was', 'I still carry']),
  q('dif-4', 'difficulty', 'overcome', 'What are you carrying at the moment that other people can’t see?', ['It weighs most when', 'I haven’t told', 'It would help if'], false),
  q('dif-5', 'difficulty', 'overcome', 'What did you do on a bad day that helped, even a little?', ['That day', 'I decided to', 'It helped because']),
  q('thi-1', 'thinking', 'insight', 'Which thought keeps coming back? Write it down exactly as it sounds.', ['It says', 'It shows up when', 'It started'], false),
  q('thi-2', 'thinking', 'insight', 'Where did you assume the worst this week, and what actually happened?', ['I assumed', 'What happened was', 'I still don’t know']),
  q('thi-3', 'thinking', 'insight', 'What do you expect of yourself that you’d never ask of a friend?', ['I expect', 'I’d tell a friend', 'It comes from'], false),
  q('thi-4', 'thinking', 'insight', 'Which story about yourself are you tired of telling?', ['The story goes', 'It began when', 'What it leaves out is'], false),
  q('thi-5', 'thinking', 'insight', 'What did you blame yourself for that wasn’t only yours?', ['I blamed myself for', 'What else played a part was', 'What I could control was'], false),
  q('thi-6', 'thinking', 'insight', 'What would someone who knows you well say about your hardest thought?', ['They’d say', 'They’ve seen me', 'I’d find it hard to hear'], false),
  q('mom-1', 'moment', 'moment', 'Which moment from this week would you like to remember?', ['I was', 'It was the way', 'I want to remember']),
  q('mom-2', 'moment', 'moment', 'What ordinary thing would you miss if it were gone?', ['I’d miss', 'Every day I', 'I hardly notice']),
  q('mom-3', 'moment', 'moment', 'When did you last lose track of time in a good way?', ['I was', 'It felt', 'I’d like more']),
  q('mom-4', 'moment', 'moment', 'What made you smile recently without trying?', ['It was', 'I didn’t expect', 'I was with']),
  q('mom-5', 'moment', 'moment', 'Where were you the last time you felt calm?', ['I was', 'Around me', 'What made it calm was']),
  q('mom-6', 'moment', 'moment', 'What did you see, hear or taste this week that you liked?', ['I saw', 'I heard', 'It reminded me of']),
  q('mom-7', 'moment', 'moment', 'Which part of an ordinary day do you like best?', ['It starts when', 'I like it because', 'I’d notice if']),
  q('mom-8', 'moment', 'moment', 'What went better than you expected?', ['I expected', 'What happened was', 'My part in it was']),
  q('rel-1', 'relationships', 'connection', 'Who made your life easier lately, and how?', ['They', 'They probably don’t know', 'I’d like to tell them']),
  q('rel-2', 'relationships', 'connection', 'Who are you most yourself with?', ['With them I', 'We can', 'I don’t have to']),
  q('rel-3', 'relationships', 'connection', 'What did you do for someone that mattered to them?', ['I', 'They told me', 'It cost me']),
  q('rel-4', 'relationships', 'connection', 'What kind thing did someone say that you still remember?', ['They said', 'I was', 'It stayed with me because']),
  q('rel-5', 'relationships', 'connection', 'What would you like to say to someone, and haven’t yet?', ['I’d like to say', 'I haven’t because', 'I hope they'], false),
  q('rel-6', 'relationships', 'connection', 'Who has changed how you see things?', ['They showed me', 'Before that I', 'I still']),
  q('gro-1', 'growth', 'strength', 'What did you do differently this time?', ['Last time I', 'This time I', 'I chose to']),
  q('gro-2', 'growth', 'insight', 'What have you changed your mind about?', ['I used to think', 'Now I think', 'What changed it was']),
  q('gro-3', 'growth', 'strength', 'What would your younger self be surprised you can do?', ['They’d never believe', 'I can now', 'It took']),
  q('gro-4', 'growth', 'strength', 'What did you stop doing because it was no longer good for you?', ['I stopped', 'It was hard because', 'Now I have room for']),
  q('gro-5', 'growth', 'insight', 'What did a mistake teach you that you still use?', ['The mistake was', 'I learned', 'Now I']),
  q('val-1', 'values', 'insight', 'When did you last act like the person you want to be?', ['I', 'It mattered because', 'It felt']),
  q('val-2', 'values', 'insight', 'What would you protect, even if it cost you something?', ['I’d protect', 'I already gave up', 'Because']),
  q('val-3', 'values', 'insight', 'Where is your time going, and where would you like it to go?', ['Most of it goes to', 'I’d like more', 'One small change is']),
  q('val-4', 'values', 'insight', 'What do you do that feels most like you?', ['I feel like myself when', 'I learned it from', 'I’d like to do it more']),
  q('val-5', 'values', 'insight', 'When did you say no, and what did it make room for?', ['I said no to', 'It felt', 'It made room for']),
  q('for-1', 'forward', 'forward', 'What are you looking forward to, however small?', ['I’m looking forward to', 'Soon', 'If I could plan one thing']),
  q('for-2', 'forward', 'forward', 'What are you curious to see happen?', ['I wonder', 'I’d like to see', 'In a year']),
  q('for-3', 'forward', 'forward', 'What would you like next month to have more of?', ['More', 'Less', 'I could start by']),
  q('for-4', 'forward', 'forward', 'What would you like to try, even if you turn out to be bad at it?', ['I’d like to try', 'What stops me is', 'The first step is']),
  q('for-5', 'forward', 'forward', 'What could you make a little easier for yourself this week?', ['I could', 'I could stop', 'I could ask']),
  q('for-6', 'forward', 'forward', 'Who would you like to spend time with soon?', ['I’d like to see', 'We could', 'It’s been']),
  q('for-7', 'forward', 'forward', 'What are you ready to leave behind?', ['I’m ready to leave', 'I’ve kept it because', 'Without it']),
  q('for-8', 'forward', 'forward', 'What would you like to be able to say a year from now?', ['I’d like to say', 'It would mean', 'I can start by']),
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
