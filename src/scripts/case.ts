// Case-study page: TL;DR accordion, pinned section bar with progress,
// tabs, compare slider and count-up numbers.
const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) =>
  Array.from(r.querySelectorAll<T>(s));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* TL;DR */
$$('[data-tldr]').forEach((root) => {
  const btn = root.querySelector<HTMLButtonElement>('button')!;
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    root.toggleAttribute('data-open', open);
  });
});

/* Pinned section bar */
{
  const bar = document.querySelector<HTMLElement>('[data-steps]');
  const head = document.querySelector<HTMLElement>('[data-case-head]');
  const article = document.querySelector<HTMLElement>('.case');
  const fill = document.querySelector<HTMLElement>('[data-steps-progress]');
  const sections = $$('[data-section]');
  const links = new Map($$('[data-step]').map((a) => [a.dataset.step!, a]));
  if (bar && head && article && fill) {
    new IntersectionObserver(([e]) => bar.toggleAttribute('data-pinned', !e.isIntersecting && e.boundingClientRect.top < 0)).observe(
      document.querySelector('.hero-media') ?? head,
    );
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.removeAttribute('data-active'));
        const a = links.get(en.target.id);
        if (a) {
          a.setAttribute('data-active', '');
          a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
        }
      }),
      { rootMargin: '-40% 0px -55% 0px' },
    );
    sections.forEach((s) => io.observe(s));
    let raf = 0;
    const onScroll = () => {
      raf = 0;
      const r = article.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      fill.style.transform = `scaleX(${p})`;
    };
    addEventListener('scroll', () => (raf ||= requestAnimationFrame(onScroll)), { passive: true });
    onScroll();
    links.forEach((a) =>
      a.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById(a.dataset.step!)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        history.replaceState(null, '', `#${a.dataset.step}`);
      }),
    );
  }
}

/* Image-following copy: mark which media item is mid-screen so the pinned
   column highlights its paragraph and tracker row. */
$$('[data-tracked]').forEach((section) => {
  const items = $$('[data-mk]', section);
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => {
      if (en.isIntersecting) section.dataset.active = (en.target as HTMLElement).dataset.mk!;
    }),
    { rootMargin: '-45% 0px -45% 0px' },
  );
  items.forEach((el) => io.observe(el));
  $$<HTMLButtonElement>('[data-track-go]', section).forEach((b) =>
    b.addEventListener('click', () => {
      const el = items.find((m) => m.dataset.mk === b.dataset.trackGo);
      el?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    }),
  );
});

/* Tabs */
$$('[data-tabs]').forEach((root) => {
  const btns = $$<HTMLButtonElement>('[role="tab"]', root);
  const panels = $$('[role="tabpanel"]', root);
  const select = (i: number, focus = false) => {
    btns.forEach((b, j) => {
      b.setAttribute('aria-selected', String(i === j));
      b.tabIndex = i === j ? 0 : -1;
    });
    panels.forEach((p, j) => {
      p.hidden = i !== j;
      if (i === j && !reduced) p.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
    });
    if (focus) btns[i].focus();
  };
  btns.forEach((b, i) => {
    b.addEventListener('click', () => select(i));
    b.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') select((i + 1) % btns.length, true);
      if (e.key === 'ArrowLeft') select((i - 1 + btns.length) % btns.length, true);
    });
  });
});

/* Compare slider */
$$('[data-compare]').forEach((root) => {
  const input = root.querySelector<HTMLInputElement>('input')!;
  const set = () => root.style.setProperty('--pos', `${input.value}%`);
  input.addEventListener('input', set);
  set();
});

/* Count-up numbers */
{
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      const el = en.target as HTMLElement;
      const target = parseFloat(el.dataset.count || '0');
      const dec = parseInt(el.dataset.decimals || '0', 10);
      if (reduced) return;
      const t0 = performance.now();
      const tick = (now: number) => {
        const u = Math.min(1, (now - t0) / 1400);
        const e = 1 - Math.pow(1 - u, 3);
        el.textContent = (target * e).toFixed(dec);
        if (u < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }),
    { threshold: 0.6 },
  );
  $$('[data-count]').forEach((el) => io.observe(el));
}
