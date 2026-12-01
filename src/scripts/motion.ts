// Every interaction and animation on the site lives here.
// Runs on first load and again after each view-transition navigation.
import { animate, inView, scroll, stagger } from 'motion';
import Lenis from 'lenis';
import { annotate } from 'rough-notation';

type Cleanup = () => void;
let cleanups: Cleanup[] = [];
let lenis: Lenis | null = null;
const on = (fn: Cleanup) => cleanups.push(fn);

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector<T>(sel as any) as T | null;
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel as any)) as T[];

const motionOn = () => document.documentElement.dataset.motion !== 'off';
const isDesktop = () => window.matchMedia('(min-width: 761px)').matches;
const spring = { type: 'spring', stiffness: 260, damping: 24 } as const;
const springSoft = { type: 'spring', stiffness: 140, damping: 18 } as const;

/* ───────────────────────── Motion preference ───────────────────────── */
function applyMotion(state: 'on' | 'off') {
  const d = document.documentElement;
  d.dataset.motion = state;
  try {
    localStorage.setItem('motion', state);
  } catch {}
  $$('[data-motion-label]').forEach((l) => (l.textContent = state === 'on' ? 'Pause motion' : 'Play motion'));
  $$('[data-motion-toggle]').forEach((b) => b.setAttribute('aria-pressed', String(state === 'on')));
  if (state === 'on') startLenis();
  else stopLenis();
}

function startLenis() {
  if (lenis || !motionOn()) return;
  lenis = new Lenis({ autoRaf: true, lerp: 0.11, anchors: { offset: -72 } });
}
function stopLenis() {
  lenis?.destroy();
  lenis = null;
}

/* ───────────────────────── Generic: reveals, in-view state ───────────────────────── */
function initReveals() {
  const els = $$('[data-reveal]');
  if (!motionOn()) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  on(inView(els, (el) => void el.classList.add('is-in'), { margin: '0px 0px -8% 0px' }));
}

function initInViewFlags() {
  const els = $$('[data-aurora], [data-stage], [data-play], .track');
  els.forEach((el) => (el.dataset.inview = 'false'));
  on(
    inView(
      els,
      (el) => {
        (el as HTMLElement).dataset.inview = 'true';
        return () => ((el as HTMLElement).dataset.inview = 'false');
      },
      { margin: '10% 0px' },
    ),
  );
}

/* Count-up numbers */
function initCounters() {
  const els = $$('[data-count]');
  on(
    inView(
      els,
      (el) => {
        const target = parseFloat(el.dataset.count || '0');
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        const fmt = (v: number) =>
          v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
        if (!motionOn()) {
          el.textContent = fmt(target);
          return;
        }
        animate(0, target, { duration: 1.6, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => (el.textContent = fmt(v)) });
      },
      { amount: 0.6 },
    ),
  );
}

