/* Screen mocks. Content is sample data for a fictional person. */
(function () {
  const F = window.Fields;
  const I = (d) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const ico = {
    pause: I('M8 5V19M16 5V19'), close: I('M5 5L19 19M19 5L5 19'), back: I('M15 4L7 12L15 20'), next: I('M9 4L17 12L9 20'),
    arrow: I('M3 12H20M14 6L20 12L14 18'), plus: I('M12 4V20M4 12H20'), search: I('M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M15.5 15.5L21 21'),
    mic: I('M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5 11a7 7 0 0 0 14 0M12 18V22'),
    settings: I('M3 7H12M18 7H21M3 17H6M12 17H21M15 4a3 3 0 1 0 0 6a3 3 0 1 0 0-6M9 14a3 3 0 1 0 0 6a3 3 0 1 0 0-6'), play: I('M7 4L19 12L7 20Z'),
    heart: I('M12 20.5L3.8 12.3a5 5 0 0 1 7.1-7.1L12 6.3l1.1-1.1a5 5 0 0 1 7.1 7.1Z'), swap: I('M4 8H19M16 5L19 8L16 11M20 16H5M8 13L5 16L8 19'), again: I('M4.5 12a7.5 7.5 0 1 0 2.6-5.7M4 4V8.5H8.5')
  };
  const tri = { no: 'M12 1V15L1 8Z', yes: 'M4 1V15L15 8Z', unsure: 'M1 4H15L8 15Z' };
  const T = (k) => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${tri[k]}"/></svg>`;
  const status = `<div class="status"><span>9:41</span><svg width="26" height="13" viewBox="0 0 26 13" aria-hidden="true"><rect x=".5" y=".5" width="22" height="12" rx="3" fill="none" stroke="currentColor"/><rect x="2.5" y="2.5" width="16" height="8" rx="1.5" fill="currentColor"/><path d="M24.5 4.5v4" stroke="currentColor" stroke-width="1.5"/></svg></div>`;
  const phone = (body, cls = '') => `<div class="phone ${cls}">${status}${body}<div class="homebar"></div></div>`;
  const btn = (l, fill, icon = 'arrow', attr = '') => `<button class="btn ${fill ? 'fill' : ''}" ${attr}><span>${l}</span>${icon ? ico[icon] : ''}</button>`;
  const bar = (l, r = '<span></span>', m = '') => `<div class="bar">${l}${m}${r}</div>`;
  const ib = (i, label) => `<button class="ib" aria-label="${label}">${ico[i]}</button>`;
  const tabs = (on) => `<nav class="tabs">${['Home', 'Archive', 'Insights'].map((t) => `<div class="tab ${t === on ? 'on' : ''}">${t}</div>`).join('')}</nav>`;

  const keys = (armed) => `<div class="keys">${['no', 'yes', 'unsure'].map((k) => `<button class="key ${k} ${armed === k ? 'armed' : ''}" data-a="${k}">${T(k)}<span>${k[0].toUpperCase() + k.slice(1)}</span></button>`).join('')}</div>`;
  const size = (q) => (q.length > 56 ? 't-statement-long' : 't-statement');

  function rapid({ q, n = 7, total = 20, dx = 0, dy = 0, armed = '', elapsed = 0, flat = 0, finger, hide }) {
    return phone(`<div class="bgfield">${F.horizon({ dx, flat, elapsed })}</div>
      <div class="bar">${ib('pause', 'Pause')}<span class="count">${n} of ${total}</span><button class="tb" data-skip>Skip</button></div>
      <div class="band"><p class="${size(q)}" style="transform:translate(${dx * 0.2}px,${dy * 0.2}px);${hide ? 'opacity:0' : ''}">${q}</p></div>
      ${finger ? `<div class="finger" style="left:${finger[0]}px;top:${finger[1]}px"></div>` : ''}${keys(armed)}`, 'rapid');
  }

  /* one sample session, reused everywhere so the numbers always agree */
  const ans = 'yyuynyyynyusyynyyuny'.split('').map((c) => ({ y: 'yes', n: 'no', u: 'unsure', s: 'skip' }[c]));
  const lat = [1620, 2070, 1930, 1040, 1090, 1400, 1360, 2020, 2580, 1430, 940, 0, 2150, 1920, 1290, 2280, 1390, 1780, 3520, 1260];
  const session = ans.map((a, i) => ({ a, ms: lat[i] }));
  const count = (d, k) => d.filter((x) => x.a === k).length;
  const median = (d) => { const s = d.filter((x) => x.a !== 'skip' && x.ms > 0).map((x) => x.ms).sort((a, b) => a - b), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : 0; };
  const sec = (ms) => (ms / 1000).toFixed(1) + ' s';
  const NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'];

  function complete(d) {
    const done = d.length - count(d, 'skip');
    const cell = (k, l) => `<div class="row g2">${F.glyph(k)}<span class="t-label c-body">${count(d, k)} ${l}</span></div>`;
    return phone(`<div class="view">${bar('<span></span>', ib('close', 'Close'))}
      <h1 class="t-title c-heat">${NUM[done]} statement${done === 1 ? '' : 's'} answered.</h1>
      <div style="margin:4px 0 0">${F.sessionRing({ data: d })}</div>
      <div class="row between" style="margin-top:4px">${cell('yes', 'yes')}${cell('no', 'no')}${cell('unsure', 'unsure')}${cell('skip', 'skipped')}</div>
      <p class="t-label c-muted" style="margin-top:20px">Each spoke is one statement, clockwise from the top. Longer spokes took longer to answer. Half took under ${sec(median(d))}. That is an observation, not a grade.</p>
      <div class="grow"></div>
      <div class="stack g3">${btn('Add to your archive', true, 'plus', 'data-restart')}${btn('Look through answers')}</div></div>`);
  }

  /* twelve sessions for the insights matrix, from a small seeded generator */
  const dates = ['25 Dec', '23 Dec', '21 Dec', '18 Dec', '16 Dec', '14 Dec', '11 Dec', '9 Dec', '6 Dec', '3 Dec', '1 Dec', '28 Nov'];
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const history = dates.map((date, i) => i === 0 ? { date, d: session } : { date, d: Array.from({ length: 20 }, () => { const x = rnd(); return { a: x < 0.55 ? 'yes' : x < 0.82 ? 'no' : x < 0.95 ? 'unsure' : 'skip', ms: 900 + rnd() * 1900 }; }) });
  const answered = history.reduce((s, h) => s + h.d.length - count(h.d, 'skip'), 0);
  function matrix() {
    const p = 12.2, x0 = 52, rh = 22; let o = '';
    history.forEach((h, r) => {
      const y = 12 + r * rh;
      o += `<text x="0" y="${y + 4}" class="mx">${h.date}</text>` + h.d.map((a, i) => F.node(x0 + 6 + i * p, y, a.a, 4)).join('') + `<text x="342" y="${y + 4}" text-anchor="end" class="mx">${sec(median(h.d))}</text>`;
    });
    return `<svg width="342" height="${rh * 12 + 4}" viewBox="0 0 342 ${rh * 12 + 4}" role="img" aria-label="Answers in the last twelve sessions">${o}</svg>`;
  }

  const entries = [
    ['21 Dec', 'Accomplishment', 'Presented the redesign to the whole team. My voice shook for a minute, and then it didn’t.'],
    ['14 Dec', 'Moment', 'Leo fell asleep on my shoulder during the film. I didn’t move for an hour.'],
    ['9 Dec', 'Overcome', 'Three weeks of boxes and phone calls, and I still made it to the recital.'],
    ['2 Dec', 'Strength', 'Marta said I’m the person she calls when things get complicated.']
  ];
  const Q = {
    short: 'I can recognise my own strengths.', neg: 'I dismiss my accomplishments.', mid: 'I recognise the value of ordinary days.',
    long: 'I can acknowledge difficult emotions without letting them define everything.', un: 'I can tolerate uncertainty.'
  };

  const S = {
    intro: () => phone(`<div class="bgfield" style="left:0;top:0">${F.opening({ k: 0, t: 6 })}</div><div class="lock">${F.lockup(239, true)}</div><p class="t-label hint">Tap to continue</p>`, 'first'),
    artwork: () => phone(`<div class="bgfield" style="left:0;top:0">${F.opening({ k: 0, t: 9 })}</div>`, 'first'),
    welcome: () => phone(`<div class="bgfield" style="left:0;top:0">${F.opening({ k: 1, t: 6 })}</div>
      <div class="view"><div style="height:400px"></div><h1 class="t-statement c-heat">Right now is one point. You are the whole circle.</h1>
      <p class="t-body c-body" style="margin-top:16px">Baseline asks how you see yourself, and keeps the evidence you write down along the way.</p><div class="grow"></div>${btn('Begin', true)}</div>`),
    rules: () => phone(`<div class="view">${bar(ib('back', 'Back'))}<h1 class="t-statement c-heat" style="margin:12px 0 28px">Before you begin</h1>
      ${[['There is no score.', 'Baseline shows what you answered. It never tells you what that means about you.'], ['You can always stop.', 'Skip a statement, pause, or leave. Nothing resets and nobody keeps count of missed days.'], ['It stays on this phone.', 'No account. You can export or delete everything at any time.'], ['It is not treatment.', 'If you are struggling, a person will help more than an app can.']].map(([a, b]) => `<div style="border-top:1px solid var(--line-faint);padding:16px 0 18px"><h2 class="t-heading c-signal">${a}</h2><p class="t-body c-body" style="margin-top:4px">${b}</p></div>`).join('')}
      <button class="tb" style="padding:0;text-align:left;text-decoration:underline;text-underline-offset:4px">Find a helpline</button><div class="grow"></div>${btn('I understand', true)}</div>`),
    home: () => phone(`<div class="view"><div class="bar" style="padding:0 0 0 12px"><span class="c-signal" style="line-height:0">${F.lockup(145)}</span>${ib('settings', 'Settings')}</div>
      <div class="doors">${[
        ['Rapid Response', '20 statements,<br>about 90 seconds', F.horizon({ w: 230, h: 204, top: 80, bottom: 124, reach: 0.42, n: 12, elapsed: 2600 })],
        ['Deep Reflection', 'Six questions,<br>5 to 10 minutes', F.depth({ w: 230, h: 204, cx: 130, cy: 102, r0: 30, n: 9, gap: 13, ex: 5, ey: -2, nodes: [[0, 140], [3, 215, 1], [5, 20]] })],
        ['Reset', 'Four short steps,<br>2 to 5 minutes', F.settle({ w: 230, h: 204, n: 15, calm: 0.55, t: 1 })]
      ].map(([t, d, g]) => `<button class="door"><div class="bgfield">${g}</div><div class="veil"></div><h2 class="t-title c-heat">${t.replace(' ', '<br>')}</h2><p class="t-label c-body">${d}</p><span class="go">${ico.arrow}</span></button>`).join('')}</div></div>${tabs('Home')}`),
    rapidIntro: () => phone(`<div class="view">${bar(ib('back', 'Back'))}<h1 class="t-statement c-heat" style="margin-top:12px">Answer before you explain it to yourself.</h1>
      <p class="t-body c-body" style="margin-top:16px">Twenty statements, one at a time. Swipe, or use the buttons. Skip any you like.</p>
      <div style="margin:26px -24px 0;height:270px;position:relative">${F.horizon({ h: 270, top: 92, bottom: 178, reach: 0.5, n: 11 })}
        <div style="position:absolute;inset:92px 24px auto;height:86px;display:flex;justify-content:space-between;align-items:center" class="t-key c-signal"><span class="row g2">${T('no').replace('<svg', '<svg width="16" fill="currentColor"')}No</span><span class="stack" style="align-items:center;gap:4px">Unsure${T('unsure').replace('<svg', '<svg width="16" fill="currentColor"')}</span><span class="row g2">Yes${T('yes').replace('<svg', '<svg width="16" fill="currentColor"')}</span></div></div>
      <div class="grow"></div><p class="t-label c-muted" style="margin-bottom:20px">Baseline notes how long each answer takes. Fast or slow says nothing about whether it is true.</p>${btn('Start', true)}</div>`),
    rest: () => rapid({ q: Q.short, n: 7, elapsed: 1500 }),
    yes: () => rapid({ q: Q.mid, n: 8, dx: 104, elapsed: 2100, armed: 'yes', finger: [300, 548] }),
    no: () => rapid({ q: Q.neg, n: 9, dx: -104, elapsed: 1700, armed: 'no', finger: [90, 548] }),
    unsure: () => rapid({ q: Q.un, n: 10, dy: 90, elapsed: 2600, armed: 'unsure', finger: [195, 560] }),
    long: () => rapid({ q: Q.long, n: 11, elapsed: 3400 }),
    between: () => rapid({ q: '', n: 12, flat: 1, hide: true }),
    paused: () => phone(`<div class="bgfield" style="inset:0;opacity:.45">${F.horizon({ flat: 1 })}</div><div class="bar">${ib('close', 'End session')}<span class="count">12 of 20</span><span style="width:44px"></span></div>
      <div class="band"><div><h1 class="t-statement">Paused</h1><p class="t-body c-body" style="margin-top:12px">The clock is stopped. This statement’s time won’t be counted.</p></div></div>
      <div class="stack g3" style="position:absolute;left:24px;right:24px;bottom:34px">${btn('Resume', true, 'play')}${btn('End here and keep my answers', false, null)}</div>`, 'rapid'),
    complete: () => complete(session),
    deepIntro: () => phone(`<div class="bgfield fade" style="left:0;top:0">${F.depth({ h: 448, cx: 172, cy: 250, r0: 74, n: 16, gap: 19, ex: 9, ey: -4, nodes: [[0, 60], [0, 200], [0, 300], [3, 250, 1], [5, 345, 1]] })}</div>
      <div class="view">${bar(ib('close', 'Close'))}<div style="height:374px"></div><h1 class="t-statement c-heat">Take your time with this one.</h1><p class="t-body c-body" style="margin-top:14px">Six questions, here or in a notebook. Writing by hand is slower, and that can help. Nothing has to turn out positive.</p><div class="grow"></div><div class="stack g3">${btn('Write here', true)}${btn('Write on paper', true)}</div></div>`),
    deepQ: () => phone(`<div class="bgfield" style="right:0;top:102px">${F.depth({ w: 170, h: 150, cx: 88, cy: 78, r0: 22, n: 6, gap: 10, ex: 4, ey: -1, nodes: [[0, 90], [1, 150], [2, 210, 1]] })}</div>
      <div class="view">${bar(ib('close', 'Close'), '<span class="row"><button class="tb">Use paper</button><button class="tb">Skip</button></span>')}<p class="t-data c-body" style="margin-top:4px">3 of 6</p>
      <h1 class="t-title c-heat" style="margin:120px 0 24px">What did you handle this month that would have overwhelmed you a few years ago?</h1>
      <p class="t-voice-l c-voice">The move. Three weeks of boxes and phone calls, and I still made it to the recital.<span class="caret"></span></p><div class="grow"></div>
      <p class="t-label c-muted" style="margin-bottom:10px">Or start from a prompt</p><div class="chips" style="margin-bottom:20px"><button class="chip">What helped was</button><button class="chip">The hard part was</button><button class="chip">I noticed</button></div>
      <div class="row g3"><button class="btn" style="width:56px;padding:0;justify-content:center" aria-label="Answer by voice">${ico.mic}</button>${btn('Next', true)}</div></div>`),
    deepSum: () => phone(`<div class="view">${bar('<span></span>', ib('close', 'Close'))}<h1 class="t-title c-heat">What would you like to keep?</h1><p class="t-body c-body" style="margin:10px 0 22px">Anything you keep goes into your archive, in your words. The rest stays with this reflection.</p>
      ${[['Overcome', 'Three weeks of boxes and phone calls, and I still made it to the recital.', 1], ['Moment', 'The first quiet evening in the new kitchen, eating off the floor.', 1], ['Insight', 'I keep waiting for someone to tell me I’m doing fine.', 0], ['Looking forward', 'Seeing the garden when it isn’t winter.', 1]].map(([t, v, on]) => `<div class="row between g4" style="border-top:1px solid var(--line-faint);padding:14px 0 16px;align-items:flex-start"><div class="stack g2"><span class="tag ${on ? '' : 'line'}">${t}</span><p class="t-voice c-voice">${v}</p></div><div class="tog ${on ? 'on' : ''}" style="margin-top:2px"></div></div>`).join('')}
      <div class="grow"></div>${btn('Keep 3 in my archive', true)}</div>`),
    paperWhy: () => phone(`<div class="view">${bar(ib('back', 'Back'))}<h1 class="t-statement c-heat" style="margin:12px 0 14px">Some things are easier to put on paper.</h1>
      <p class="t-body c-body" style="margin-bottom:28px">If you’d rather not type this into a phone, don’t. A notebook is a very good place for it.</p>
      ${[['It slows you down.', 'Your hand is slower than your thoughts, so you have to choose what matters.'], ['Nobody else is there.', 'No screen, no notifications. You can write the sentence you would never send.'], ['It becomes a record.', 'Months from now you can turn back and read who you were today.']].map(([a, b]) => `<div style="border-top:1px solid var(--line-faint);padding:16px 0 18px"><h2 class="t-heading c-signal">${a}</h2><p class="t-body c-body" style="margin-top:4px">${b}</p></div>`).join('')}
      <div class="grow"></div><div class="stack g3">${btn('Set up my journal', true)}${btn('I already have one')}</div></div>`),
    paperBook: () => phone(`<div class="view">${bar(ib('back', 'Back'))}<h1 class="t-title c-heat" style="margin:12px 0 8px">Set up your journal</h1><p class="t-body c-body" style="margin-bottom:22px">Any notebook works. Give it three places.</p>
      ${[['first', 'First page: your baseline', 'Five things that are true about you on an ordinary day.'], ['middle', 'Middle: one page each time', 'The same five parts, whenever you reflect. Leave the left side empty for later thoughts.'], ['last', 'From the back: evidence', 'One line for each thing you did, noticed or got through. Add to it any time.']].map(([k, a, b]) => `<div class="book">${F.book(k)}<div><h2 class="t-heading c-signal">${a}</h2><p class="t-body c-body" style="margin-top:4px">${b}</p></div></div>`).join('')}
      <p class="t-body c-body" style="border-top:1px solid var(--line-faint);padding-top:16px">Once a week is plenty. When a hard day comes, open it from the back.</p>
      <div class="grow"></div>${btn('See the page', true)}</div>`),
    paperPage: () => phone(`<div class="view">${bar(ib('back', 'Back'))}<h1 class="t-title c-heat" style="margin:12px 0 8px">Your page, in five parts</h1><p class="t-body c-body" style="margin-bottom:16px">Copy the headings. The lines are only examples.</p>
      <div class="sheet">${[['Today', '25 December. Tired, but clear.'], ['What happened', 'My idea was passed over in the meeting.'], ['What I told myself', 'I have nothing useful to add.'], ['What is also true', 'Two people used my notes this week.'], ['What I’ll carry forward', 'Say it earlier. Ask Marta to back me up.']].map(([a, b], i) => `<div class="part"><span class="no">${i + 1}</span><div><h2>${a}</h2><p class="t-voice" style="margin-top:3px">${b}</p></div></div>`).join('')}</div>
      <p class="t-label c-muted" style="margin-top:14px">Part 4 doesn’t have to win against part 3. It only has to be on the page.</p>
      <div class="grow"></div><div class="stack g3">${btn('Write it with me', true)}${btn('Save the page as a PDF')}</div></div>`),
    paperStep: () => phone(`<div class="bgfield" style="right:0;top:102px">${F.depth({ w: 170, h: 150, cx: 88, cy: 78, r0: 22, n: 6, gap: 10, ex: 4, ey: -1, nodes: [[0, 90], [1, 150], [2, 210], [3, 300, 1]] })}</div>
      <div class="view">${bar(ib('close', 'Close'), '<button class="tb">Skip</button>')}<p class="t-data c-body" style="margin-top:4px">Part 4 of 5, on paper</p>
      <h1 class="t-statement c-heat" style="margin:120px 0 18px">What is also true</h1><p class="t-body c-body">Write one thing that happened, not one thing you should feel. Small is fine.</p>
      <div style="margin-top:28px;border-top:1px solid var(--line-faint);padding-top:16px"><p class="t-label c-muted" style="margin-bottom:8px">If you’re stuck, start with</p><p class="t-heading c-signal">This week I still managed to…</p><p class="t-heading c-signal" style="margin-top:10px">Someone who knows me would add…</p></div>
      <div class="grow"></div><p class="t-label c-muted" style="margin-bottom:14px">The screen stays on while you write.</p>${btn('I’ve written it', true)}</div>`),
    paperEnd: () => phone(`<div class="view">${bar('<span></span>', ib('close', 'Close'))}<h1 class="t-statement c-heat" style="margin:12px 0 14px">That page is yours.</h1><p class="t-body c-body">Baseline saves only that you wrote on 25 December. What you wrote stays in the notebook.</p>
      <div style="margin-top:36px;border-top:1px solid var(--line-faint);padding-top:20px"><h2 class="t-heading c-signal">Want to keep one line here?</h2><p class="t-body c-body" style="margin:4px 0 20px">Copy it from part 4, and Reset can show it to you on a harder day.</p>
      <p class="t-voice-l c-voice" style="padding-bottom:14px;border-bottom:1px solid var(--line-signal)">Two people used my notes this week.<span class="caret"></span></p></div>
      <div class="grow"></div><div class="stack g3">${btn('Keep this line', true)}${btn('Close without keeping')}</div></div>`),
    archive: () => phone(`<div class="view" style="overflow:hidden"><div class="row between" style="height:48px;margin-right:-12px"><h1 class="t-title c-heat">Your evidence</h1>${ib('plus', 'Add an entry')}</div>
      <div class="inp" style="margin:6px 0 14px">${ico.search}<span class="t-body">Search 34 entries</span></div><div class="chips" style="margin-bottom:24px;flex:none"><button class="chip on">All</button><button class="chip">Accomplishments</button><button class="chip">Moments</button><button class="chip">Strengths</button></div>
      <div class="tl">${entries.map(([d, t, v]) => `<article><div class="row g3"><span class="t-data c-body">${d}</span><span class="tag line">${t}</span></div><p class="t-voice c-voice" style="margin-top:8px">${v}</p></article>`).join('')}</div></div>${tabs('Archive')}`),
    entry: () => phone(`<div class="view">${bar(ib('back', 'Back'), '<button class="tb">Edit</button>')}<div class="row g3" style="margin:12px 0 18px"><span class="t-data c-body">21 Dec 2026</span><span class="tag">Accomplishment</span></div>
      <p class="t-voice-l c-voice">Presented the redesign to the whole team. My voice shook for a minute, and then it didn’t. Two people came by afterwards to ask how we got there.</p>
      <div class="tl" style="margin-top:34px;overflow:visible"><article style="padding-bottom:0"><p class="t-label c-muted">You linked this to a statement</p><p class="t-heading c-heat" style="margin:6px 0 10px">${Q.neg}</p><div class="row g2 t-label c-body">${F.glyph('yes')}You answered yes on 18 Dec</div></article></div>
      <div class="grow" style="background:var(--bg-base);z-index:1"></div><div style="background:var(--bg-base);z-index:1"><div class="li"><span>Offer this back to me in Reset</span><div class="tog on"></div></div><div class="li"><span>Link another statement</span>${ico.next}</div><div class="li" style="border-bottom:1px solid var(--line-faint)"><span class="c-signal">Delete this entry</span></div></div></div>`),
    insights: () => phone(`<div class="view"><div class="row between" style="height:48px"><h1 class="t-title c-heat">What you answered</h1></div>
      <div class="row" style="gap:36px;margin:10px 0 18px">${[[12, 'sessions'], [answered, 'answers'], [34, 'entries kept']].map(([n, l]) => `<div><div class="t-data-l c-heat">${n}</div><div class="t-label c-body">${l}</div></div>`).join('')}</div>
      <div class="row g3 t-label c-body" style="padding:12px 0 8px;border-top:1px solid var(--line-faint)"><span class="row g1">${F.glyph('yes')}Yes</span><span class="row g1">${F.glyph('no')}No</span><span class="row g1">${F.glyph('unsure')}Unsure</span><span class="row g1">${F.glyph('skip')}Skipped</span><span style="margin-left:auto" class="c-muted">Median</span></div>
      ${matrix()}
      <div style="border-top:1px solid var(--line-faint);margin-top:12px;padding-top:14px"><p class="t-label c-muted">Asked four times</p><p class="t-heading c-heat" style="margin:4px 0 10px">${Q.neg}</p>
      <div class="row between">${[['28 Nov', 'yes'], ['6 Dec', 'yes'], ['18 Dec', 'yes'], ['25 Dec', 'no']].map(([d, a]) => `<span class="row g1">${F.glyph(a)}<span class="t-data c-body">${d}</span></span>`).join('')}</div></div>
      </div>${tabs('Insights')}`),
    reset1: () => phone(`<div class="view">${bar(ib('close', 'Close'))}<h1 class="t-title c-heat" style="margin-top:12px">What is the thought?</h1><p class="t-voice-l c-voice" style="margin-top:20px;padding-bottom:16px;border-bottom:1px solid var(--line-signal)">I’m not good enough at what I do.<span class="caret"></span></p>
      <h2 class="t-heading c-heat" style="margin:36px 0 14px">What comes with it?</h2><div class="chips wrap">${['Shame', 'Fear', 'Anger', 'Sadness', 'Tiredness', 'Not sure'].map((c, i) => `<button class="chip ${i ? '' : 'on'}">${c}</button>`).join('')}</div>
      <p class="t-body c-body" style="margin-top:28px">Shame is heavy to carry. It’s allowed to be here while we look.</p><div class="grow"></div>${btn('Look at it', true)}</div>`),
    reset2: () => phone(`<div class="view">${bar(ib('back', 'Back'), '<button class="tb">Skip</button>')}<h1 class="t-title c-heat" style="margin-top:12px">A thought and a record are different things.</h1>
      <div style="margin-top:28px;padding:18px 0;border-top:1px solid var(--line-faint)"><p class="t-label c-signal" style="margin-bottom:8px">The thought says</p><p class="t-voice-l c-voice">I’m not good enough at what I do.</p></div>
      <div style="margin:0 -24px;padding:18px 24px 22px;background:var(--bg-tint);border-top:2px solid var(--line-signal)"><p class="t-label c-signal" style="margin-bottom:8px">You wrote this on 21 December</p><p class="t-voice-l c-voice">Presented the redesign to the whole team. My voice shook for a minute, and then it didn’t.</p></div>
      <p class="t-body c-body" style="margin-top:22px">Do they fit together? They don’t have to.</p><div class="grow"></div><div class="stack g3">${btn('Show me another')}${btn('Continue', true)}</div></div>`),
    reset3: () => phone(`<div class="bgfield" data-settle style="left:0;top:150px">${F.settle({ calm: 0.35, t: 1 })}</div><div class="view">${bar(ib('close', 'Close'), '<button class="tb">Skip</button>')}<h1 class="t-title c-heat" style="margin-top:12px;text-align:center">Follow the point</h1><div class="grow"></div><p class="t-body c-body" style="text-align:center;margin-bottom:20px">The lines settle in about a minute.<br>Stay longer, or leave sooner.</p>${btn('Continue', false)}</div>`),
    reset4: () => phone(`<div class="view">${bar(ib('back', 'Back'))}<h1 class="t-title c-heat" style="margin:12px 0 24px">What would help in the next ten minutes?</h1>
      ${['Step outside', 'Message someone', 'Drink some water', 'Do the first small part of it', 'Rest, on purpose'].map((x, i) => `<div class="li" style="min-height:60px"><span class="t-heading ${i === 1 ? 'c-heat' : 'c-body'}">${x}</span>${F.glyph(i === 1 ? 'mark' : 'no', 20).replace('r="10"', 'r="7"').replace('r="5"', 'r="3.5"')}</div>`).join('')}
      <div class="li" style="min-height:60px;border-bottom:1px solid var(--line-faint)"><span class="t-voice c-muted">Something else</span>${ico.plus}</div><button class="tb" style="padding:0;text-align:left;margin-top:16px;text-decoration:underline;text-underline-offset:4px">I need more help than this</button><div class="grow"></div>${btn('Finish', true)}</div>`),
    settings: () => phone(`<div class="view compact">${bar(ib('back', 'Back'))}<h1 class="t-title c-heat" style="margin:4px 0 18px">Settings</h1>
      <h2 class="t-heading c-signal" style="margin-bottom:6px">Rapid Response</h2>${[['Statements per session', '<span class="t-data c-body" style="font-size:17px">20</span>'], ['Show the time line', '<div class="tog on"></div>'], ['Buttons only, no swiping', '<div class="tog"></div>'], ['Vibration', '<div class="tog on"></div>'], ['Reduce motion', '<div class="tog"></div>']].map(([a, b]) => `<div class="li">${a}${b}</div>`).join('')}
      <h2 class="t-heading c-signal" style="margin:22px 0 8px">Your data</h2><div class="li">Ask for Face ID<div class="tog on"></div></div><div class="li">Export everything${ico.next}</div><div class="li" style="border-bottom:1px solid var(--line-faint)"><span class="c-signal">Delete everything</span>${ico.next}</div>
      <p class="t-label c-muted" style="margin-top:12px">Stored on this phone only. Baseline cannot read it.</p><button class="tb" style="padding:0;text-align:left;margin-top:6px;text-decoration:underline;text-underline-offset:4px">Find a helpline</button><div class="grow"></div>
      <div class="row between" style="border-top:1px solid var(--line-mid);padding-top:12px"><div><p class="t-label c-body">App created by Ito Salazar</p><a class="site" href="https://www.itosalazar.com">www.itosalazar.com</a></div><span class="c-signal" style="line-height:0">${F.mark(40)}</span></div></div>`)
  };
  /* ---- Say Out Loud: Baseline speaks in orange, and the phrase turns lavender when it is yours to say ---- */
  const TEN = [['I am good enough.', 1], ['It will be a great day.', 1], ['I’ll pay attention to the positive.', 1], ['I can take this one step at a time.'], ['My voice deserves to be heard.'], ['I have handled hard days before.'], ['I can ask for help.'], ['I am allowed to go slowly.'], ['What I do today matters.'], ['I am on my own side.']];
  const heart = (on, label = 'Favourite') => `<button class="ib heart ${on ? 'on' : ''}" aria-label="${label}">${ico.heart}</button>`;
  const pick = (on, t, d, art) => `<button class="pick ${on ? 'on' : ''}"><span class="radio"></span><span class="stack g1"><span class="t-heading ${on ? 'c-heat' : 'c-signal'}">${t}</span><span class="t-body c-body">${d}</span></span></button>`;
  const more = (a, b) => `<div class="li" style="min-height:56px"><span>${a}</span><span class="row g2 c-muted t-label">${b}${ico.next}</span></div>`;
  const pads = (mid, label) => `<div class="pads"><button class="pad" aria-label="Previous phrase">${ico.back}</button><button class="pad main" aria-label="${label}">${ico[mid]}</button><button class="pad" aria-label="Next phrase">${ico.next}</button></div>`;
  /* stands in for the live front camera */
  const mirror = (mine) => `<div class="mirror ${mine ? 'mine' : ''}"><div class="glow"></div><svg width="316" height="316" viewBox="0 0 316 316" aria-hidden="true"><path d="M158 74C184 74 200 95 199 124C198 152 184 178 172 184V204C186 216 232 220 256 238C276 253 284 286 288 330H28C32 286 40 253 60 238C84 220 130 216 144 204V184C132 178 118 152 117 124C116 95 132 74 158 74Z" fill="var(--ember-900)"/></svg></div><div class="mring ${mine ? 'mine' : ''}"></div>`;
  const loudBar = (n) => `<div class="bar">${ib('close', 'End')}<span class="count t-data c-body" style="font-size:15px">${n} of 10</span>${heart(n <= 3)}</div>`;
  Object.assign(S, {
    home4: () => phone(`<div class="view"><div class="bar" style="padding:0 0 0 12px"><span class="c-signal" style="line-height:0">${F.lockup(145)}</span>${ib('settings', 'Settings')}</div>
      <div class="doors quad">${[
        ['Rapid Response', '20 statements,<br>about 90 seconds', F.horizon({ w: 200, h: 149, top: 58, bottom: 91, reach: 0.32, n: 11, elapsed: 2600 })],
        ['Deep Reflection', 'Six questions,<br>5 to 10 minutes', F.depth({ w: 200, h: 149, cx: 104, cy: 74, r0: 22, n: 9, gap: 11, ex: 4, ey: -1.5, nodes: [[0, 140], [3, 215, 1], [5, 20]] })],
        ['Reset', 'Four short steps,<br>2 to 5 minutes', F.settle({ w: 200, h: 149, n: 13, calm: 0.7, t: 1 })],
        ['Say Out Loud', 'Ten phrases,<br>about 3 minutes', F.voice({ w: 200, h: 149, y: 74, amp: 40, cx: 92, spread: 0.36, r: 5, t: 0.4 })]
      ].map(([t, d, g]) => `<button class="door"><div class="bgfield">${g}</div><div class="veil"></div><h2 class="t-title c-heat">${t}</h2><p class="t-label c-body">${d}</p><span class="go">${ico.arrow}</span></button>`).join('')}</div></div>${tabs('Home')}`),
    loudIntro: () => phone(`<div class="bgfield" style="left:0;top:86px">${F.voice({ h: 130, y: 65, amp: 46, t: 0.4 })}</div><div class="view">${bar(ib('back', 'Back'))}<div style="height:128px"></div>
      <h1 class="t-statement c-heat">Ten phrases to say out loud.</h1><p class="t-body c-body" style="margin:12px 0 22px">Leave out any that don’t ring true today.</p>
      <div class="picks">${pick(1, 'In the mirror', 'Hear each phrase, then say it back while you look at yourself.')}${pick(0, 'Read and listen', 'Hear each phrase and follow the words. No need to speak.')}</div>
      <div style="margin-top:14px">${more('Today’s ten', '3 favourites, 7 new')}${more('Voice', 'Baseline')}</div>
      <div class="grow"></div>${btn('Start', true)}</div>`),
    loudTen: () => phone(`<div class="view">${bar(ib('back', 'Back'), '<button class="tb">Browse all</button>')}<h1 class="t-title c-heat" style="margin-top:4px">Today’s ten</h1><p class="t-body c-body" style="margin:6px 0 14px">Your favourites come first. The rest change every day.</p>
      ${TEN.map(([p, f]) => `<div class="li ten"><span>${p}</span><span class="row">${f ? '' : `<button class="ib" aria-label="Swap this phrase">${ico.swap}</button>`}${heart(f)}</span></div>`).join('')}
      <div class="grow"></div>${btn('Start', true)}</div>`),
    loudListen: () => phone(`<div class="bgfield" style="left:0;top:392px">${F.voice({ h: 200, y: 100, amp: 62, t: 1.1, r: 6 })}</div><div class="view" style="padding-bottom:0">${loudBar(4)}
      <div class="say" style="height:260px"><h1 class="t-statement c-heat">I can take this one step at a time.</h1></div><div style="height:206px"></div>
      <div class="row" style="justify-content:center"><button class="tb">Leave this one out</button></div></div>${pads('pause', 'Pause')}`),
    mirrorSetup: () => phone(`<div class="view">${bar(ib('back', 'Back'))}<h1 class="t-statement c-heat" style="margin:12px 0 14px">Which mirror?</h1><p class="t-body c-body" style="margin-bottom:26px">Stand where you can see your own eyes.</p>
      <div class="picks">${pick(1, 'This phone', 'The front camera shows you to yourself. The picture is never saved or sent.')}${pick(0, 'A real mirror', 'Put the phone down nearby. Baseline says each phrase, then waits for you.')}</div>
      <div style="margin-top:14px">${more('Time to say it', '6 seconds')}<div class="li" style="min-height:56px">Move on by itself<div class="tog on"></div></div></div>
      <div class="grow"></div><p class="t-label c-muted" style="margin-bottom:14px">Your phone will ask to use the camera. It turns off when you finish.</p>${btn('Continue', true)}</div>`),
    mirrorHear: () => phone(`${mirror(0)}<div class="bgfield" style="left:0;top:340px;z-index:1">${F.voice({ h: 160, y: 80, amp: 40, r: 12, t: 0.9 })}</div><div class="view" style="padding-bottom:0">${loudBar(5)}
      <div style="height:380px"></div><p class="t-label c-signal turn">Listen</p><div class="say up"><h1 class="t-statement c-heat">My voice deserves to be heard.</h1></div></div>${pads('pause', 'Pause')}`),
    mirrorSay: () => phone(`${mirror(1)}<div class="bgfield" style="left:0;top:340px;z-index:1">${F.voice({ h: 160, y: 80, talk: 0, r: 12, wait: 0.46 })}</div><div class="view" style="padding-bottom:0">${loudBar(5)}
      <div style="height:380px"></div><p class="t-label c-voice turn">Your turn</p><div class="say up"><h1 class="mineword c-voice">My voice deserves to be heard.</h1></div><div class="row" style="justify-content:center;margin-top:12px"><button class="tb">Hear it again</button></div></div>${pads('pause', 'Pause')}`),
    mirrorReal: () => phone(`<div class="view" style="padding-bottom:0">${loudBar(7)}<p class="t-label c-voice" style="margin-top:44px">Your turn</p><h1 class="farword c-voice" style="margin-top:16px">I can ask for help.</h1></div>
      <div class="bgfield" style="left:0;top:560px">${F.voice({ h: 100, y: 50, talk: 0, r: 12, wait: 0.7 })}</div><p class="t-body c-muted" style="position:absolute;left:24px;right:24px;bottom:64px;text-align:center">Tap anywhere to pause.<br>The screen stays on until you finish.</p>`),
    loudDone: () => phone(`<div class="view">${bar('<span></span>', ib('close', 'Close'))}<h1 class="t-title c-heat">Ten phrases, said out loud.</h1><p class="t-body c-body" style="margin:6px 0 14px">Did any feel like yours? Mark them and they’ll be there tomorrow.</p>
      ${TEN.map(([p, f], i) => `<div class="li ten"><span>${p}</span>${heart(f || i === 5)}</div>`).join('')}
      <div class="grow"></div>${btn('Done', true, null)}</div>`),
    phraseBank: () => phone(`<div class="view" style="overflow:hidden"><div class="bar">${ib('back', 'Back')}<span></span>${ib('plus', 'Write your own')}</div><h1 class="t-title c-heat" style="margin-top:4px">Phrases</h1>
      <div class="inp" style="margin:8px 0 14px">${ico.search}<span class="t-body">Search 150 phrases</span></div><div class="chips" style="margin-bottom:10px;flex:none"><button class="chip on">Favourites</button><button class="chip">Morning</button><button class="chip">Worth</button><button class="chip">Courage</button><button class="chip">Attention</button></div>
      ${[['I am good enough.'], ['It will be a great day.'], ['I finish what matters and leave the rest.', 1], ['I’ll pay attention to the positive.'], ['I can begin again at any hour.'], ['I have handled hard days before.'], ['I don’t have to earn rest.'], ['I can be nervous and still do it.']].map(([p, mine]) => `<div class="li bank"><button class="ib" aria-label="Hear it">${ico.play}</button><span class="${mine ? 't-voice c-voice' : ''}" style="flex:1">${p}</span>${heart(1)}</div>`).join('')}</div>`),
    phraseOwn: () => phone(`<div class="view">${bar(ib('close', 'Close'))}<h1 class="t-title c-heat" style="margin-top:12px">Write one of your own</h1><p class="t-body c-body" style="margin-top:8px">Short enough to say in one breath.</p>
      <p class="t-voice-l c-voice" style="margin-top:28px;padding-bottom:16px;border-bottom:1px solid var(--line-signal)">I finish what matters and leave the rest.<span class="caret"></span></p>
      <p class="t-label c-muted" style="margin:22px 0 10px">Or start from</p><div class="chips"><button class="chip">Today I will</button><button class="chip">I am allowed to</button><button class="chip">I can</button></div>
      <h2 class="t-heading c-heat" style="margin:36px 0 4px">Hear it in your own voice</h2><p class="t-body c-body" style="margin-bottom:12px">Record it once and it plays back in place of Baseline’s voice.</p>
      <div class="li" style="border-bottom:1px solid var(--line-faint);min-height:60px"><button class="ib" style="margin-left:-12px" aria-label="Play your recording">${ico.play}</button><span class="t-label c-voice" style="flex:1;margin-left:-12px">Your voice, 0:03</span><button class="tb" style="margin-right:-12px">Record again</button></div>
      <div class="grow"></div>${btn('Add to my favourites', true, 'plus')}</div>`)
  });
  window.Screens = { S, rapid, complete, keys, ico, btn, tabs, T, size, session, bankQ: Q };
})();
