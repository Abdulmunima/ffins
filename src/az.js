/* every perfume, A to Z. The name in the middle grows and its bottle appears.
   Only the names near the middle are on the page, so thousands of perfumes scroll smoothly. */
const ROW = 72;
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, p) => a + (b - a) * p;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^[^a-z0-9]+/i, '');
export const letterOf = f => { const c = plain(f.n)[0]; return c && /[a-z]/i.test(c) ? c.toUpperCase() : '#' };
export const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'];
const order = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
let made = [], from = -1;
/* names in order, the ones that start with a number last */
export function sorted(F) { if (from !== F.length) { from = F.length; made = F.map(f => [letterOf(f) === '#' ? 1 : 0, plain(f.n), f]).sort((a, b) => a[0] - b[0] || order.compare(a[1], b[1]) || order.compare(a[2].h, b[2].h)).map(x => x[2]) } return made }

/* at: the perfume to start on. o.src gives a bottle's picture, o.row makes the link, o.at hears where we are */
export function mountAz(sc, xs, at, o) {
  const box = sc.querySelector('.azn'), strip = sc.querySelector('.azl'), nodes = new Map(), n = xs.length, firsts = {}, tabs = [...strip.children];
  xs.forEach((f, i) => { const l = letterOf(f); if (firsts[l] === undefined) firsts[l] = i });
  tabs.forEach(b => b.disabled = firsts[b.dataset.l] === undefined);
  let W, H, BASE, BIG, SMALL, PIC, TOP, raf = 0, idle = 0, held = false, prev = -1, aim = null, cur = -1;
  const max = n - 1, pos = () => cl(sc.scrollTop / ROW, 0, max);
  function size() {
    W = box.clientWidth; H = box.clientHeight; BIG = W > 700 ? 68 : 50; BASE = W > 700 ? 64 : 52; SMALL = .68;
    const room = H - 64 - 56; PIC = Math.round(cl(room * .5, 150, 380)); TOP = Math.round(64 + Math.max(BASE * .8, (room - PIC - BIG - 40) / 2));
    box.style.setProperty('--big', BIG + 'px'); box.style.setProperty('--pic', PIC + 'px'); nodes.forEach(e => e.w = 0); lay();
  }
  function make(i) {
    const a = document.createElement('a'), t = document.createElement('span'), f = xs[i]; o.row(a, f); a.className = 'azr'; t.className = 'azt'; t.textContent = f.n;
    const h = document.createElement('span'); h.className = 'azh'; h.textContent = o.house(f); a.append(t, h); box.append(a); const e = { a, t, h, f, w: 0 }; nodes.set(i, e); return e;
  }
  function photo(e) { if (!e.f.img || e.b) return; const b = new Image(); b.className = 'azb' + (e.f.img === 1 ? ' white' : ''); b.alt = ''; b.decoding = 'async'; b.onload = () => { b.classList.add('in'); b.onload = null; const l = new Image(); l.onload = () => { b.src = l.src }; l.src = o.src(e.f) }; b.onerror = () => b.remove(); b.src = o.src(e.f, 1);   // the small picture first, then the sharp one
    e.b = b; e.a.append(b) }
  function lay() {
    raf = 0; if (!sc.isConnected || !n) return;
    const s = pos(), k = Math.min(Math.floor(s), Math.max(0, max - 1)), quick = prev >= 0 && Math.abs(s - prev) > .9, near = i => cl(1 - Math.abs(i - s), 0, 1), extra = i => xs[i].img ? PIC + 34 : 40, tall = i => BASE + near(i) * extra(i);
    prev = s; const show = new Map(); let y = TOP - (s - k) * tall(k);
    for (let i = k - 1, u = y - BASE; i >= 0 && u > -BASE; i--, u -= BASE) show.set(i, u);
    for (let i = k; i < n && y < H; y += tall(i), i++) show.set(i, y);
    nodes.forEach((e, i) => { if (!show.has(i)) { e.a.remove(); nodes.delete(i) } });
    show.forEach((y, i) => { const e = nodes.get(i) || make(i), v = near(i); if (!e.w) e.w = e.t.offsetWidth || 1;
      const z = Math.min(mix(SMALL, 1, v), (W - 32) / e.w), c = Math.round(mix(112, 22, v)); e.a.style.transform = `translateY(${y}px)`; e.t.style.transform = `translateX(-50%) scale(${z})`; e.a.style.color = `rgb(${c},${c},${c})`; e.a.style.height = tall(i) + 'px';
      const drop = BIG * 1.1 * z; e.h.style.transform = `translateY(${drop}px)`; e.h.style.opacity = cl(v * 2.500 - 1.500, 0, 1);
      if (!quick && Math.abs(i - s) < 2.2) photo(e); if (e.b) { e.b.style.transform = `translate(-50%,${drop + 26}px) scale(${v})`; e.b.style.opacity = cl(v * 2 - .7, 0, 1); e.b.style.viewTransitionName = i === Math.round(s) ? 'bottle' : 'none' } });
    const now = Math.round(s); if (now !== cur) { cur = now; o.at(now ? xs[now].id : null); const l = letterOf(xs[now]); tabs.forEach(b => b.dataset.l === l ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')) }
    if (quick) ask();
  }
  const ask = () => { raf = raf || requestAnimationFrame(lay) };
  const to = (i, now) => sc.scrollTo({ top: cl(i, 0, max) * ROW, behavior: now || calm() ? 'auto' : 'smooth' });
  /* let go and the nearest name comes to the middle */
  const settle = () => { clearTimeout(idle); idle = setTimeout(() => { aim = null; if (!held && sc.isConnected) { const t = Math.round(pos()); if (Math.abs(t * ROW - sc.scrollTop) > 1) to(t) } }, 140) };
  sc.addEventListener('scroll', () => { ask(); settle() }, { passive: true });
  sc.addEventListener('touchstart', () => { held = true }, { passive: true });
  for (const k of ['touchend', 'touchcancel']) sc.addEventListener(k, e => { held = e.touches.length > 0; settle() }, { passive: true });
  sc.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowUp: -1, PageDown: 8, PageUp: -8 }[e.key], end = { Home: 0, End: max }[e.key]; if (d === undefined && end === undefined) { if (e.key === 'Enter' && e.target === sc) nodes.get(cur)?.a.click(); return } e.preventDefault(); aim = end ?? cl((aim ?? cur) + d, 0, max); to(aim, end !== undefined) });
  /* tap a letter, or slide along them */
  let sliding = false; const jump = b => { if (b && !b.disabled) { aim = null; to(firsts[b.dataset.l], true) } };
  const under = x => { const r = strip.getBoundingClientRect(); return tabs[cl(Math.floor((x - r.left) / r.width * tabs.length), 0, tabs.length - 1)] };
  strip.addEventListener('pointerdown', e => { sliding = true; strip.setPointerCapture(e.pointerId); jump(under(e.clientX)) });
  strip.addEventListener('pointermove', e => { if (sliding) jump(under(e.clientX)) });
  for (const k of ['pointerup', 'pointercancel']) strip.addEventListener(k, () => { sliding = false });
  strip.addEventListener('click', e => { if (!e.detail) jump(e.target.closest('button')) });   // from the keyboard
  const ro = new ResizeObserver(() => sc.isConnected ? size() : ro.disconnect()); ro.observe(box);
  const i = at ? xs.findIndex(f => f.id === at) : 0; sc.scrollTop = Math.max(0, i) * ROW; size();
  document.fonts.ready.then(() => { nodes.forEach(e => e.w = 0); lay() });
}
export const azHeight = n => `calc(100% + ${Math.max(0, n - 1) * ROW}px)`;
