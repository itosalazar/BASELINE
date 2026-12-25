/* Phrases that mean a person matters more than an app right now. Checked on the device, never stored.
   This is a plain word list, not an assessment. It will miss things, so the helpline is always one tap away too. */
const PHRASES = [
  /\bsuicid/, /\bkill(ing)? myself\b/, /\bend(ing)? (my life|it all)\b/, /\btake my (own )?life\b/, /\bwant(ed)? to die\b/, /\bwish i (was|were) dead\b/, /\bbetter off (dead|without me)\b/,
  /\b(hurt|harm|cut)(ting|ing)? myself\b/, /\bself.?harm/, /\bno reason to live\b/, /\bdon.?t want to (live|be alive|be here any ?more|wake up)\b/,
  /\bsuicidi/, /\bmatarme\b/, /\bquitarme la vida\b/, /\bquiero morir/, /\bno quiero (vivir|seguir viviendo)\b/, /\bhacerme dano\b/, /\bcortarme\b/,
];
export const needsAPerson = (text: string) => { const t = text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/’/g, "'"); return PHRASES.some((p) => p.test(t)); };
