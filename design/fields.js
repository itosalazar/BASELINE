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
  /* the logo's circle and line around the figure. g 0..1 is how much has been drawn, warm 0..1 turns navy and amber into signal red */
  const mix = (a, b, t) => `rgb(${[1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t))).join()})`;
  function around({ cx, y, R, p, w, g = 1, warm = 0, sw = 3 }) {
    if (g <= 0) return ''; p *= Math.min(1, g * 4);
    const a = Math.PI * g, dx = R * Math.sin(a), ay = y - R + R * Math.cos(a), ink = mix('#0a1127', '#ff4a26', warm), big = g > 0.5 ? 1 : 0;
    const arc = g >= 0.999 ? `M${n1(cx + R)} ${n1(y - R)}a${n1(R)} ${n1(R)} 0 1 1 ${n1(-2 * R)} 0a${n1(R)} ${n1(R)} 0 1 1 ${n1(2 * R)} 0` : `M${n1(cx + dx)} ${n1(ay)}A${n1(R)} ${n1(R)} 0 ${big} 1 ${n1(cx - dx)} ${n1(ay)}`;
    return `<path d="${arc}M${n1(cx - (w / 2) * g)} ${n1(y)}H${n1(cx + (w / 2) * g)}" fill="none" stroke="${ink}" stroke-width="${sw}"/><circle cx="${cx}" cy="${n1(y)}" r="${n1(p)}" fill="${mix('#ffb000', '#ff4a26', warm)}"/><path d="M${n1(cx - p * 0.52)} ${n1(y - p * 0.28)}h${n1(p * 1.04)}L${cx} ${n1(y + p * 0.6)}Z" fill="#0a1127"/>`;
  }
  /* k 0 = the opening, full bleed. k 1 = the welcome screen, the same world held inside the circle. */
  function openingBody({ id = '', k = 1, t = 2, light = 1, ring = 1 }) {
    const R = lerp(545, 158, k), cy = lerp(500, 262, k);
    return `<defs>${sceneDefs(id)}<clipPath id="iris${id}"><circle cx="195" cy="${n1(cy)}" r="${n1(R)}"/></clipPath></defs>`
      + `<g clip-path="url(#iris${id})">${sceneBody({ id, hy: lerp(560, 352, k), fy: lerp(628, 402, k), fh: lerp(104, 82, k), k: lerp(1, 0.72, k), h: k < 1 ? 844 : 430, t, light })}</g>`
      + around({ cx: 195, y: lerp(560, 420, k), R: 158, p: lerp(7.5, 12, k), w: 390, g: ring, warm: Math.max(0, (k - 0.6) / 0.4), sw: lerp(3, 2.5, k) });
  }
  /* the graphic beside the app statement */
  const cover = () => { const id = 'c' + ++uid; return svg(1154, 1316, `<defs>${sceneDefs(id)}</defs>${sceneBody({ id, w: 1154, h: 1316, cx: 577, hy: 864, fy: 969, fh: 159, k: 1.54, t: 6 })}${around({ cx: 577, y: 864, R: 378, p: 12, w: 1154, sw: 6.25 })}`, 'cover'); };
  const opening = (o = {}) => { const id = 'o' + ++uid; return svg(390, 844, openingBody({ ...o, id }), 'opening'); };

  /* the notebook, drawn as page edges with the part in use filled */
  const book = (part) => { const w = 92, h = 68; let o = ''; const lit = { first: [0, 1], middle: [2, 9], last: [10, 11] }[part];
    for (let i = 0; i < 12; i++) { const on = i >= lit[0] && i <= lit[1], x = 6 + i * 7; o += `<path d="M${x} ${on ? 6 : 14}V${h - 6}" stroke="${on ? 'var(--text-voice)' : 'var(--line-neutral)'}" stroke-width="${on ? 3 : 1.5}"/>`; }
    return svg(w, h, o + `<path d="M0 ${h - 4}H${w}" stroke="var(--line-signal)" stroke-width="1.5"/>`, 'edges'); };

  /* LOGO: a whole circle touching the line at one point, with an arrow cut through the point. The point is now. */
  const LETTERS = 'M25.68 .84C32.46 .84 37.77 2.52 41.62 5.87C45.53 9.22 47.49 13.94 47.49 20.02C47.49 23.87 46.54 27.15 44.66 29.88C42.84 32.53 40.22 34.56 36.79 35.96C36.45 36.17 36.45 36.38 36.79 36.58C40.57 38.12 43.43 40.39 45.39 43.4C47.35 46.4 48.33 50.04 48.33 54.3C48.33 60.59 46.3 65.48 42.25 68.98C41.74 69.42 41.22 69.83 40.67 70.22L0 70.22L0 1.89C0 1.19 .35 .84 1.05 .84L25.68 .84ZM7.86 39.63C7.58 39.63 7.44 39.76 7.44 40.04L7.44 67.2C7.44 67.47 7.58 67.61 7.86 67.61L26.42 67.61C30.82 67.61 34.31 66.36 36.9 63.84C39.56 61.32 40.88 57.93 40.88 53.67C40.88 49.54 39.6 46.23 37.05 43.74L36.54 43.27C33.91 40.84 30.4 39.63 26 39.63L7.86 39.63ZM7.86 7.34C7.58 7.34 7.44 7.48 7.44 7.76L7.44 32.92C7.44 33.2 7.58 33.33 7.86 33.33L25.68 33.33C30.09 33.33 33.58 32.18 36.17 29.88C38.82 27.57 40.15 24.49 40.15 20.65C40.15 16.72 38.9 13.58 36.41 11.23L35.92 10.78C33.36 8.49 29.95 7.34 25.68 7.34L7.86 7.34ZM89.58 .84C90.21 .84 90.63 1.12 90.84 1.68L113.19 70.22L58.95 70.22L81.2 1.68C81.41 1.12 81.83 .84 82.46 .84L89.58 .84ZM86.02 10.27C85.84 10.27 85.7 10.36 85.61 10.55L67.77 66.53C67.68 66.72 67.68 66.9 67.77 67.08C67.96 67.17 68.14 67.22 68.32 67.22L103.72 67.22C103.91 67.22 104.04 67.17 104.14 67.08C104.32 66.9 104.36 66.72 104.27 66.53L86.43 10.55C86.34 10.36 86.21 10.27 86.02 10.27ZM144.87 0C152.62 0 158.74 1.82 163.21 5.45C167.68 9.09 169.92 13.91 169.92 19.92L169.92 22.22C169.92 22.92 169.57 23.27 168.87 23.27L163.63 23.27C162.93 23.27 162.58 22.92 162.58 22.22L162.58 20.34C162.58 16.28 160.97 12.96 157.76 10.38C154.61 7.79 150.21 6.5 144.55 6.5C139.59 6.5 135.78 7.51 133.12 9.54C130.47 11.57 129.14 14.5 129.14 18.35C129.14 20.86 129.77 22.96 131.03 24.63C132.36 26.24 134.21 27.67 136.58 28.93C139.03 30.12 142.77 31.69 147.8 33.65C152.9 35.75 156.99 37.7 160.07 39.52C163.21 41.34 165.73 43.57 167.61 46.23C169.57 48.82 170.55 52 170.55 55.77C170.55 61.64 168.38 66.32 164.05 69.82C163.88 69.95 163.71 70.09 163.53 70.22L127.94 70.22C127.71 70.05 127.48 69.89 127.25 69.71C122.71 66.15 120.44 61.4 120.44 55.46L120.44 52.21C120.44 51.51 120.79 51.16 121.49 51.16L126.62 51.16C127.32 51.16 127.67 51.51 127.67 52.21L127.67 55.04C127.67 59.09 129.35 62.37 132.7 64.89C136.06 67.34 140.71 68.56 146.65 68.56C152.03 68.56 156.12 67.44 158.91 65.2C161.71 62.9 163.11 59.86 163.11 56.08C163.11 53.64 162.44 51.54 161.11 49.79C159.86 48.05 157.86 46.4 155.14 44.87C152.48 43.33 148.71 41.55 143.82 39.52C138.58 37.42 134.49 35.61 131.55 34.07C128.69 32.46 126.34 30.44 124.53 27.99C122.78 25.47 121.91 22.33 121.91 18.55C121.91 12.68 123.93 8.14 127.99 4.93C132.11 1.64 137.74 0 144.87 0ZM233.35 .84C234.04 .84 234.39 1.19 234.39 1.89L234.39 6.29C234.39 6.99 234.04 7.34 233.35 7.34L194.77 7.34C194.49 7.34 194.35 7.48 194.35 7.76L194.35 33.65C194.35 33.93 194.49 34.07 194.77 34.07L221.81 34.07C222.51 34.07 222.86 34.42 222.86 35.12L222.86 39.52C222.86 40.22 222.51 40.57 221.81 40.57L194.77 40.57C194.49 40.57 194.35 40.71 194.35 40.99L194.35 67.3C194.35 67.58 194.49 67.72 194.77 67.72L233.35 67.72C234.04 67.72 234.39 68.07 234.39 68.77L234.39 70.22L186.91 70.22L186.91 1.89C186.91 1.19 187.26 .84 187.95 .84L233.35 .84ZM257.62 .84C258.31 .84 258.66 1.19 258.66 1.89L258.66 67.3C258.66 67.58 258.8 67.72 259.08 67.72L296.09 67.72C296.79 67.72 297.14 68.07 297.14 68.77L297.14 70.22L251.22 70.22L251.22 1.89C251.22 1.19 251.57 .84 252.27 .84L257.62 .84ZM318.04 .84C318.74 .84 319.09 1.19 319.09 1.89L319.09 70.22L311.65 70.22L311.65 1.89C311.65 1.19 312 .84 312.69 .84L318.04 .84ZM345.91 .84C346.4 .84 346.82 1.08 347.17 1.57L382.91 59.75C382.98 59.96 383.09 60.07 383.23 60.07C383.37 60 383.44 59.86 383.44 59.65L383.33 1.89C383.33 1.19 383.68 .84 384.38 .84L389.73 .84C390.43 .84 390.78 1.19 390.78 1.89L390.78 70.22L381.22 70.22L347.48 15.3C347.41 15.1 347.31 15.02 347.17 15.09C347.03 15.09 346.96 15.2 346.96 15.41L347.06 70.22L339.62 70.22L339.62 1.89C339.62 1.19 339.97 .84 340.67 .84L345.91 .84ZM456.31 .84C457.01 .84 457.36 1.19 457.36 1.89L457.36 6.29C457.36 6.99 457.01 7.34 456.31 7.34L417.73 7.34C417.45 7.34 417.31 7.48 417.31 7.76L417.31 33.65C417.31 33.93 417.45 34.07 417.73 34.07L444.78 34.07C445.48 34.07 445.83 34.42 445.83 35.12L445.83 39.52C445.83 40.22 445.48 40.57 444.78 40.57L417.73 40.57C417.45 40.57 417.31 40.71 417.31 40.99L417.31 67.3C417.31 67.58 417.45 67.72 417.73 67.72L456.31 67.72C457.01 67.72 457.36 68.07 457.36 68.77L457.36 70.22L409.87 70.22L409.87 1.89C409.87 1.19 410.22 .84 410.92 .84L456.31 .84Z';
  const mark = (s = 48) => `<svg class="mark" width="${s}" height="${s}" viewBox="0 0 120 120" role="img" aria-label="BASELINE mark"><path d="M69.8 88.78A40 40 0 1 0 50.2 88.78M0 90H50.2M69.8 90H120" fill="none" stroke="currentColor" stroke-width="6.25"/>
    <path d="M47.5 90A12.5 12.5 0 1 1 72.5 90A12.5 12.5 0 1 1 47.5 90ZM52.5 86H67.5L60 98Z" fill="currentColor" fill-rule="evenodd"/></svg>`;
  const lockup = (w = 268, bleed) => `<svg class="lockup" width="${w}" viewBox="0 11.5 597 83"${bleed ? ' overflow="visible"' : ''} role="img" aria-label="BASELINE">
    <path d="M60 80.77A33.5 33.5 0 1 0 42 80.77M${bleed ? -3000 : 0} 82H42M60 82H${bleed ? 3600 : 597}" fill="none" stroke="currentColor" stroke-width="6"/><path d="M39.54 82A11.46 11.46 0 1 1 62.46 82A11.46 11.46 0 1 1 39.54 82ZM45 79H57L51 89Z" fill="currentColor" fill-rule="evenodd"/>
    <path transform="translate(133.43 11.78)" d="${LETTERS}" fill="currentColor" fill-rule="evenodd"/></svg>`;

  /* VOICE: sound travelling out along the baseline from the point. talk 0..1; at 0 the line is flat and waiting. */
  function voice({ w = 390, h = 160, y = h / 2, talk = 1, amp = 34, t = 0, n = 5, color = 'var(--line-signal)', point = true, r = 5, wait = 0, cx = w / 2, spread = 0.3 }) {
    let o = '';
    for (let i = n - 1; i >= 0; i--) {
      let d = ''; const k = amp * talk * (1 - i * 0.2);
      for (let x = 0; x <= w; x += 3) {
        const u = (x - cx) / (w * spread), a = Math.abs(x - cx), env = Math.exp(-u * u * 1.4) * Math.min(1, a / 26), beat = 0.45 + 0.55 * Math.abs(Math.sin(a * 0.034 + 0.6 + t));
        d += (x ? 'L' : 'M') + x + ' ' + n1(y + (i % 2 ? -1 : 1) * k * env * beat * (0.68 * Math.sin(a * 0.2 - t - i * 0.5) + 0.32 * Math.sin(a * 0.37 + i * 0.8)));
      }
      if (i === 0 || talk > 0) o += `<path d="${d}" fill="none" stroke="${color}" stroke-width="${i ? 1 : 2.5}" stroke-opacity="${(i ? 0.62 - i * 0.11 : 1).toFixed(2)}" stroke-linejoin="round"/>`;
    }
    if (wait) o += `<path d="M${n1(cx - cx * wait)} ${y}H${n1(cx + (w - cx) * wait)}" stroke="var(--text-voice)" stroke-width="4"/>`;
    if (point) o += `<circle cx="${cx}" cy="${y}" r="${r}" fill="${wait ? 'var(--text-voice)' : color}"/>` + (r > 8 ? `<path d="M${n1(cx - r * 0.52)} ${n1(y - r * 0.28)}h${n1(r * 1.04)}L${cx} ${n1(y + r * 0.6)}Z" fill="var(--bg-base)"/>` : '');
    return svg(w, h, o, 'voicefield');
  }

  window.Fields = { horizon, horizonBody, depth, node, glyph, sessionRing, settle, settleBody, mark, lockup, svg, opening, openingBody, cover, book, voice };
})();
