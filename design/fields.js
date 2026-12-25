/* Field graphics. Pure functions that return SVG markup, no DOM access. */
(function () {
  const lerp = (a, b, t) => a + (b - a) * t;
  const n1 = (x) => x.toFixed(1);
  const svg = (w, h, body, cls = '') =>
    `<svg class="field ${cls}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${body}</svg>`;

  /* HORIZON: two banks of lines converge on the band that holds the statement.
     dx moves the vertex with the finger. flat 0..1 collapses the field to parallel lines.
     elapsed (ms) grows the timer from the vertex; it slows down and never runs out. */
  function horizonBody({ w = 390, h = 844, top = 262, bottom = 492, dx = 0, flat = 0, elapsed = 0, n = 17, reach = 1 }) {
    const cx = w / 2 + dx, lean = Math.max(-1, Math.min(1, dx / 110));
    let out = '';
    for (let i = n - 1; i >= 0; i--) {
      const t = i / (n - 1);
      const v = lerp(150 * Math.pow(t, 1.7) * reach, i * 13, flat);
      const e = lerp((24 + 430 * Math.pow(t, 1.55)) * reach, i * 13, flat);
      const base = 0.95 - 0.8 * Math.pow(t, 0.6);
      for (const side of [-1, 1]) {
        const x = side < 0 ? 0 : w;
        const o = Math.min(1, Math.max(0.05, base * (1 + 0.72 * lean * side)));
        for (const [y0, dir] of [[top, -1], [bottom, 1]])
          out += `<path d="M${x} ${n1(y0 + dir * e)}L${n1(cx)} ${n1(y0 + dir * v)}" stroke="var(--line-signal)" stroke-opacity="${o.toFixed(2)}"/>`;
      }
    }
    const half = (w / 2) * (1 - Math.exp(-elapsed / 3800)) * (1 - flat);
    if (half > 0.5) {
      const l = Math.min(half, cx), r = Math.min(half, w - cx);
      const yL = bottom + l * 24 * reach / cx, yR = bottom + r * 24 * reach / (w - cx);
      out += `<path d="M${n1(cx - l)} ${n1(yL)}L${n1(cx)} ${bottom}L${n1(cx + r)} ${n1(yR)}" stroke="var(--ember-300)" stroke-width="4" fill="none"/>`;
    }
    return out;
  }
  const horizon = (o = {}) => svg(o.w || 390, o.h || 844, horizonBody(o), 'horizon');

  /* DEPTH: rings that drift off centre as they grow. */
  function depth({ w = 390, h = 400, cx = 195, cy = 200, r0 = 54, n = 13, gap = 17, ex = 7, ey = -3, nodes = [], dim = 1 } = {}) {
    let out = '';
    for (let i = n - 1; i >= 0; i--) {
      const r = r0 + gap * i, o = (0.95 - 0.8 * Math.pow(i / n, 0.6)) * dim;
      out += `<circle cx="${n1(cx + ex * i)}" cy="${n1(cy + ey * i)}" r="${n1(r)}" fill="none" stroke="var(--line-signal)" stroke-width="${i === 0 ? 2.5 : 1 + i * 0.08}" stroke-opacity="${o.toFixed(2)}"/>`;
    }
    for (const [i, deg, big] of nodes) {
      const a = (deg * Math.PI) / 180, r = r0 + gap * i;
      const x = cx + ex * i + r * Math.cos(a), y = cy + ey * i + r * Math.sin(a);
      out += node(x, y, big ? 'mark' : 'yes', big ? 5 : 4);
    }
    return svg(w, h, out, 'depth');
  }

  /* Answer glyphs: identity is carried by shape, never by colour. */
  function node(x, y, kind, r = 4) {
    const p = `cx="${n1(x)}" cy="${n1(y)}"`;
    if (kind === 'yes') return `<circle ${p} r="${r}" fill="var(--ember-300)"/>`;
    if (kind === 'no') return `<circle ${p} r="${r - 0.75}" fill="var(--bg-base)" stroke="var(--ember-300)" stroke-width="1.5"/>`;
    if (kind === 'unsure') return `<path d="M${n1(x - r)} ${n1(y)}H${n1(x + r)}" stroke="var(--ember-300)" stroke-width="2"/>`;
    if (kind === 'mark') return `<circle ${p} r="${r * 2}" fill="var(--bg-base)" stroke="var(--ember-300)" stroke-width="1.5"/><circle ${p} r="${r}" fill="var(--ember-300)"/>`;
    return `<circle ${p} r="1.75" fill="var(--ember-500)"/>`;
  }
  const glyph = (kind, s = 16) => `<svg class="glyph" width="${s}" height="${s}" viewBox="0 0 16 16" aria-hidden="true">${node(8, 8, kind, 5)}</svg>`;

  /* SESSION RING: one spoke per statement, clockwise from the top. Length is response time. */
  function sessionRing({ data, size = 342, r = 74 }) {
    const c = size / 2, max = Math.max(...data.map((d) => d.ms || 0), 3000), room = c - r - 12;
    let out = `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--line-signal)" stroke-width="2.5"/>`;
    data.forEach((d, i) => {
      const a = (i / data.length) * 2 * Math.PI - Math.PI / 2, cos = Math.cos(a), sin = Math.sin(a);
      if (d.a === 'skip') { out += node(c + cos * r, c + sin * r, 'skip'); return; }
      const R = r + 14 + (room - 14) * (d.ms / max);
      out += `<path d="M${n1(c + cos * r)} ${n1(c + sin * r)}L${n1(c + cos * R)} ${n1(c + sin * R)}" stroke="var(--line-mid)"/>`;
      if (d.a === 'unsure') {
        out += `<path d="M${n1(c + cos * R - sin * 5)} ${n1(c + sin * R + cos * 5)}L${n1(c + cos * R + sin * 5)} ${n1(c + sin * R - cos * 5)}" stroke="var(--ember-300)" stroke-width="2"/>`;
      } else out += node(c + cos * R, c + sin * R, d.a, 5);
    });
    return svg(size, size, out, 'ring');
  }

  /* SETTLE: disturbed lines that calm towards parallel. calm 0..1, t in seconds. Never fully flat. */
  function settleBody({ w = 390, h = 520, n = 23, calm = 0.35, t = 0 }) {
    let out = '', mid = (n - 1) / 2;
    const y = (x, i) => {
      const u = x / w - 0.5, env = Math.exp(-u * u * 11), k = 1 - Math.abs(i - mid) / (mid + 1);
      const amp = lerp(46, 9, calm) * env * (0.25 + 0.75 * k);
      const rough = Math.sin(x * 0.071 + i * 1.9 + t * 0.9) * (1 - calm) * 0.75;
      return h * (0.08 + (0.84 * i) / (n - 1)) - amp * (Math.sin(x * 0.021 + i * 0.16 * (1 - calm) + t * 0.5) + rough);
    };
    for (let i = 0; i < n; i++) {
      let d = '';
      for (let x = 0; x <= w; x += 6) d += (x ? 'L' : 'M') + x + ' ' + n1(y(x, i));
      const isMid = i === mid, o = isMid ? 1 : 0.75 - 0.62 * (Math.abs(i - mid) / mid);
      out += `<path d="${d}" fill="none" stroke="var(--line-signal)" stroke-width="${isMid ? 2 : 1}" stroke-opacity="${o.toFixed(2)}"/>`;
    }
    const px = w * (0.5 + 0.38 * Math.sin(t * 0.55 + 0.5));
    return out + node(px, y(px, mid), 'mark', 6);
  }
  const settle = (o = {}) => svg(o.w || 390, o.h || 520, settleBody(o), 'settle');

  /* LIGHT: one figure on the baseline under a shaft of falling light.
     Everything is a function of t, so the still mocks and the live version match. */
  const hash = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const figure = (x, y, h) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${(h / 100).toFixed(3)})" fill="var(--ember-900)">
    <ellipse cx="0" cy="-92.5" rx="5.4" ry="6.8"/><path d="M-3.4 -88H3.4V-84C8 -82 13 -81 14 -75C15.6 -66 16.4 -54 16 -42C15.6 -39.6 13.2 -39.6 12.8 -42L11.4 -62L11.8 -36H-11.8L-11.4 -62L-12.8 -42C-13.2 -39.6 -15.6 -39.6 -16 -42C-16.4 -54 -15.6 -66 -14 -75C-13 -81 -8 -82 -3.4 -84Z"/>
    <path d="M-10.4 -37H-.9L-2.6 -2.4C-2.7 -.6 -3.4 0 -5 0H-9.8C-10.8 0 -11 -1 -10.2 -1.8L-8.8 -3.4Z"/><path d="M10.4 -37H.9L2.6 -2.4C2.7 -.6 3.4 0 5 0H9.8C10.8 0 11 -1 10.2 -1.8L8.8 -3.4Z"/></g>`;
  let uid = 0;
  function sceneDefs(id) {
    const g = (n, st) => `<linearGradient id="${n}${id}" x1="0" y1="0" x2="0" y2="1">${st.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
    return g('sky', [[0, '#ff8a1c'], [0.72, '#ff7a2e'], [1, '#ff4a26']]) + g('haze', [[0, '#ff4a26', 0], [1, '#d8301c', 1]]) + g('gnd', [[0, '#c9281b'], [0.35, '#7d1518'], [1, '#2a1430']]) + g('pool', [[0, '#2a1430', 0.75], [1, '#2a1430', 0]]);
  }
  /* hy = horizon, fy = feet, fh = figure height, light 0..1 = how far the shaft has come down */
  function sceneBody({ id = '', w = 390, h = 844, cx = 195, hy = 560, fy = 628, fh = 104, t = 0, light = 1, k = 1 }) {
    let o = `<rect x="0" y="0" width="${w}" height="${n1(hy)}" fill="url(#sky${id})"/>`;
    const reach = hy * light;
    [150, 118, 90, 66, 48].forEach((b, i) => { const s = b * k; o += `<rect x="${n1(cx - s)}" y="0" width="${n1(s * 2)}" height="${n1(reach * lerp(0.62 + i * 0.09, 1, light * light))}" fill="#ffb000" fill-opacity="${(0.13 + i * 0.05).toFixed(2)}"/>`; });
    /* the shaft: narrow columns whose bright and dark runs slide down together, with ragged edges */
    const N = 34, cw = 2.3 * k, half = (N * cw) / 2, top = fy - fh, P = 310 * k, wave = (c, q) => Math.sin(c * 0.31 + q) * 0.6 + Math.sin(c * 0.83 + q * 2.1) * 0.4;
    const runs = [[0.02, 0.2, '#ff8a1c', 1], [0.2, 0.11, '#ffe58a', 4], [0.5, 0.15, '#ff9a1f', 7], [0.63, 0.16, '#ffd84d', 2], [0.86, 0.06, '#ff7a2e', 9]];
    for (let c = 0; c < N; c++) {
      const x = cx - half + c * cw, end = Math.min(reach * lerp(0.55 + 0.25 * hash(c + 77) + 0.2 * wave(c, 5), 1, light * light), top * (0.8 + 0.1 * wave(c, 3 + t * 0.12) + 0.1 * hash(c + 90)));
      const fall = t * 30 * k + wave(c, 1) * 34 * k + 12 * k * Math.sin(t * 0.4 + c * 0.45) + hash(c) * 30 * k;
      o += `<rect x="${n1(x)}" y="0" width="${n1(cw + 0.3)}" height="${n1(end)}" fill="#ffbe14" fill-opacity=".9"/>`;
      for (let j = -1; j < Math.ceil(top / P) + 1; j++) for (const [s0, len, col, q] of runs) {
        const size = len * (1 + 0.75 * wave(c, q)) - 0.02; if (size < 0.012) continue;
        const y = j * P + s0 * P + (fall % P), a = Math.max(0, y), b = Math.min(end, y + size * P);
        if (b - a > 1) o += `<rect x="${n1(x)}" y="${n1(a)}" width="${n1(cw + 0.3)}" height="${n1(b - a)}" fill="${col}"/>`;
      }
      if (hash(c + 150) > 0.45) o += `<rect x="${n1(x)}" y="${n1(end)}" width="1" height="${n1((10 + 44 * hash(c + 160)) * k * light)}" fill="#ffc94a" fill-opacity=".6"/>`;
    }
    /* sparse rain across the whole width */
    for (let i = 0; i < 34; i++) {
      const x = hash(i + 200) * w, len = 18 + 60 * hash(i + 300), y = ((hash(i + 400) * (hy + 160) + t * (150 + 130 * hash(i + 500))) % (hy + 200)) - 60;
      if (light > hash(i + 600)) o += `<path d="M${n1(x)} ${n1(y)}V${n1(y + len)}" stroke="#ffd98a" stroke-width="1" stroke-opacity="${(0.12 + 0.3 * hash(i + 700)).toFixed(2)}"/>`;
    }
    o += `<rect x="0" y="${n1(hy - 150 * k)}" width="${w}" height="${n1(150 * k)}" fill="url(#haze${id})"/><rect x="0" y="${n1(hy - 0.5)}" width="${w}" height="${n1(h - hy + 1)}" fill="url(#gnd${id})"/>`;
    for (let i = 0; i < 12; i++) { const y = hy + 5 + Math.pow(i / 11, 1.6) * (150 * k), x = hash(i + 20) * w * 0.7, l = w * (0.16 + 0.3 * hash(i + 31)); o += `<path d="M${n1(x)} ${n1(y)}H${n1(x + l)}" stroke="#ff4a26" stroke-opacity="${(0.5 - i * 0.035).toFixed(2)}"/>`; }
    /* light on wet ground: broken strokes, widest near the horizon */
    for (let i = 0; i < 17; i++) { const y = hy + 3 + i * 7.2 * k, l = (30 + 34 * hash(i + 801)) * k * (1 - i * 0.03), x = cx + (hash(i + 811) - 0.5) * 34 * k; o += `<path d="M${n1(x - l)} ${n1(y)}H${n1(x + l)}" stroke="#ff9a1f" stroke-width="${(2.6 * k).toFixed(1)}" stroke-opacity="${(light * (0.62 - i * 0.034)).toFixed(2)}"/>`; }
    o += `<path d="M${n1(cx - fh * 0.1)} ${n1(fy - 1)}H${n1(cx + fh * 0.1)}L${n1(cx + fh * 0.16)} ${n1(fy + fh * 0.55)}H${n1(cx - fh * 0.16)}Z" fill="url(#pool${id})"/>`;
    return o + figure(cx, fy, fh);
  }
  /* k 0 = the opening, full bleed. k 1 = the welcome screen, the same world held inside the circle. */
  function openingBody({ id = '', k = 1, t = 2, light = 1 }) {
    const R = lerp(545, 158, k), cy = lerp(500, 262, k), ink = Math.max(0, (k - 0.7) / 0.3);
    let o = `<defs>${sceneDefs(id)}<clipPath id="iris${id}"><circle cx="195" cy="${n1(cy)}" r="${n1(R)}"/></clipPath></defs>`;
    o += `<g clip-path="url(#iris${id})">${sceneBody({ id, hy: lerp(560, 352, k), fy: lerp(628, 402, k), fh: lerp(104, 82, k), k: lerp(1, 0.72, k), h: k < 1 ? 844 : 430, t, light })}</g>`;
    if (ink > 0) o += `<circle cx="195" cy="${n1(cy)}" r="${n1(R)}" fill="none" stroke="var(--line-signal)" stroke-width="2.5" stroke-opacity="${ink.toFixed(2)}"/><path d="M${n1(195 - 195 * ink)} 420H${n1(195 + 195 * ink)}" stroke="var(--line-signal)" stroke-width="2.5"/><circle cx="195" cy="420" r="${n1(9 * ink)}" fill="var(--ember-300)"/><circle cx="195" cy="420" r="${n1(18 * ink)}" fill="none" stroke="var(--ember-300)" stroke-width="1.5"/>`;
    return o;
  }
  const opening = (o = {}) => { const id = 'o' + ++uid; return svg(390, 844, openingBody({ ...o, id }), 'opening'); };

  /* the notebook, drawn as page edges with the part in use filled */
  const book = (part) => { const w = 92, h = 68; let o = ''; const lit = { first: [0, 1], middle: [2, 9], last: [10, 11] }[part];
    for (let i = 0; i < 12; i++) { const on = i >= lit[0] && i <= lit[1], x = 6 + i * 7; o += `<path d="M${x} ${on ? 6 : 14}V${h - 6}" stroke="${on ? 'var(--text-voice)' : 'var(--line-neutral)'}" stroke-width="${on ? 3 : 1.5}"/>`; }
    return svg(w, h, o + `<path d="M0 ${h - 4}H${w}" stroke="var(--line-signal)" stroke-width="1.5"/>`, 'edges'); };

  /* LOGO: a whole circle touching the line at one point. The point is now. */
  const mark = (s = 48, line = true) => `<svg class="mark" width="${s}" height="${s}" viewBox="0 0 48 48" role="img" aria-label="BASELINE mark">
    <circle cx="24" cy="20" r="16" fill="none" stroke="currentColor" stroke-width="2.5"/>${line ? '<path d="M0 36H48" stroke="currentColor" stroke-width="2.5"/>' : ''}<circle cx="24" cy="36" r="5" fill="currentColor"/></svg>`;
  const lockup = (h = 48) => `<svg class="lockup" height="${h}" viewBox="0 0 268 48" role="img" aria-label="BASELINE">
    <circle cx="22" cy="20" r="16" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M0 36H268" stroke="currentColor" stroke-width="2.5"/><circle cx="22" cy="36" r="5" fill="currentColor"/>
    <text x="54" y="35.5" font-family="Barlow, 'DIN Alternate', sans-serif" font-weight="600" font-size="44" textLength="210" fill="currentColor">BASELINE</text></svg>`;

  window.Fields = { horizon, horizonBody, depth, node, glyph, sessionRing, settle, settleBody, mark, lockup, svg, opening, openingBody, book };
})();
