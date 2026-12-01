// Homepage: intro preloader → hero entrance, glowing dots, scroll ribbon.
import { motionPaused } from './site';

const html = document.documentElement;
const hero = document.querySelector<HTMLElement>('[data-hero]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktop = () => matchMedia('(width >= 1024px)').matches;

/* ───────────────────────── Preloader ───────────────────────── */
let readyAt = 0;
function heroReady() {
  if (!hero || hero.dataset.ready !== undefined) return;
  hero.dataset.ready = '';
  readyAt = performance.now();
}

function runPreloader() {
  const el = document.querySelector<HTMLElement>('[data-preloader-el]');
  if (!el || !html.hasAttribute('data-preloader')) {
    el?.remove();
    heroReady();
    return;
  }
  el.dataset.mounted = '';
  const word = el.querySelector<HTMLElement>('[data-word]')!;
  const chars = Array.from(word.querySelectorAll<HTMLElement>('.ch'));
  // Compensate for the scrollbar while scroll is locked.
  document.body.style.paddingRight = `${innerWidth - document.documentElement.clientWidth}px`;

  word.animate([{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'scale(1)' }], {
    duration: 260, delay: 240, fill: 'forwards', easing: 'cubic-bezier(.22,1,.36,1)',
  });

  // Target layout: two giant lines ("jun" / "aid") that overfill the screen.
  const W = innerWidth, H = innerHeight;
  const rects = chars.map((c) => c.getBoundingClientRect());
  const small = parseFloat(getComputedStyle(word).fontSize);
  const big = Math.max(H * 0.62, W * 0.34);
  const s = big / small;
  const rowsIdx = [chars.slice(0, 3), chars.slice(3)];
  rowsIdx.forEach((row, r) => {
    const widths = row.map((c) => rects[chars.indexOf(c)].width * s);
    const total = widths.reduce((a, b) => a + b, 0);
    let x = W / 2 - total / 2;
    row.forEach((c, k) => {
      const i = chars.indexOf(c);
      const rc = rects[i];
      const tx = x + widths[k] / 2 - (rc.left + rc.width / 2);
      const ty = H / 2 + (r === 0 ? -1 : 1) * big * 0.43 - (rc.top + rc.height / 2);
      x += widths[k] * 0.94;
      const wob = (i % 2 ? 1 : -1) * (4 + (i * 37) % 6);
      c.animate(
        [
          { transform: 'translate(0,0) scale(1) rotate(0deg)' },
          { transform: `translate(${tx * 0.55}px, ${ty * 0.55}px) scale(${s * 0.5}) rotate(${wob}deg)`, offset: 0.55 },
          { transform: `translate(${tx}px, ${ty}px) scale(${s}) rotate(${-wob * 0.4}deg)` },
        ],
        { duration: 520, delay: 800 + i * 60, fill: 'forwards', easing: 'cubic-bezier(.5,0,.2,1)' },
      );
    });
  });

  // Wipe the panel downward, revealing the page from the top.
  el.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(100% 0 0 0)' }], {
    duration: 800, delay: 1300, fill: 'forwards', easing: 'cubic-bezier(.65,0,.35,1)',
  });

  const leave = () => {
    heroReady();
    setTimeout(() => {
      html.removeAttribute('data-preloader');
      document.body.style.paddingRight = '';
      el.remove();
    }, 760);
  };
  setTimeout(leave, 1750);
  setTimeout(leave, 9000); // hard cap
}

