// Shared behaviour for every page: reveals, pause control, mobile menu,
// live thumbnails, and the custom cursor (dot + smear trail + label pill).

const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) =>
  Array.from(r.querySelectorAll<T>(s));
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ───────────── Pause animations ───────────── */
export const motionPaused = () => document.documentElement.hasAttribute('data-motion-paused');
function setPaused(p: boolean) {
  const d = document.documentElement;
  if (p) d.setAttribute('data-motion-paused', '');
  else d.removeAttribute('data-motion-paused');
  try { sessionStorage.setItem('motion-paused', p ? '1' : '0'); } catch {}
  window.dispatchEvent(new CustomEvent('motion-change', { detail: p }));
  syncMotionButtons();
}
function syncMotionButtons() {
  const p = motionPaused();
  $$('[data-motion-toggle]').forEach((b) => {
    b.setAttribute('aria-pressed', String(p));
    const l = b.querySelector('[data-motion-label]');
    if (l) l.textContent = reduced() ? 'animations paused' : p ? 'play animations' : 'pause animations';
    if (reduced()) b.setAttribute('disabled', '');
  });
}
$$('[data-motion-toggle]').forEach((b) => b.addEventListener('click', () => setPaused(!motionPaused())));
syncMotionButtons();

/* ───────────── Reveal on scroll ───────────── */
{
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      (e.target as HTMLElement).dataset.revealed = 'true';
      io.unobserve(e.target);
    }),
    { threshold: 0.1 },
  );
  $$('.reveal').forEach((el) => io.observe(el));
}

/* ───────────── Live thumbnails: only animate while visible ───────────── */
{
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => ((e.target as HTMLElement).dataset.inview = String(e.isIntersecting))),
    { rootMargin: '200px 0px' },
  );
  $$('[data-stage], .marquee').forEach((el) => {
    el.dataset.inview = 'false';
    io.observe(el);
  });
  // Looping thumbnails (Stage.astro): step through the data-loop timings,
  // hold the rest step when motion is reduced, hurry along while hovered.
  $$('[data-loop]').forEach((stage) => {
    if (reduced()) return;
    const durs = stage.dataset.loop!.split(',').map(Number);
    const host = stage.closest<HTMLElement>('a, figure') ?? stage;
    let step = 0;
    let hover = false;
    let timer = 0;
    const set = (i: number) => {
      step = i;
      stage.dataset.step = String(i);
      stage.classList.remove('tick');
      void stage.offsetWidth;
      stage.classList.add('tick');
    };
    const idle = () => motionPaused() || document.hidden || stage.dataset.inview !== 'true';
    const schedule = () => {
      clearTimeout(timer);
      timer = window.setTimeout(next, durs[step] * (hover ? 0.5 : 1));
    };
    const next = () => {
      if (idle()) {
        timer = window.setTimeout(next, 500);
        return;
      }
      set((step + 1) % durs.length);
      schedule();
    };
    host.addEventListener('pointerenter', () => {
      hover = true;
      if (!idle()) next();
    });
    host.addEventListener('pointerleave', () => (hover = false));
    set(0);
    schedule();
  });
}

