(function () {
  const F = window.Fields, { S, keys, ico, btn, tabs } = window.Screens, $ = (s) => document.querySelector(s);
  document.querySelectorAll('[data-lockup]').forEach((e) => (e.innerHTML = F.lockup(e.dataset.lockup)));
  $('#cover').innerHTML = F.cover() + F.lockup(560, true);
  document.querySelectorAll('[data-mark]').forEach((e) => (e.innerHTML = F.mark(e.dataset.mark)));
  const css = getComputedStyle(document.documentElement), hex = (v) => { let x = css.getPropertyValue(v).trim(); while (x.startsWith('var(')) x = css.getPropertyValue(x.slice(4, -1)).trim(); return x; };
  const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const base = hex('--bg-base');
  $('#sw').innerHTML = [['ink-950', 'Base', 1], ['ink-900', 'Surface'], ['ember-900', 'Tint'], ['ember-800', 'Faint line'], ['ember-600', 'Mid line'], ['ember-400', 'Signal', 1], ['ember-300', 'Statement', 1], ['ember-500', 'Metadata'], ['ember-100', 'Body'], ['iris-100', 'Your words'], ['amber-400', 'Focus']]
    .map(([v, n, w]) => { const h = hex('--' + v); return `<div class="${w ? 'w' : ''}" style="background:${h};color:${lum(h) > 0.18 ? '#0a1127' : '#ffc4a3'};${v === 'ink-950' ? 'box-shadow:inset 0 0 0 1px var(--line-faint)' : ''}">${n}<span>${h}</span></div>`; }).join('');
  $('#ct').innerHTML = [['--text-statement', 'Statement', 'I trust my creative judgment.', 'Statements and titles'], ['--text-signal', 'Signal', 'Start', 'Anything you can touch'], ['--text-body', 'Explanation', 'Twenty statements, one at a time.', 'Supporting text'], ['--text-muted', 'Metadata', 'Median time', 'Notes and labels'], ['--text-voice', 'Your words', 'I didn’t move for an hour.', 'Everything the person writes']]
    .map(([v, n, s, u]) => { const r = ratio(hex(v), base); return `<tr><td>${n}</td><td style="color:var(${v});font-weight:500;${n === 'Your words' ? 'font-family:var(--font-voice);font-weight:400' : ''}">${s}</td><td>${r.toFixed(1)}:1 ${r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : 'Fails'}</td><td>${u}</td></tr>`; }).join('');
  $('#ramp').innerHTML = [['statement', 'Statement', 'I can be kind to myself when I struggle.', '38 / 42', 'c-heat'], ['statement-long', 'Statement, long', 'I can acknowledge difficult emotions without letting them define everything.', '31 / 36', 'c-heat'], ['title', 'Title', 'What would you like to keep?', '28 / 32', 'c-heat'], ['key', 'Answer key', 'No, Yes, Unsure', '22 / 24', 'c-signal'], ['body', 'Body', 'Swipe, or use the buttons. Skip any you like.', '17 / 24', 'c-body'], ['label', 'Label', 'You linked this to a statement', '15 / 20', 'c-muted'], ['data', 'Data', '21 Dec 2026   1.6 s   7 of 20', '14 / 20', 'c-body'], ['voice-l', 'Your words, large', 'Leo fell asleep on my shoulder during the film.', '23 / 33', 'c-voice'], ['voice', 'Your words', 'Three weeks of boxes and phone calls, and I still made it to the recital.', '17 / 26', 'c-voice']]
    .map(([c, n, s, z, k]) => `<div><p class="t-label c-muted">${n}</p><p class="t-${c} ${k}">${s}</p><p class="t-label c-muted">${z}</p></div>`).join('');
  $('#f1').innerHTML = F.horizon({ w: 640, h: 380, top: 140, bottom: 240, dx: 70, elapsed: 2400 });
  $('#f2').innerHTML = F.depth({ w: 640, h: 380, cx: 270, cy: 200, r0: 70, n: 16, gap: 18, ex: 9, ey: -3, nodes: [[0, 60], [0, 200], [3, 250, 1], [5, 345, 1]] });
  $('#f3').innerHTML = F.sessionRing({ data: window.Screens.session, size: 350 });
  $('#f4').innerHTML = F.settle({ w: 640, h: 380, calm: 0.35, t: 1 });
  const box = (t, h) => `<div><h3>${t}</h3><div class="phone">${h}</div></div>`, st = (s) => `<p class="state">${s}</p>`, b = (c, f) => btn('Start', f).replace('class="btn', `class="btn ${c}`);
  $('#comps').innerHTML =
    box('Primary button', b('', 1) + st('Rest') + b('is-hover', 1) + st('Hover') + b('is-pressed', 1) + st('Pressed') + b('is-focus', 1) + st('Keyboard focus')) +
    box('Secondary button', b('') + st('Rest') + b('is-hover') + st('Hover') + b('is-pressed') + st('Pressed') + b('is-disabled') + st('Unavailable')) +
    box('Answer keys', keys('') + st('Rest') + keys('yes') + st('Armed by a swipe')) +
    box('Answer glyphs', `<div class="stack g3">${[['yes', 'Yes'], ['no', 'No'], ['unsure', 'Unsure'], ['skip', 'Skipped']].map(([k, l]) => `<span class="row g3 t-body">${F.glyph(k, 24)}${l}</span>`).join('')}</div>` + st('Told apart by shape, so they work without colour')) +
    box('Labels and filters', `<div class="row g2"><span class="tag">Accomplishment</span><span class="tag line">Moment</span></div>` + st('Kept, not kept') + `<div class="row g2"><button class="chip on">All</button><button class="chip">Strengths</button></div>` + st('Selected, available')) +
    box('Inputs', `<div class="inp">${ico.search}<span>Search 34 entries</span></div>` + st('Search') + `<div class="li">Vibration<div class="tog on"></div></div><div class="li">Reduce motion<div class="tog"></div></div>` + st('Setting on, setting off')) +
    box('Tab bar', tabs('Archive') + st('The lit point marks where you are')) +
    box('Icons', `<div class="row c-signal" style="flex-wrap:wrap;gap:22px">${Object.values(ico).join('')}</div>` + st('1.75 px strokes with square ends'));
  const groups = [
    ['Starting', 'First run opens with light, then sets the terms before anything is asked.', [['intro', 'Opening. One small figure under a shaft of falling light.'], ['welcome', 'Welcome. The orange world has closed into the circle from the logo.'], ['rules', 'Ground rules. No score, always optional, private, not treatment.'], ['home', 'Home. Three separate sections with equal weight, each with its own drawing.'], ['artwork', 'Artwork. Tap the logo on Home and the opening plays on its own. Tap again to return.']]],
    ['Rapid Response', 'The signature moment. A statement, a quiet field and three ways to answer.', [['rapidIntro', 'Introduction. The layout teaches the gesture.'], ['rest', 'A statement, ready. The bright line shows time passing without counting down.'], ['yes', 'Dragging to yes. The field leans and the button lights.'], ['no', 'Dragging to no. The same weight and colour as yes.'], ['unsure', 'Dragging down for unsure.'], ['long', 'The longest statements step down one size.'], ['between', 'Between statements. Every line returns to parallel.'], ['paused', 'Paused. The interrupted timing is discarded.'], ['complete', 'Complete. A shape made only from this session.']]],
    ['Deep Reflection', 'Slower and quieter. Your own words take over the screen.', [['deepIntro', 'Introduction. Writing here and writing on paper are equal choices.'], ['deepQ', 'A question. Type, speak or pick a prompt.'], ['deepSum', 'Summary. You choose what counts as evidence.']]],
    ['Paper journal', 'For anyone who would rather not type it into a phone. Baseline gives the structure and stays out of the way.', [['paperWhy', 'The case for paper, without big promises.'], ['paperBook', 'How to set up the notebook, front to back.'], ['paperPage', 'The page: five parts to copy each time.'], ['paperStep', 'Follow along. One part at a time, with nothing to type.'], ['paperEnd', 'Closing. Only the date is saved, unless they want to keep a line.']]],
    ['Archive and insights', 'What you kept, and what you answered.', [['archive', 'The archive. The baseline turned upright, with one point per entry.'], ['entry', 'An entry, linked to the statement it speaks to.'], ['insights', 'Insights. One row per session, with no interpretation.']]],
    ['Reset', 'Four short steps for a thought that won’t let go.', [['reset1', 'Name the thought and what comes with it.'], ['reset2', 'Thought and record, side by side. Doubt is a fine answer.'], ['reset3', 'A minute of visual attention. This one moves.'], ['reset4', 'One small action, or a route to a person.']]],
    ['Settings', '', [['settings', 'Every session setting, full control of your data, and who made the app.']]]];
  $('#shots').innerHTML = groups.map(([t, d, l]) => `<div class="group"><h3 class="t-statement c-heat">${t}</h3><p>${d}</p><div class="strip">${l.map(([k, c]) => `<figure id="s-${k}">${S[k]()}<figcaption>${c}</figcaption></figure>`).join('')}</div></div>`).join('');
  window.mountLive($('#live')); window.mountIntro($('#intro'), $('#replay'));
  /* Settle animates only while visible, and never with reduced motion */
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-settle]').forEach((el) => {
    const g = el.querySelector('svg'), [, , w, h] = g.getAttribute('viewBox').split(' ').map(Number); let on = false, t = 1, last;
    const tick = (now) => { if (!on || still.matches) return; t += Math.min(0.05, (now - (last || now)) / 1000); last = now; g.innerHTML = F.settleBody({ w, h, t, calm: Math.min(0.95, 0.35 + t / 75) }); requestAnimationFrame(tick); };
    new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v && !on) { on = true; last = 0; requestAnimationFrame(tick); } else if (!v) on = false; }).observe(el);
  });
})();
