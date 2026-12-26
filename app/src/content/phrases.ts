/* Phrases for Say Out Loud. Short enough for one breath, in the first person, and believable on an ordinary morning.
   Never reuse or renumber an id: favourites point to it, and so does the recorded voice. After changing any words,
   make the voice again (see tools/voice). */
export type ThemeId = 'morning' | 'worth' | 'courage' | 'attention' | 'calm' | 'people';
export const themes: Record<ThemeId, string> = { morning: 'Morning', worth: 'Worth', courage: 'Courage', attention: 'Attention', calm: 'Calm', people: 'People' };
export interface Phrase { key: string; text: string; theme: ThemeId }

const rows: Record<ThemeId, [first: number, lines: string]> = {
  morning: [1, `It will be a great day.
I am awake, and I am ready to begin.
Today I get to start again.
I can take this one step at a time.
I choose how I begin this morning.
I have what I need for today.
This day is mine to shape.
I can make room for something good today.
I will do what I can, and that is enough.
I welcome this day as it comes.
What I do today matters.
I can start small and still start.
My morning belongs to me.
I will treat myself well today.
I can meet today with an open mind.
Today I will keep one promise to myself.
I am allowed to enjoy this day.
I bring my best attention to this morning.
I can begin before I feel ready.
Something good can happen today.
I will carry only what belongs to today.
I have the energy for the next step.
I can begin again at any hour.
Today I will notice what goes right.
I am ready to see what today brings.`],
  worth: [26, `I am good enough.
I am on my own side.
My voice deserves to be heard.
I deserve kindness, including my own.
I have nothing to prove this morning.
I am more than my work.
I am allowed to take up space.
I respect who I am becoming.
My needs matter too.
I can be proud of myself quietly.
I bring something nobody else brings.
I can accept a compliment.
My worth does not depend on today.
I trust what I know.
I am allowed to say no.
I belong in the rooms I enter.
I like who I am when I am honest.
I am a person worth knowing.
I forgive myself for yesterday.
I do not have to be perfect.
I can be unfinished and still be whole.
My effort counts.
I speak to myself with respect.
I am enough, as I am, right now.
I can be myself today.`],
  courage: [51, `I have handled hard days before.
I can be nervous and still do it.
I can do difficult things.
I am bigger than this worry.
I can ask the question.
I can say what I mean.
I am brave enough for one small step.
I can make a mistake and keep going.
I can try without knowing how it ends.
I trust myself to find a way.
I have learned from harder things than this.
I can change my mind.
I can stand up for myself calmly.
I am capable of more than I think.
I can let this be hard and still continue.
I do not need permission to try.
I can face this day as it is.
I can finish what I start.
I can start over without shame.
I am not too old or too late to learn.
I will give myself a fair chance.
I can be the one who goes first.
I can work out what comes next.
I have come a long way.
I keep going, at my own pace.`],
  attention: [76, `I’ll pay attention to the positive.
I notice the good that is already here.
I can be where my feet are.
I give my attention to what matters.
I will look for one beautiful thing today.
I can listen without planning my answer.
I see how much I already have.
I am grateful for this ordinary day.
I will remember the small good things.
I can put the phone down and look up.
I let good moments last a little longer.
I can enjoy this while it is happening.
I choose what I give my energy to.
I can do one thing at a time.
I notice when someone is kind to me.
I can find something to smile about.
I take my time with the good parts.
I am here, and I am paying attention.
I can let the noise go past me.
I am learning to see what works.
I look at my life with curiosity.
I can hold the good and the difficult together.
I give this moment my full attention.
I will notice one thing I did well.
My attention is mine to give.`],
  calm: [101, `I am allowed to go slowly.
I can breathe before I answer.
I don’t have to earn rest.
I can let this feeling pass through.
I can feel my breath, and I am here.
I can put this down for now.
I do not have to solve everything today.
I can be calm in the middle of things.
I let go of what I cannot control.
My shoulders can drop now.
I have time for one slow breath.
I can leave some things unfinished.
I can be gentle with myself.
I am allowed to pause.
It is fine to do less today.
I can feel this and still be all right.
I can always come back to myself.
There is no rush in this moment.
I can be still for a minute.
I do not have to hurry to matter.
I can leave yesterday where it is.
Rest is part of my day.
I can choose a softer thought.
I am steady, even when things move.
I can let quiet be quiet.`],
  people: [126, `I can ask for help.
I can be a good friend today.
I can let someone in.
I give people room to be themselves.
I can say thank you and mean it.
I can say sorry and move on.
I am good company.
I can listen with my whole heart.
I can let people care about me.
I can be honest and kind at once.
I choose people who are good for me.
I can set a limit with love.
I can make someone’s day a little lighter.
I do not have to do this alone.
I can reach out first.
I am allowed to need people.
I can be happy for someone else.
I bring warmth into a room.
I can forgive in my own time.
I show up for the people I love.
I can let others see me.
I can disagree and stay close.
My kindness makes a difference.
I am part of something bigger than me.
I can tell someone what they mean to me.`],
};
export const themeIds = Object.keys(rows) as ThemeId[];
export const phrases: Phrase[] = themeIds.flatMap((theme) => { const [first, lines] = rows[theme]; return lines.split('\n').map((text, i) => ({ key: `p${first + i}`, text, theme })); });