/* Hand-drawn annotations (rough-notation) */
const markColors = ['#ffd6a3', '#e4f58c', '#bfe0ff', '#ffc2dc'];
function initNotations() {
  const notes = $$('[data-notate], .mark');
  notes.forEach((el, i) => {
    // Anchor the SVG to the element's own parent so scroll/transforms can't misplace it.
    const parent = el.parentElement;
    if (parent && getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
    const type = (el.dataset.notate as any) || 'highlight';
    const color =
      type === 'highlight' ? markColors[i % markColors.length] : type === 'circle' ? '#ee5a2b' : '#ee5a2b';
    const a = annotate(el, {
      type,
      color,
      multiline: true,
      padding: type === 'circle' ? [4, 8] : type === 'highlight' ? [1, 2] : 2,
      strokeWidth: type === 'highlight' ? 1 : 1.6,
      animationDuration: motionOn() ? (type === 'highlight' ? 900 : 700) : 0,
      iterations: type === 'highlight' ? 1 : 2,
    });
    let shown = false;
    on(
      inView(
        el,
        () => {
          if (shown) return;
          shown = true;
          setTimeout(() => a.show(), el.closest('.hero') ? 1500 : 150);
        },
        { amount: 1, margin: '0px 0px -12% 0px' },
      ),
    );
    on(() => a.remove());
  });
}

/* Reading progress bar in the nav */
function initProgress() {
  const bar = $('[data-progress]');
  if (!bar) return;
  on(scroll((p: number) => (bar.style.transform = `scaleX(${p})`)));
}

/* ───────────────────────── Hero ───────────────────────── */
function initHero() {
  const words = $$('.title .w');
  if (!words.length) return;

  if (motionOn()) {
    animate(
      words,
      { opacity: [0, 1], y: ['0.5em', '0em'], rotate: [2, 0], filter: ['blur(6px)', 'blur(0px)'] },
      { duration: 0.9, delay: stagger(0.055, { startDelay: 0.1 }), ease: [0.22, 1, 0.36, 1] },
    );
  } else {
    words.forEach((w) => Object.assign(w.style, { opacity: '1', transform: 'none', filter: 'none' }));
  }

  initSwap();
  initDeck();
}

function initSwap() {
  const swap = $('[data-swap]');
  if (!swap) return;
  const phrases = $$('.phrase', swap);
  const marker = $<SVGElement>('.marker', swap)!;
  let idx = 0;

  const widthOf = (p: HTMLElement) => {
    const fs = parseFloat(getComputedStyle(swap).fontSize);
    return p.getBoundingClientRect().width + fs * 0.28;
  };
  const setColor = (p: HTMLElement) => swap.style.setProperty('--hl', p.dataset.color || 'var(--mark-1)');

  const measure = () => {
    swap.classList.add('ready');
    swap.style.width = `${widthOf(phrases[idx])}px`;
  };
  measure();
  setColor(phrases[0]);
  const ro = new ResizeObserver(measure);
  ro.observe(document.body);
  on(() => ro.disconnect());

  // Draw the marker in on first appearance.
  if (motionOn()) {
    animate(marker, { scaleX: [0, 1] }, { duration: 0.8, delay: 0.75, ease: [0.65, 0, 0.35, 1] });
    animate(phrases[0], { opacity: [0, 1], y: ['0.3em', '0em'] }, { duration: 0.7, delay: 0.9, ease: [0.22, 1, 0.36, 1] });
  }

  const next = () => {
    if (!motionOn() || document.hidden) return;
    const cur = phrases[idx];
    idx = (idx + 1) % phrases.length;
    const nxt = phrases[idx];
    cur.classList.remove('on');
    cur.setAttribute('aria-hidden', 'true');
    nxt.classList.add('on');
    nxt.removeAttribute('aria-hidden');
    animate(cur, { opacity: 0, y: '-0.55em', filter: 'blur(4px)' }, { duration: 0.45, ease: [0.4, 0, 0.2, 1] });
    animate(nxt, { opacity: [0, 1], y: ['0.6em', '0em'], filter: ['blur(4px)', 'blur(0px)'] }, { duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] });
    animate(swap, { width: `${widthOf(nxt)}px` }, { ...springSoft, delay: 0.05 });
    setColor(nxt);
  };
  const t = window.setInterval(next, 2900);
  on(() => clearInterval(t));
}