/* ───────────── Mobile menu ───────────── */
{
  const burger = document.querySelector<HTMLButtonElement>('[data-burger]');
  const nav = document.querySelector<HTMLElement>('[data-nav]');
  if (burger && nav) {
    const set = (open: boolean) => {
      burger.setAttribute('aria-expanded', String(open));
      nav.toggleAttribute('data-open', open);
    };
    burger.addEventListener('click', () => set(burger.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('pointerdown', (e) => {
      if (!nav.contains(e.target as Node) && !burger.contains(e.target as Node)) set(false);
    });
    document.addEventListener('keydown', (e) => e.key === 'Escape' && set(false));
    matchMedia('(width >= 1024px)').addEventListener('change', () => set(false));
  }
  // Touch: first tap previews the hover mark, then navigates.
  $$('.nav-link').forEach((a) => {
    a.addEventListener('click', (e) => {
      if (matchMedia('(hover: hover) and (pointer: fine)').matches || a.hasAttribute('data-preview')) return;
      e.preventDefault();
      a.setAttribute('data-preview', '');
      setTimeout(() => (a.target === '_blank' ? window.open(a.getAttribute('href')!, '_blank') : (location.href = a.getAttribute('href')!)), 240);
    });
  });
}

/* ───────────── Custom cursor ───────────── */
function initCursor() {
  if (!matchMedia('(any-hover: hover) and (any-pointer: fine)').matches) return;
  const root = document.createElement('div');
  root.className = 'site-cursor';
  root.setAttribute('aria-hidden', 'true');
  root.dataset.hidden = '';
  root.innerHTML = '<canvas class="site-cursor__trail" width="432" height="432"></canvas><span class="site-cursor__dot"></span><span class="site-cursor__label"></span>';
  document.body.appendChild(root);
  document.documentElement.classList.add('has-site-cursor');

  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const dot = root.querySelector<HTMLElement>('.site-cursor__dot')!;
  const label = root.querySelector<HTMLElement>('.site-cursor__label')!;
  const DPR = 2;
  const SIZE = 216;
  const MAX_LEN = 96;
  const pts: { x: number; y: number; t: number }[] = [];
  let x = -100, y = -100, lastMove = 0, raf = 0;
  const smear = !reduced();

  const place = () => {
    dot.style.transform = `translate(${x}px, ${y}px)`;
    canvas.style.transform = `translate(${x - SIZE / 2}px, ${y - SIZE / 2}px)`;
    if (root.dataset.label) {
      const w = label.offsetWidth;
      const lx = Math.max(8, Math.min(innerWidth - w - 8, x + 7 - w));
      const ly = Math.max(8, y - 25 - 6);
      label.style.transform = `translate(${lx}px, ${ly}px)`;
    }
  };

  const draw = () => {
    raf = 0;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!smear || pts.length < 2) return;
    const now = performance.now();
    const allowed = MAX_LEN * Math.exp(-(now - lastMove) / 80);
    // Walk back from the head until we've used up the allowed length.
    const path: { x: number; y: number }[] = [{ x, y }];
    let used = 0;
    for (let i = pts.length - 1; i > 0 && used < allowed; i--) {
      const a = pts[i], b = pts[i - 1];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (used + d > allowed) {
        const k = (allowed - used) / d;
        path.push({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
        used = allowed;
        break;
      }
      used += d;
      path.push(b);
    }
    canvas.style.opacity = String(Math.min(used / 12, 1) * 0.55);
    if (path.length < 2) return;
    ctx.save();
    ctx.scale(DPR, DPR);
    ctx.translate(SIZE / 2 - x, SIZE / 2 - y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < path.length - 1; i++) {
      const o = 1 - i / (path.length - 1);
      ctx.strokeStyle = `rgba(255, 81, 81, ${o})`;
      ctx.lineWidth = 9.6 * Math.sqrt(o);
      ctx.beginPath();
      const p0 = path[i], p1 = path[i + 1];
      const mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2;
      ctx.moveTo(p0.x, p0.y);
      ctx.quadraticCurveTo(p0.x, p0.y, mx, my);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
    ctx.restore();
    if (used > 0.5) raf = requestAnimationFrame(draw);
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') {
      root.dataset.hidden = '';
      return;
    }
    delete root.dataset.hidden;
    const events = (e.getCoalescedEvents?.() ?? [e]) as PointerEvent[];
    for (const ev of events) {
      const last = pts[pts.length - 1];
      if (!last || Math.hypot(ev.clientX - last.x, ev.clientY - last.y) >= 4) {
        pts.push({ x: ev.clientX, y: ev.clientY, t: performance.now() });
        if (pts.length > 64) pts.shift();
      }
    }
    x = e.clientX;
    y = e.clientY;
    lastMove = performance.now();
    // Label from the nearest [data-cursor-label]
    const host = (e.target as Element)?.closest?.('[data-cursor-label]') as HTMLElement | null;
    const text = host?.dataset.cursorLabel || '';
    if (text) {
      if (label.textContent !== text) label.textContent = text;
      root.dataset.label = text;
    } else delete root.dataset.label;
    place();
    if (!raf) raf = requestAnimationFrame(draw);
  };

  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('pointerdown', (e) => e.pointerType !== 'mouse' && (root.dataset.hidden = ''));
  addEventListener('keydown', (e) => e.key === 'Tab' && (root.dataset.hidden = ''));
  addEventListener('blur', () => (root.dataset.hidden = ''));
  document.addEventListener('mouseleave', () => (root.dataset.hidden = ''));
}
initCursor();
