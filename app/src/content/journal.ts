export interface PagePart { title: string; example: string; instruction: string; starters: string[] }

/** The five parts of a paper page. Used on screen, in the follow-along and in the PDF. */
export const pageParts: PagePart[] = [
  { title: 'Today', example: 'Tired, but clear.', instruction: 'Write the date, and how you are in a few words. No need to explain it.', starters: ['Right now I’m…', 'My body feels…'] },
  { title: 'What happened', example: 'My idea was passed over in the meeting.', instruction: 'Only what a camera would have seen. Leave out what it means.', starters: ['First…', 'Then they said…'] },
  { title: 'What I told myself', example: 'I have nothing useful to add.', instruction: 'Write the thought exactly as it sounded, even if it’s unfair.', starters: ['The voice said…', 'I decided that I…'] },
  { title: 'What is also true', example: 'Two people used my notes this week.', instruction: 'Write one thing that happened, not one thing you should feel. Small is fine.', starters: ['This week I still managed to…', 'Someone who knows me would add…'] },
  { title: 'What I’ll carry forward', example: 'Say it earlier. Ask Marta to back me up.', instruction: 'One thing to remember, or one small thing to do. It can also be “nothing yet”.', starters: ['Next time I’ll…', 'I want to remember…'] },
];
