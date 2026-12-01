# Junaid Rana — Portfolio

Built with [Astro](https://astro.build), [Motion](https://motion.dev), [Lenis](https://lenis.darkroom.engineering) and [Rough Notation](https://roughnotation.com). Static output, no backend.

## Run it

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # outputs to dist/
npm run preview    # serve the production build
```

## Where things live

| What | File |
|---|---|
| All case-study text, facts, palettes, experience, links | `src/data/projects.ts` |
| Hero (rotating phrase, draggable live cards, marquee) | `src/components/Hero.astro` |
| Live thumbnails (UI layered on an animated gradient) | `src/components/Stage.astro`, `src/components/Aurora.astro` |
| Case-study block renderer (tabs, compare slider, stats…) | `src/components/case/Blocks.astro` |
| Every animation and interaction | `src/scripts/motion.ts` |
| Colours, type, spacing tokens | `src/styles/global.css` |

### Editing a case study
Case studies are a list of blocks in `src/data/projects.ts`. Inside any text you can write
`**bold**` or `==highlighted==` (draws a hand-drawn marker when scrolled into view).
Block types: `section`, `lead`, `p`, `hmw`, `quote`, `list`, `bullets`, `stats`, `image`,
`gallery`, `phones`, `tabs`, `compare`, `tradeoffs`.

### Adding images
Put originals in `source/work-raw/<project>/`, then run:

```bash
node scripts/optimize-images.mjs
```

It writes web-sized WebP files to `public/work/<project>/`.

## Deploy
Any static host works. On Vercel or Netlify: framework **Astro**, build `npm run build`, output `dist`.
Update `site` in `astro.config.mjs` if the domain changes.

## Accessibility
- "Pause motion" (hero + footer) stops every animation and smooth scroll; the choice is remembered.
- `prefers-reduced-motion` is respected by default.
- Tabs support arrow keys; the compare slider is a native range input.