/* ───────────────────────── Glowing dots ───────────────────────── */
const F = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
type Star = {
  el: HTMLSpanElement; size: number;
  from: [number, number]; to: [number, number]; ctrl: [number, number];
  release: number; travel: number;
  a1: number; a2: number; f1: number; f2: number; f3: number; f4: number; p1: number; p2: number; p3: number; p4: number;
  vx: number; vy: number; ox: number; oy: number;
};
function initStars() {
  const host = document.querySelector<HTMLElement>('[data-stars]');
  if (!host || !hero) return;
  const SW = 1664, SH = 895, M = 40;
  const kinds = [
    ...Array(6).fill({ size: 22, core: '#ff3535', edge: '#ff6b2c' }),
    ...Array(4).fill({ size: 22, core: '#3556ff', edge: '#2c76ff' }),
    ...Array(5).fill({ size: 30, core: '#becf3b', edge: '#e8ff3c' }),
  ];
  // Interleave the kinds so colours mix as they launch.
  const order = kinds.map((k, i) => ({ k, r: F(i + 3) })).sort((a, b) => a.r - b.r).map((o) => o.k);
  const stars: Star[] = order.map((k, i) => {
    const el = document.createElement('span');
    el.style.width = el.style.height = `${k.size}px`;
    el.style.background = `radial-gradient(circle, ${k.core} 0%, ${k.edge} 59%, transparent 72%)`;
    el.style.filter = `blur(${k.size * 0.22}px)`;
    el.style.opacity = '0';
    host.appendChild(el);
    const from: [number, number] = [720 + F(i + 11) * 220, 830 + F(i + 17) * 30];
    const to: [number, number] = [M + F(i + 23) * (SW - 2 * M), M + F(i + 29) * (SH - 2 * M - 40)];
    const dx = to[0] - from[0], dy = to[1] - from[1];
    const dist = Math.hypot(dx, dy) || 1;
    const side = F(i + 31) > 0.5 ? 1 : -1;
    const off = (0.18 + F(i + 37) * 0.24) * dist * side;
    const ctrl: [number, number] = [
      (from[0] + to[0]) / 2 + (-dy / dist) * off + (F(i + 41) - 0.5) * 80,
      (from[1] + to[1]) / 2 + (dx / dist) * off + (F(i + 43) - 0.5) * 80,
    ];
    const r = (a: number, b: number, n: number) => a + F(i + n) * (b - a);
    return {
      el, size: k.size, from, to, ctrl,
      release: 0.55 + i * 0.065, travel: 1.8 + F(i + 47) * 1.1,
      a1: r(42, 86, 51), a2: r(18, 42, 53), f1: r(0.11, 0.29, 57), f2: r(0.28, 0.6, 59), f3: r(0.1, 0.27, 61), f4: r(0.26, 0.56, 67),
      p1: F(i + 71) * 6.28, p2: F(i + 73) * 6.28, p3: F(i + 79) * 6.28, p4: F(i + 83) * 6.28,
      vx: 0, vy: 0, ox: 0, oy: 0,
    };
  });

  // Pointer in stage coordinates (account for page zoom).
  let px = -9999, py = -9999;
  addEventListener('pointermove', (e) => {
    const r = host.getBoundingClientRect();
    const z = r.width / SW || 1;
    px = (e.clientX - r.left) / z;
    py = (e.clientY - r.top) / z;
  }, { passive: true });

  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(hero);

  if (reduced) {
    stars.forEach((s) => {
      s.el.style.opacity = '1';
      s.el.style.transform = `translate3d(${s.to[0] - s.size / 2}px, ${s.to[1] - s.size / 2}px, 0)`;
    });
    return;
  }

  let pausedTotal = 0, pausedSince = 0;
  const frame = (now: number) => {
    requestAnimationFrame(frame);
    const paused = motionPaused() || document.hidden || !visible || !readyAt;
    if (paused) {
      if (!pausedSince) pausedSince = now;
      return;
    }
    if (pausedSince) {
      pausedTotal += now - pausedSince;
      pausedSince = 0;
    }
    const t = (now - readyAt - pausedTotal) / 1000;
    for (const s of stars) {
      const u = Math.min(1, Math.max(0, (t - s.release) / s.travel));
      if (t < s.release) continue;
      const e = u * u * (3 - 2 * u);
      const ie = 1 - e;
      let x = ie * ie * s.from[0] + 2 * ie * e * s.ctrl[0] + e * e * s.to[0];
      let y = ie * ie * s.from[1] + 2 * ie * e * s.ctrl[1] + e * e * s.to[1];
      const k = 0.35 + 0.65 * u;
      x += (s.a1 * Math.sin(s.f1 * t + s.p1) + s.a2 * Math.sin(s.f2 * t + s.p2)) * k;
      y += (s.a1 * 0.6 * Math.sin(s.f3 * t + s.p3) + s.a2 * Math.sin(s.f4 * t + s.p4)) * k;
      // Cursor repulsion
      const dx = x + s.ox - px, dy = y + s.oy - py;
      const d = Math.hypot(dx, dy);
      if (d < 170 && d > 0.01) {
        const imp = 1.4 * Math.pow(1 - d / 170, 1.5);
        s.vx += (dx / d) * imp;
        s.vy += (dy / d) * imp;
      }
      s.vx *= 0.88;
      s.vy *= 0.88;
      s.ox = Math.max(-300, Math.min(300, s.ox + s.vx));
      s.oy = Math.max(-300, Math.min(300, s.oy + s.vy));
      x = Math.max(M, Math.min(SW - M, x + s.ox));
      y = Math.max(M, Math.min(SH - M, y + s.oy));
      s.el.style.opacity = String(Math.min(1, u * 8));
      s.el.style.transform = `translate3d(${(x - s.size / 2).toFixed(1)}px, ${(y - s.size / 2).toFixed(1)}px, 0)`;
    }
  };
  requestAnimationFrame(frame);
}