/* Draggable deck of live cards */
function initDeck() {
  const play = $('[data-play]');
  const deck = $('[data-deck]');
  if (!play || !deck) return;
  const cards = $$('.vig', deck);

  if (!isDesktop()) {
    cards.forEach((c) => (c.style.opacity = '1'));
  } else {
    const rest = () => {
      const w = deck.clientWidth;
      const spread = Math.min(w * 0.3, 360);
      return cards.map((c, i) => ({
        x: (i - 1) * spread,
        y: [24, -26, 18][i] ?? 0,
        rotate: parseFloat(getComputedStyle(c).getPropertyValue('--rx')) || 0,
      }));
    };
    let pos = rest();
    let z = 10;

    // Entrance: dealt out from a stack.
    cards.forEach((c, i) => {
      if (motionOn()) {
        animate(c, { opacity: 1, x: [0, pos[i].x], y: [260, pos[i].y], rotate: [0, pos[i].rotate], scale: [0.86, 1] }, { ...springSoft, delay: 0.9 + i * 0.12 });
      } else {
        animate(c, { opacity: 1, ...pos[i] }, { duration: 0 });
      }
    });

    const onResize = () => {
      pos = rest();
      cards.forEach((c, i) => animate(c, pos[i], spring));
    };
    window.addEventListener('resize', onResize);
    on(() => window.removeEventListener('resize', onResize));

    // Drag with a little momentum tilt, spring home on release.
    cards.forEach((card, i) => {
      let sx = 0, sy = 0, lx = 0, dragging = false, ox = 0, oy = 0;
      const down = (e: PointerEvent) => {
        if ((e.target as HTMLElement).closest('button, input, label, a')) return;
        dragging = true;
        card.setPointerCapture(e.pointerId);
        card.classList.add('grabbed');
        card.style.zIndex = String(++z);
        sx = e.clientX;
        sy = e.clientY;
        lx = e.clientX;
        ox = pos[i].x;
        oy = pos[i].y;
        animate(card, { scale: 1.04 }, spring);
      };
      const move = (e: PointerEvent) => {
        if (!dragging) return;
        const vx = e.clientX - lx;
        lx = e.clientX;
        animate(
          card,
          { x: ox + (e.clientX - sx), y: oy + (e.clientY - sy), rotate: pos[i].rotate + Math.max(-14, Math.min(14, vx * 0.9)) },
          { type: 'spring', stiffness: 900, damping: 50 },
        );
      };
      const up = () => {
        if (!dragging) return;
        dragging = false;
        card.classList.remove('grabbed');
        animate(card, { ...pos[i], scale: 1 }, { type: 'spring', stiffness: 170, damping: 14 });
      };
      card.addEventListener('pointerdown', down);
      card.addEventListener('pointermove', move);
      card.addEventListener('pointerup', up);
      card.addEventListener('pointercancel', up);
      on(() => {
        card.removeEventListener('pointerdown', down);
        card.removeEventListener('pointermove', move);
        card.removeEventListener('pointerup', up);
        card.removeEventListener('pointercancel', up);
      });
    });
  }

  initStepper(play);
  initPrefsCard(play);
  const bars = $('[data-bars]', play);
  if (bars) on(inView(bars, () => void setTimeout(() => bars.classList.add('go'), motionOn() ? 1400 : 0)));
}

function initStepper(root: HTMLElement) {
  const list = $('[data-stepper]', root);
  const btn = $('[data-next]', root);
  if (!list || !btn) return;
  const items = $$('li', list);
  let p = 0;
  let lastUser = 0;
  const render = () => {
    items.forEach((li, i) => {
      li.classList.toggle('done', i < p);
      li.classList.toggle('cur', i === p);
    });
    list.style.setProperty('--p', String(Math.min(p, 4)));
    btn.textContent = p >= 5 ? 'Restart ↺' : p === 4 ? 'Deploy ✓' : 'Next →';
  };
  const step = () => {
    p = p >= 5 ? 0 : p + 1;
    render();
  };
  btn.addEventListener('click', () => {
    lastUser = Date.now();
    step();
  });
  render();
  const t = window.setInterval(() => {
    if (!motionOn() || document.hidden || root.dataset.inview !== 'true') return;
    if (Date.now() - lastUser < 6000) return;
    step();
  }, 1500);
  on(() => clearInterval(t));
}

