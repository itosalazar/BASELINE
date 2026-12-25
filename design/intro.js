/* The opening: light arrives on the figure, the circle and line draw around them, then the world closes into that circle. */
(function () {
  const F = window.Fields, { S } = window.Screens, still = matchMedia('(prefers-reduced-motion: reduce)');
  const ARRIVE = 1.5, HOLD = 3.6, CLOSE = 1.1, WORDS = 0.6; /* seconds; CLOSE starts at HOLD */
  const clamp = (x) => Math.max(0, Math.min(1, x)), out = (x) => 1 - Math.pow(1 - x, 4), draws = (x) => { const p = clamp(x); return p < 0.5 ? 4 * p ** 3 : 1 - Math.pow(-2 * p + 2, 3) / 2; }, inOut = (x) => (x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2);
  window.mountIntro = function (root, replay) {
    let clock = 0, last = 0, seen = false, svg, lock, hint, words;
    root.innerHTML = S.welcome();
    const ph = root.querySelector('.phone'), t = document.createElement('div'); t.innerHTML = S.intro();
    lock = t.querySelector('.lock'); hint = t.querySelector('.hint'); ph.append(lock, hint); ph.classList.add('intro-live');
    svg = root.querySelector('.opening'); words = [...root.querySelectorAll('.view > h1, .view > p, .view > .btn')];
    const status = root.querySelector('.status');
    function draw() {
      const k = inOut(clamp((clock - HOLD) / CLOSE)), light = out(clamp(clock / ARRIVE)), w = clamp((clock - HOLD - CLOSE + 0.2) / WORDS);
      svg.innerHTML = F.openingBody({ id: 'live', k, light, ring: draws((clock - 1) / 1.5), t: clock + 4 });
      const a = clamp((clock - 1.1) / 0.6) * (1 - clamp((clock - HOLD + 0.35) / 0.35)); lock.style.opacity = hint.style.opacity = a;
      status.style.color = k < 0.5 ? 'var(--ink-950)' : '';
      words.forEach((e, i) => { const p = out(clamp(w * 1.6 - i * 0.25)); e.style.opacity = p; e.style.transform = `translateY(${(1 - p) * 14}px)`; e.style.visibility = p ? 'visible' : 'hidden'; });
    }
    function tick(now) { if (!seen) return; clock += Math.min(0.05, (now - (last || now)) / 1000); last = now; draw(); requestAnimationFrame(tick); }
    const settle = () => { clock = HOLD + CLOSE + WORDS + 0.4; draw(); };
    root.addEventListener('click', () => { if (still.matches) return; if (clock < HOLD) clock = HOLD; });
    replay.onclick = () => { if (!still.matches) { clock = 0; draw(); } };
    if (still.matches) return settle(); /* reduced motion goes straight to the still welcome screen */
    draw();
    new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v && !seen) { seen = true; last = 0; requestAnimationFrame(tick); } else if (!v) seen = false; }, { threshold: 0.35 }).observe(root);
  };
})();
