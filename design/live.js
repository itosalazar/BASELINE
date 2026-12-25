/* Live Rapid Response study: swipe, buttons or arrow keys, monotonic timing. */
(function () {
  const F = window.Fields, { rapid, complete, size } = window.Screens;
  const Q = ['I recognise my own value.', 'I focus more on my failures than my progress.', 'I noticed something beautiful around me.', 'I believe I belong in the spaces I work in.', 'I compare myself to others unfairly.', 'I can ask for help when I need it.', 'I made time for something I enjoy.', 'I treat temporary problems as permanent situations.', 'I can start again without punishing myself for yesterday.', 'I am living some experiences I once hoped for.'];
  const ARM = 88, still = matchMedia('(prefers-reduced-motion: reduce)');
  window.mountLive = function (root) {
    let i, log, dx, dy, armed, open, shownAt, valid, flat, paused, drag, raf, el;
    const tween = (ms, fn) => new Promise((ok) => {
      if (still.matches) { fn(1); return ok(); }
      const t0 = performance.now(); (function step() { const p = Math.min(1, (performance.now() - t0) / ms); fn(p); p < 1 ? requestAnimationFrame(step) : ok(); })();
    });
    const draw = () => {
      const lines = still.matches ? { dx: 0, flat: 0 } : { dx, flat };
      el.svg.innerHTML = F.horizonBody({ ...lines, elapsed: open ? performance.now() - shownAt : 0 });
      el.p.style.transform = `translate(${dx * 0.2}px,${dy * 0.2}px)`;
    };
    const loop = () => { if (!open || !root.isConnected) return; draw(); raf = requestAnimationFrame(loop); };
    const arm = (a) => { if (a === armed) return; armed = a; el.keys.forEach((k) => k.classList.toggle('armed', k.dataset.a === a)); if (a && navigator.vibrate) navigator.vibrate(8); };
    function start() { i = 0; log = []; mount(); present(); }
    function mount() {
      root.innerHTML = rapid({ q: Q[0], n: 1, total: Q.length, flat: 1, hide: true });
      el = { svg: root.querySelector('.horizon'), p: root.querySelector('.band p'), band: root.querySelector('.band'), count: root.querySelector('.count'), keys: [...root.querySelectorAll('.key')], pause: root.querySelector('.ib') };
      el.keys.forEach((k) => (k.onclick = () => answer(k.dataset.a)));
      root.querySelector('[data-skip]').onclick = () => answer('skip');
      el.pause.onclick = () => (paused ? resume() : pause());
      const ph = root.querySelector('.phone'); ph.style.touchAction = 'none';
      ph.onpointerdown = (e) => { if (!open || e.target.closest('button')) return; drag = [e.clientX, e.clientY]; ph.setPointerCapture(e.pointerId); };
      ph.onpointermove = (e) => { if (!drag) return; dx = e.clientX - drag[0]; dy = Math.max(0, e.clientY - drag[1]); if (Math.abs(dx) > dy) dy = 0; else dx = 0; arm(dx > ARM ? 'yes' : dx < -ARM ? 'no' : dy > ARM ? 'unsure' : ''); };
      ph.onpointerup = ph.onpointercancel = (e) => { if (!drag) return; drag = null; if (armed && e.type === 'pointerup') answer(armed); else { const x = dx, y = dy; arm(''); tween(200, (p) => { const k = Math.pow(1 - p, 3); dx = x * k; dy = y * k; }); } };
    }
    async function present(timed = true) {
      dx = dy = 0; armed = ''; open = false; paused = false; valid = timed; setPause(false); arm(''); el.keys.forEach((k) => k.classList.remove('armed'));
      el.p.textContent = Q[i]; el.p.className = size(Q[i]); el.count.textContent = `${i + 1} of ${Q.length}`; el.count.setAttribute('aria-live', 'polite');
      await tween(240, (p) => { flat = Math.pow(1 - p, 3); el.p.style.opacity = p; draw(); });
      flat = 0; el.p.style.opacity = 1; shownAt = performance.now(); open = true; loop(); /* the clock starts only now */
    }
    async function answer(a) {
      if (!open) return; const ms = performance.now() - shownAt; open = false; cancelAnimationFrame(raf); arm(a === 'skip' ? '' : a);
      log.push({ a, ms: a === 'skip' || !valid ? 0 : ms, timed: valid });
      await tween(140, (p) => { flat = p * p; el.p.style.opacity = 1 - p; draw(); });
      if (++i < Q.length) present(); else { root.innerHTML = complete(log); root.querySelector('[data-restart] span').textContent = 'Run it again'; root.querySelector('[data-restart]').onclick = start; }
    }
    /* an interrupted statement can still be answered, but its time is never recorded */
    function setPause(on) { el.pause.setAttribute('aria-label', on ? 'Resume' : 'Pause'); el.pause.innerHTML = window.Screens.ico[on ? 'play' : 'pause']; }
    function pause() { if (!open) return; setPause(true); open = false; valid = false; paused = true; drag = null; dx = dy = 0; flat = 1; arm(''); draw(); el.p.textContent = 'Paused'; el.p.className = 't-statement'; }
    function resume() { present(false); }
    document.addEventListener('visibilitychange', () => document.hidden && pause());
    root.tabIndex = 0; root.setAttribute('role', 'group'); root.setAttribute('aria-label', 'Live Rapid Response study');
    root.addEventListener('keydown', (e) => { const a = { ArrowLeft: 'no', ArrowRight: 'yes', ArrowDown: 'unsure' }[e.key]; if (a) { e.preventDefault(); answer(a); } });
    start();
  };
})();