function initPrefsCard(root: HTMLElement) {
  const card = $('[data-vig="1"]', root);
  if (!card) return;
  const seg = $('[data-seg]', card)!;
  const segBtns = $$('button', seg);
  segBtns.forEach((b, i) =>
    b.addEventListener('click', () => {
      segBtns.forEach((x) => x.setAttribute('aria-checked', String(x === b)));
      seg.style.setProperty('--seg', String(i));
    }),
  );

  // A ghost cursor demos the controls until the visitor touches them.
  const ghost = $('[data-ghost]', card);
  if (!ghost) return;
  let userTouched = false;
  const stopDemo = () => (userTouched = true);
  card.addEventListener('pointerdown', stopDemo, { once: true });
  const targets = () => [segBtns[0], $$('.tog i', card)[1], segBtns[2], $$('.tog i', card)[0], segBtns[1], $$('.tog i', card)[1], $$('.tog i', card)[0]];
  let k = 0;
  const demo = async () => {
    if (userTouched || !motionOn() || document.hidden || root.dataset.inview !== 'true' || !isDesktop()) return;
    const t = targets()[k++ % 7];
    const cr = card.getBoundingClientRect();
    const tr = t.getBoundingClientRect();
    const x = tr.left - cr.left + tr.width / 2 - 4;
    const y = tr.top - cr.top + tr.height / 2 - 2;
    ghost.style.left = '0px';
    ghost.style.top = '0px';
    await animate(ghost, { opacity: 1 }, { duration: 0.2 });
    await animate(ghost, { x, y }, { type: 'spring', stiffness: 120, damping: 18 });
    await animate(ghost, { scale: [1, 0.8, 1] }, { duration: 0.25 });
    if (userTouched) return;
    // Flip the control without focusing it (focus would scroll the page).
    const input = t.closest('label')?.querySelector('input');
    if (input) input.checked = !input.checked;
    else (t as HTMLButtonElement).click();
  };
  // Position the ghost relative to the card (not the footer it lives in).
  card.appendChild(ghost);
  const t = window.setInterval(demo, 2200);
  on(() => clearInterval(t));
}

/* ───────────────────────── Work cards ───────────────────────── */
function initCards() {
  $$('[data-card]').forEach((card) => {
    const thumb = $('.thumb', card)!;
    const layers = $$('.layer', thumb);
    const move = (e: PointerEvent) => {
      const r = thumb.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      thumb.style.setProperty('--x', `${x}px`);
      thumb.style.setProperty('--y', `${y}px`);
      if (!motionOn()) return;
      const nx = x / r.width - 0.5;
      const ny = y / r.height - 0.5;
      layers.forEach((l) => {
        const d = parseFloat(l.dataset.depth || '10');
        l.style.transform = `translate3d(${-nx * d}px, ${-ny * d}px, 0)`;
      });
    };
    const leave = () => layers.forEach((l) => (l.style.transform = ''));
    card.addEventListener('pointermove', move);
    card.addEventListener('pointerleave', leave);
    on(() => {
      card.removeEventListener('pointermove', move);
      card.removeEventListener('pointerleave', leave);
    });
  });

  // Mūsee: cycle the centre phone's screens.
  $$('[data-cycle]').forEach((ph) => {
    const imgs = $$('img', ph);
    let i = 0;
    const stage = ph.closest<HTMLElement>('[data-stage]');
    const t = window.setInterval(() => {
      if (!motionOn() || document.hidden || stage?.dataset.inview !== 'true') return;
      imgs[i].classList.remove('on');
      i = (i + 1) % imgs.length;
      imgs[i].classList.add('on');
    }, 2600);
    on(() => clearInterval(t));
  });
}

/* ───────────────────────── Case study widgets ───────────────────────── */
function initTabs() {
  $$('[data-tabs]').forEach((root) => {
    const btns = $$<HTMLButtonElement>('[role="tab"]', root);
    const panels = $$('[role="tabpanel"]', root);
    const ind = $('[data-ind]', root);
    const moveInd = (b: HTMLElement) => {
      if (!ind) return;
      ind.style.width = `${b.offsetWidth}px`;
      ind.style.transform = `translateX(${b.offsetLeft}px)`;
    };
    const select = (i: number, focus = false) => {
      btns.forEach((b, j) => {
        b.setAttribute('aria-selected', String(i === j));
        b.tabIndex = i === j ? 0 : -1;
      });
      panels.forEach((p, j) => {
        const show = i === j;
        p.hidden = !show;
        if (show && motionOn()) animate(p, { opacity: [0, 1], y: [10, 0], filter: ['blur(4px)', 'blur(0px)'] }, { duration: 0.5, ease: [0.22, 1, 0.36, 1] });
      });
      moveInd(btns[i]);
      if (focus) btns[i].focus();
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => select(i));
      b.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') select((i + 1) % btns.length, true);
        if (e.key === 'ArrowLeft') select((i - 1 + btns.length) % btns.length, true);
      });
    });
    requestAnimationFrame(() => moveInd(btns[0]));
    const ro = new ResizeObserver(() => moveInd(btns.find((b) => b.getAttribute('aria-selected') === 'true') ?? btns[0]));
    ro.observe(root);
    on(() => ro.disconnect());
  });
}

