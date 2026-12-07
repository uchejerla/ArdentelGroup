{
  const page = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';
  document.querySelectorAll('[data-page]').forEach(el => {
    if (el.dataset.page.split(' ').includes(page)) {
      if (el.tagName === 'A') el.setAttribute('aria-current', 'page'); else el.classList.add('cur');
    }
  });
  const yr = document.getElementById('year');
  if (yr) yr.textContent = String(new Date().getFullYear());

  // dropdowns: click to toggle everywhere, hover-intent on a fine pointer
  const dds = [...document.querySelectorAll('.dd')];
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const wideNav = matchMedia('(min-width: 901px)');
  const setOpen = (dd, on) => { dd.classList.toggle('open', on); dd.querySelector('.dd-btn').setAttribute('aria-expanded', String(on)); };
  const closeAll = except => dds.forEach(d => d !== except && setOpen(d, false));
  dds.forEach(dd => {
    const btn = dd.querySelector('.dd-btn');
    let timer = 0;
    btn.addEventListener('click', e => { e.stopPropagation(); const on = !dd.classList.contains('open'); closeAll(dd); setOpen(dd, on); });
    dd.addEventListener('mouseenter', () => { if (!fine.matches || !wideNav.matches) return; clearTimeout(timer); closeAll(dd); setOpen(dd, true); });
    dd.addEventListener('mouseleave', () => { if (!fine.matches || !wideNav.matches) return; timer = setTimeout(() => setOpen(dd, false), 140); });
  });
  document.addEventListener('click', e => { if (!e.target.closest('.dd')) closeAll(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = dds.find(d => d.classList.contains('open'));
    if (open) { setOpen(open, false); open.querySelector('.dd-btn').focus(); }
    top && top.classList.contains('menu') && toggleMenu(false);
  });

  // mobile menu
  const top = document.querySelector('.top');
  const burger = document.querySelector('.burger');
  const toggleMenu = on => { top.classList.toggle('menu', on); burger.setAttribute('aria-expanded', String(on)); document.body.style.overflow = on ? 'hidden' : ''; };
  if (burger) burger.addEventListener('click', () => toggleMenu(!top.classList.contains('menu')));
  wideNav.addEventListener?.('change', () => toggleMenu(false));

  // hero field: scattered points settle into a governed grid
  const field = document.querySelector('.field');
  if (field) {
    const cv = field.querySelector('canvas');
    const ctx = cv.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, pts = [], grid = null, raf = 0, t0 = performance.now();
    let seed = 7;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    const build = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = field.clientWidth; H = field.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed = 7;
      const narrow = W < 700;
      // scatter cloud and target grid regions
      const cloud = narrow ? { x: W * .04, y: H * .08, w: W * .5, h: H * .78 } : { x: W * .5, y: H * .14, w: W * .24, h: H * .72 };
      const cell = narrow ? 18 : 22;
      const gx0 = narrow ? W * .6 : W * .78, gw = narrow ? W * .34 : W * .18;
      const cols = Math.max(3, Math.floor(gw / cell)), rows = Math.max(4, Math.floor(H * .72 / cell));
      const gy0 = (H - rows * cell) / 2;
      grid = { x: gx0, y: gy0, cols, rows, cell };
      const n = cols * rows;
      pts = Array.from({ length: n }, (_, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        return {
          sx: cloud.x + rnd() * cloud.w, sy: cloud.y + rnd() * cloud.h,
          wob: rnd() * 6.28, sp: .4 + rnd() * .8,
          tx: gx0 + c * cell + cell / 2, ty: gy0 + r * cell + cell / 2,
          off: (c / cols) * .35 + rnd() * .25, bad: rnd() < .18
        };
      });
    };
    const mint = [62, 230, 160], coral = [255, 107, 74], fog = [120, 160, 145];
    const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
    const draw = now => {
      const T = ((now - t0) / 1000);
      ctx.clearRect(0, 0, W, H);
      const g = grid;
      ctx.strokeStyle = 'rgba(62,230,160,.10)'; ctx.lineWidth = 1;
      for (let c = 0; c <= g.cols; c++) { ctx.beginPath(); ctx.moveTo(g.x + c * g.cell + .5, g.y); ctx.lineTo(g.x + c * g.cell + .5, g.y + g.rows * g.cell); ctx.stroke(); }
      for (let r = 0; r <= g.rows; r++) { ctx.beginPath(); ctx.moveTo(g.x, g.y + r * g.cell + .5); ctx.lineTo(g.x + g.cols * g.cell, g.y + r * g.cell + .5); ctx.stroke(); }
      const cycle = 9;
      for (const p of pts) {
        let k = still ? (p.off < .3 ? 1 : 0) : ((T / cycle + 1 - p.off) % 1);
        // 0-.25 drift, .25-.55 travel, .55-.92 settled, .92-1 fade out
        let m = still ? k : k < .25 ? 0 : k < .55 ? ease((k - .25) / .3) : 1;
        let a = still ? 1 : k > .92 ? 1 - (k - .92) / .08 : k < .06 ? k / .06 : 1;
        const wx = Math.cos(T * p.sp + p.wob) * 7 * (1 - m), wy = Math.sin(T * p.sp * 1.3 + p.wob) * 7 * (1 - m);
        const x = p.sx + (p.tx - p.sx) * m + wx, y = p.sy + (p.ty - p.sy) * m + wy;
        const base = p.bad ? coral : fog;
        const col = mix(base, mint, m);
        const r = 2 + m * 2.2;
        if (m > .98) { ctx.fillStyle = `rgba(62,230,160,${.16 * a})`; ctx.fillRect(x - g.cell / 2 + 2, y - g.cell / 2 + 2, g.cell - 4, g.cell - 4); }
        ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${a * (.55 + m * .45)})`;
        ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
      }
      ctx.font = '600 13px Inter, system-ui, sans-serif'; ctx.fillStyle = 'rgba(167,196,184,.9)';
      const narrow = W < 700;
      ctx.fillText('Raw data', narrow ? W * .04 : W * .5, narrow ? H * .06 : H * .11);
      ctx.fillText('Governed', g.x, g.y - 12);
      if (!still) raf = requestAnimationFrame(draw);
    };
    const start = () => { cancelAnimationFrame(raf); build(); raf = requestAnimationFrame(draw); };
    const ro = new ResizeObserver(start); ro.observe(field);
    document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else if (!still) raf = requestAnimationFrame(draw); });
  }
}
