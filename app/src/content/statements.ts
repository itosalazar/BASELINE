/* The initial library: 100 statements from the product brief.
   id, text, category, subcategory, intensity (1 light, 2 medium, 3 tender), optional follow-up.
   To retire a statement, set active to false. Never reuse an id: past answers point to it. */
import type { CategoryId, Statement } from '../domain/types';

type Row = [id: number, text: string, category: CategoryId, subcategory: string, intensity: 1 | 2 | 3, followUp?: string];

const rows: Row[] = [
  /* worth */
  [1, "I recognise my own value.", 'worth', 'self recognition', 1],
  [2, "I believe I deserve good things.", 'worth', 'deserving', 2],
  [3, "I am comfortable being myself.", 'worth', 'self acceptance', 2],
  [4, "I recognise qualities that make me unique.", 'worth', 'self recognition', 1],
  [5, "I can appreciate myself without external validation.", 'worth', 'validation', 2],
  [6, "I am more than my professional achievements.", 'worth', 'identity', 1],
  [7, "I believe I have something meaningful to contribute.", 'worth', 'contribution', 2],
  [8, "I can accept compliments without questioning them.", 'worth', 'validation', 1],
  [9, "I am comfortable with not knowing everything.", 'worth', 'self acceptance', 1],
  [10, "I respect the person I am becoming.", 'worth', 'identity', 2],
  [11, "I acknowledge the effort I put into things.", 'worth', 'effort', 1],
  [12, "I can recognise my own strengths.", 'worth', 'self recognition', 1, "Name one strength, and a time you used it."],
  [13, "I feel comfortable taking up space.", 'worth', 'self acceptance', 2],
  [14, "I believe my presence matters.", 'worth', 'belonging', 3],
  [15, "I can separate my identity from my mistakes.", 'worth', 'identity', 2],
  /* impostor */
  [16, "I believe I deserve the opportunities I receive.", 'impostor', 'deserving', 2],
  [17, "I recognise the skills I’ve developed.", 'impostor', 'skill', 1, "Which skill, and where did you use it?"],
  [18, "I can acknowledge my professional accomplishments.", 'impostor', 'accomplishment', 1, "Which accomplishment came to mind?"],
  [19, "I trust my creative judgment.", 'impostor', 'judgement', 1],
  [20, "I feel comfortable showing my work.", 'impostor', 'visibility', 2],
  [21, "I can accept that other people have different strengths.", 'impostor', 'comparison', 1],
  [22, "I recognise how much I’ve learned.", 'impostor', 'learning', 1, "What do you know now that you didn’t a year ago?"],
  [23, "I can make mistakes without questioning my entire ability.", 'impostor', 'mistakes', 2],
  [24, "I believe my experience has value.", 'impostor', 'skill', 1],
  [25, "I can be proud of something without comparing it to someone else’s work.", 'impostor', 'comparison', 2],
  [26, "I recognise the effort behind my achievements.", 'impostor', 'effort', 1],
  [27, "I can trust myself when making decisions.", 'impostor', 'judgement', 1],
  [28, "I believe I belong in the spaces I work in.", 'impostor', 'belonging', 2],
  [29, "I can learn from criticism without interpreting it as rejection.", 'impostor', 'feedback', 2],
  [30, "I allow myself to be a beginner at something new.", 'impostor', 'learning', 1],
  /* gratitude */
  [31, "Something good happened to me today.", 'gratitude', 'today', 1, "What was it?"],
  [32, "I experienced a moment worth remembering.", 'gratitude', 'today', 1, "What was the moment?"],
  [33, "I appreciated something simple today.", 'gratitude', 'simple things', 1],
  [34, "Someone made me feel valued.", 'gratitude', 'people', 2, "Who was it, and what did they do?"],
  [35, "I had a moment of genuine laughter.", 'gratitude', 'joy', 1, "What made you laugh?"],
  [36, "I noticed something beautiful around me.", 'gratitude', 'noticing', 1, "What did you notice?"],
  [37, "I enjoyed something without feeling guilty.", 'gratitude', 'joy', 2],
  [38, "I made someone else’s day a little better.", 'gratitude', 'people', 1, "What did you do?"],
  [39, "I experienced something that made me curious.", 'gratitude', 'noticing', 1],
  [40, "I had something to look forward to.", 'gratitude', 'anticipation', 1],
  [41, "I appreciated the people in my life.", 'gratitude', 'people', 1],
  [42, "I made time for something I enjoy.", 'gratitude', 'joy', 1],
  [43, "I felt connected to the world around me.", 'gratitude', 'connection', 2],
  [44, "I experienced something new.", 'gratitude', 'noticing', 1],
  [45, "I recognised a small victory.", 'gratitude', 'today', 1, "What was the small victory?"],
  /* negative */
  [46, "I sometimes assume the worst without enough evidence.", 'negative', 'assuming', 2],
  [47, "I compare myself to others unfairly.", 'negative', 'comparison', 2],
  [48, "I dismiss my accomplishments.", 'negative', 'dismissing', 2, "Which one did you dismiss most recently?"],
  [49, "I treat temporary problems as permanent situations.", 'negative', 'permanence', 2],
  [50, "I assume other people are judging me.", 'negative', 'assuming', 2],
  [51, "I focus more on my failures than my progress.", 'negative', 'filtering', 2],
  [52, "I expect myself to perform perfectly.", 'negative', 'perfectionism', 2],
  [53, "I interpret uncertainty as a sign of failure.", 'negative', 'assuming', 2],
  [54, "I believe I should be further ahead in life.", 'negative', 'expectations', 3],
  [55, "I struggle to acknowledge things going well.", 'negative', 'dismissing', 2],
  [56, "I sometimes believe my feelings represent objective facts.", 'negative', 'feelings as facts', 2],
  [57, "I exaggerate the consequences of my mistakes.", 'negative', 'magnifying', 2],
  [58, "I hold myself to standards I wouldn’t impose on others.", 'negative', 'perfectionism', 2],
  [59, "I struggle to let go of things I cannot control.", 'negative', 'control', 2],
  [60, "I sometimes forget how much I’ve overcome.", 'negative', 'dismissing', 1, "What is one thing you got through?"],
  /* relationships */
  [61, "I feel appreciated by someone in my life.", 'relationships', 'appreciation', 2],
  [62, "I have someone I can speak openly with.", 'relationships', 'openness', 3],
  [63, "I make an effort to maintain meaningful relationships.", 'relationships', 'effort', 1],
  [64, "I feel comfortable asking for help.", 'relationships', 'asking for help', 2],
  [65, "I allow other people to support me.", 'relationships', 'support', 2],
  [66, "I have made a positive difference in someone’s life.", 'relationships', 'contribution', 1, "Whose life, and how?"],
  [67, "I appreciate the people who show up for me.", 'relationships', 'appreciation', 1],
  [68, "I feel connected to someone.", 'relationships', 'closeness', 3],
  [69, "I can express affection without feeling uncomfortable.", 'relationships', 'openness', 2],
  [70, "I recognise that I don’t have to do everything alone.", 'relationships', 'support', 2],
  /* purpose */
  [71, "I am working towards something meaningful.", 'purpose', 'meaning', 2],
  [72, "I have things that make me curious about tomorrow.", 'purpose', 'curiosity', 2],
  [73, "I am making progress, even if slowly.", 'purpose', 'progress', 1, "What moved, even slightly?"],
  [74, "I spend time on things that matter to me.", 'purpose', 'meaning', 1],
  [75, "I can identify something worth looking forward to.", 'purpose', 'anticipation', 1, "What is it?"],
  [76, "I feel connected to my creative side.", 'purpose', 'creativity', 1],
  [77, "I am learning something new.", 'purpose', 'learning', 1],
  [78, "I am building something I care about.", 'purpose', 'meaning', 1],
  [79, "I can recognise the direction I want my life to take.", 'purpose', 'direction', 2],
  [80, "I believe my future still holds possibilities.", 'purpose', 'possibility', 3],
  /* resilience */
  [81, "I can experience a difficult day without defining myself by it.", 'resilience', 'perspective', 2],
  [82, "I can accept that some days will be harder than others.", 'resilience', 'acceptance', 1],
  [83, "I can be kind to myself when I struggle.", 'resilience', 'self kindness', 2],
  [84, "I can recover after making a mistake.", 'resilience', 'recovery', 1],
  [85, "I can ask for help when I need it.", 'resilience', 'asking for help', 2],
  [86, "I can take action even when motivation is low.", 'resilience', 'action', 2],
  [87, "I can recognise when I need to rest.", 'resilience', 'rest', 1],
  [88, "I can tolerate uncertainty.", 'resilience', 'uncertainty', 2],
  [89, "I can acknowledge difficult emotions without letting them define everything.", 'resilience', 'emotions', 2],
  [90, "I can start again without punishing myself for yesterday.", 'resilience', 'self kindness', 2],
  /* life */
  [91, "I am living some experiences I once hoped for.", 'life', 'change', 1, "Which experience did you once hope for?"],
  [92, "I recognise how much my life has changed.", 'life', 'change', 1],
  [93, "I have overcome things I once thought were impossible.", 'life', 'overcoming', 2, "What did you overcome?"],
  [94, "I can appreciate where I am without abandoning where I want to go.", 'life', 'acceptance', 1],
  [95, "I give myself permission to enjoy the present.", 'life', 'presence', 1],
  [96, "I recognise the value of ordinary days.", 'life', 'presence', 1],
  [97, "I am becoming someone I respect.", 'life', 'becoming', 2],
  [98, "I have reasons to be curious about life.", 'life', 'curiosity', 3],
  [99, "I can acknowledge that my story is still unfolding.", 'life', 'becoming', 1],
  [100, "I deserve to experience the good things I work towards.", 'life', 'deserving', 2],
];

export const statements: Statement[] = rows.map(([id, text, category, subcategory, intensity, followUp]) => ({
  id, text, category, subcategory, intensity, followUp, protocol: 'rapid', active: true,
  polarity: category === 'negative' ? 'self-critical' : 'affirming',
}));

const byId = new Map(statements.map((s) => [s.id, s]));
export const statementById = (id: number) => byId.get(id);

export const categories: Record<CategoryId, string> = {
  worth: 'Self-worth', impostor: 'Work and confidence', gratitude: 'Good moments', negative: 'Hard thoughts',
  relationships: 'Relationships', purpose: 'Purpose', resilience: 'Resilience', life: 'Life so far',
};