/* ───────────────────────── Scroll ribbon ───────────────────────── */
function initScrollLine() {
  const page = document.querySelector<HTMLElement>('.page');
  const wrap = document.querySelector<HTMLElement>('[data-scroll-line]');
  const ribbonSvg = wrap?.querySelector('svg');
  const ribbon = document.querySelector<SVGPathElement>('[data-ribbon]');
  const mask = document.querySelector<SVGPathElement>('[data-ribbon-mask]');
  const hlSvg = document.querySelector<SVGSVGElement>('[data-grid-hl]');
  const rulesPath = document.querySelector<SVGPathElement>('[data-rules-path]');
  const grad = document.querySelector<SVGLinearGradientElement>('[data-grad]');
  if (!page || !wrap || !ribbonSvg || !ribbon || !mask || !hlSvg || !rulesPath || !grad) return;

  const zoomOf = () => page.getBoundingClientRect().width / page.offsetWidth || 1;

  const build = () => {
    const W = page.offsetWidth;
    const H = page.offsetHeight;
    for (const svg of [ribbonSvg, hlSvg]) {
      svg.setAttribute('width', String(W));
      svg.setAttribute('height', String(H));
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    }
    const colL = Math.max(0, (W - 1666) / 2);
    const isDesk = desktop();
    const stroke = isDesk ? 300 : 120;
    // Swoosh: out of the box, sweeping off each edge in turn down the page.
    const startX = isDesk ? colL + 1040 : W * 0.62;
    const startY = isDesk ? 820 : 520;
    const pts: [number, number][] = [[startX, startY]];
    let y = startY, side = 1, step = isDesk ? 1150 : 900;
    while (y < H + step) {
      y += step;
      pts.push([side > 0 ? W + stroke * 0.9 : -stroke * 0.9, y - step * 0.45]);
      pts.push([side > 0 ? W * 0.62 : W * 0.38, y]);
      side *= -1;
    }
    // Catmull-Rom → cubic Bézier for a smooth ribbon.
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    for (const p of [ribbon, mask]) {
      p.setAttribute('d', d);
      p.setAttribute('stroke-width', String(stroke));
    }
    grad.setAttribute('x1', '0');
    grad.setAttribute('y1', '0');
    grad.setAttribute('x2', String(W));
    grad.setAttribute('y2', String(Math.min(H, 2600)));
    grad.setAttribute('spreadMethod', 'reflect');

    // Rebuild every hairline as a thin rect so the ribbon can tint them pink.
    if (!isDesk) return;
    const z = zoomOf();
    const pr = page.getBoundingClientRect();
    const rects: string[] = [];
    const add = (x: number, yy: number, w: number, h: number) =>
      rects.push(`M${x.toFixed(1)},${yy.toFixed(1)}h${w.toFixed(1)}v${h.toFixed(1)}h${(-w).toFixed(1)}z`);
    document.querySelectorAll<HTMLElement>('.band, .band__column, [data-rules]').forEach((el) => {
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const x = (r.left - pr.left) / z, yy = (r.top - pr.top) / z, w = r.width / z, h = r.height / z;
      if (parseFloat(cs.borderTopWidth) > 0) add(x, yy, w, 1);
      if (parseFloat(cs.borderBottomWidth) > 0) add(x, yy + h - 1, w, 1);
      if (parseFloat(cs.borderLeftWidth) > 0) add(x, yy, 1, h);
      if (parseFloat(cs.borderRightWidth) > 0) add(x + w - 1, yy, 1, h);
      // Pseudo-element hairlines on experience columns
      if (el.classList.contains('pcol')) {
        add(x - 1, yy - 30, 1, h + 60);
        add(x + w, yy - 30, 1, h + 60);
      }
    });
    rulesPath.setAttribute('d', rects.join(''));
  };

  const update = () => {
    raf = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    const progress = reduced ? 1 : Math.min(1, Math.max(0, scrollY / Math.max(1, max)));
    wrap.style.setProperty('--line-opacity', scrollY > 4 || reduced ? '1' : '0');
    // Ease the draw so the ribbon leads slightly ahead of the reader.
    const p = Math.min(1, progress * 1.08 + 0.02);
    const off = String(1 - p);
    ribbon.style.strokeDashoffset = off;
    mask.style.strokeDashoffset = off;
  };
  let raf = 0;
  addEventListener('scroll', () => (raf ||= requestAnimationFrame(update)), { passive: true });

  let t = 0;
  const rebuild = () => {
    clearTimeout(t);
    t = window.setTimeout(() => {
      build();
      update();
    }, 120);
  };
  new ResizeObserver(rebuild).observe(page);
  document.fonts.ready.then(rebuild);
  addEventListener('load', rebuild);
  build();
  update();
}

/* ───────────────────────── Hero cards → scroll to project ───────────────────────── */
document.querySelectorAll<HTMLAnchorElement>('[data-scroll-to]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const target = document.getElementById(a.dataset.scrollTo!);
    if (!target) return;
    e.preventDefault();
    target.closest('.cell')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }),
);

runPreloader();
initStars();
initScrollLine();