function initCompare() {
  $$('[data-compare]').forEach((root) => {
    const input = $<HTMLInputElement>('input', root)!;
    const set = () => root.style.setProperty('--pos', `${input.value}%`);
    input.addEventListener('input', set);
    set();
    // A gentle nudge the first time it scrolls into view, to signal it's draggable.
    on(
      inView(root, () => {
        if (!motionOn()) return;
        animate(50, 30, { duration: 0.7, ease: [0.65, 0, 0.35, 1], onUpdate: (v) => { input.value = String(v); set(); } }).then(() =>
          animate(30, 50, { duration: 0.9, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => { input.value = String(v); set(); } }),
        );
      }, { amount: 0.6 }),
    );
  });
}

function initToc() {
  const toc = $('[data-toc]');
  if (!toc) return;
  const links = $$<HTMLAnchorElement>('a', toc);
  const map = new Map(links.map((a) => [a.hash.slice(1), a]));
  const sections = $$('[data-section]');
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.classList.remove('active'));
        map.get(en.target.id)?.classList.add('active');
      });
    },
    { rootMargin: '-35% 0px -60% 0px' },
  );
  sections.forEach((s) => io.observe(s));
  on(() => io.disconnect());
}

/* ───────────────────────── Footer bits ───────────────────────── */
function initCopy() {
  $$('[data-copy]').forEach((btn) => {
    const fn = async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy || '');
      } catch {
        window.location.href = `mailto:${btn.dataset.copy}`;
        return;
      }
      btn.classList.add('copied');
      setTimeout(() => btn.classList.remove('copied'), 1800);
    };
    btn.addEventListener('click', fn);
    on(() => btn.removeEventListener('click', fn));
  });
}

function initClock() {
  const el = $('[data-clock]');
  if (!el) return;
  const fmt = new Intl.DateTimeFormat('en-CA', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Toronto', timeZoneName: 'short' });
  const tick = () => (el.textContent = fmt.format(new Date()));
  tick();
  const t = window.setInterval(tick, 15000);
  on(() => clearInterval(t));
}

function initMotionToggles() {
  $$('[data-motion-toggle]').forEach((b) => {
    const fn = () => {
      applyMotion(motionOn() ? 'off' : 'on');
      // Reveal anything still hidden, and finish the hero entrance.
      if (!motionOn()) {
        $$('[data-reveal]').forEach((el) => el.classList.add('is-in'));
      }
    };
    b.addEventListener('click', fn);
    on(() => b.removeEventListener('click', fn));
  });
  applyMotion(motionOn() ? 'on' : 'off');
}

/* ───────────────────────── Lifecycle ───────────────────────── */
function init() {
  cleanups.forEach((c) => c());
  cleanups = [];
  initMotionToggles();
  initInViewFlags();
  initReveals();
  initCounters();
  initProgress();
  initHero();
  initCards();
  initTabs();
  initCompare();
  initToc();
  initCopy();
  initClock();
  // Annotations last: they measure layout.
  document.fonts.ready.then(() => initNotations());
}

document.addEventListener('astro:page-load', init);
document.addEventListener('astro:after-swap', () => {
  const d = document.documentElement;
  d.classList.add('js');
  let saved: string | null = null;
  try {
    saved = localStorage.getItem('motion');
  } catch {}
  d.dataset.motion = saved || (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'on');
  // The swap replaces <html> attributes (dropping Lenis's classes), so restart
  // smooth scroll fresh; init() on astro:page-load starts it again.
  stopLenis();
  if (!location.hash) window.scrollTo(0, 0);
});
