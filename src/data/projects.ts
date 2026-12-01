// All portfolio content lives here. Case studies are a list of typed blocks
// rendered by src/components/case/Blocks.astro.
//
// Inline markup inside any text string:
//   **bold**        → strong
//   ==highlight==   → hand-drawn marker highlight (animated on scroll)

export type Palette = { c1: string; c2: string; c3: string; c4: string; ink?: string };

export type Block =
  | { type: 'section'; id: string; title: string }
  | { type: 'lead'; text: string }
  | { type: 'p'; text: string }
  | { type: 'hmw'; text: string; label?: string }
  | { type: 'quote'; text: string; by?: string }
  | { type: 'list'; items: { title: string; text: string }[]; numbered?: boolean; cols?: 2 | 3 }
  | { type: 'bullets'; items: string[] }
  | { type: 'stats'; items: { value: string; label: string }[] }
  | { type: 'image'; src: string; alt: string; caption?: string; wide?: boolean; frame?: 'browser' | 'none'; tint?: boolean }
  | { type: 'gallery'; images: { src: string; alt: string }[]; cols?: 2 | 3 | 5; caption?: string }
  | { type: 'phones'; screens: { src: string; alt: string; label?: string }[]; caption?: string }
  | { type: 'tabs'; label: string; items: { label: string; src: string; alt: string; text?: string; phone?: boolean }[] }
  | { type: 'compare'; before: { src: string; label: string }; after: { src: string; label: string }; caption?: string }
  | { type: 'tradeoffs'; items: { title: string; upside: string; tradeoff: string }[] }
  | { type: 'links'; items: { label: string; href: string }[] };

export type Project = {
  slug: string;
  client: string;
  year: string;
  discipline: string;
  title: string;
  short: string;
  summary: string;
  facts: { label: string; value: string }[];
  palette: Palette;
  stage: 'motiv' | 'creditbook' | 'musee' | 'hrblock' | 'longmont';
  blocks: Block[];
};

export const projects: Project[] = [
  // ───────────────────────────────── MOTIV ─────────────────────────────────
  {
    slug: 'motiv-luvio',
    client: 'Motiv Digital',
    year: '2024',
    discipline: 'Product design · 0→1',
    title: 'Productizing internal data pipeline tooling',
    short: 'Turning engineer-only machinery into Luvio, a sellable product, in a two-week sprint.',
    summary:
      'Motiv had internal tooling that ran its data pipelines. I ran a two-week sprint to find out if it could be packaged and sold as a standalone product, and designed the MVP: Luvio.',
    facts: [
      { label: 'Role', value: 'Product Designer' },
      { label: 'Timeline', value: '2 wks design · 4–6 wks dev' },
      { label: 'Team', value: '1 designer, 1 PM, 1 developer' },
      { label: 'Output', value: 'MVP + component system' },
    ],
    palette: { c1: '#B8E28C', c2: '#F3D9A0', c3: '#F6A65B', c4: '#F07A3A' },
    stage: 'motiv',
    blocks: [
      { type: 'section', id: 'overview', title: 'Overview' },
      { type: 'lead', text: 'Motiv had built internal tooling to ingest data from a source, validate it, enrich it, and move it on. It worked, but it lived as ==engineer-facing internal machinery.==' },
      { type: 'p', text: 'The idea was to find out whether the same capability could be packaged and sold to other teams as a standalone product. I ran a two-week sprint to turn that idea into something real enough to judge.' },
      { type: 'p', text: 'The result is **Luvio**, an MVP that reframes the internal tooling as a product: a cost and usage dashboard, a full pipelines table with live status, a guided five-step setup flow, per-pipeline validation and enrichment, an analytics layer, and a command palette tying it together, all sitting on a small reusable component system.' },
      { type: 'image', src: '/work/motiv/home.webp', alt: 'Luvio home dashboard showing monthly cost and usage', frame: 'browser', tint: true },

      { type: 'section', id: 'users', title: 'Who I designed for' },
      { type: 'list', cols: 2, items: [
        { title: 'Primary — the platform engineer', text: 'Needs to stand up and babysit pipelines. Comfortable with schemas and connectors, doesn’t want hand-holding, but wants setup and monitoring to be faster than writing it themselves.' },
        { title: 'Secondary — whoever owns the bill', text: 'A lead or platform owner who doesn’t touch a pipeline day to day, but needs to see usage, health, and cost without pinging an engineer.' },
      ] },

      { type: 'section', id: 'problem', title: 'Problem space' },
      { type: 'lead', text: 'Inside Motiv, setting up pipelines for data ingestion meant ==manual code deployments.==' },
      { type: 'p', text: 'Setup lived in code and config, the health of a pipeline was hard to see at a glance, and there was no single place to understand what it was all costing. If you weren’t the engineer who built a given pipeline, you were mostly in the dark.' },
      { type: 'hmw', label: 'The hypothesis', text: 'If pipeline setup is guided, and health and cost are visible by default, a team with no context on Motiv’s tool could adopt it and run it themselves.' },
      { type: 'p', text: 'That was the bet the MVP had to make believable — inside **two weeks**, in a technical, unglamorous domain, with no research budget, no existing design system, and a strong existing mental model (from AWS Kinesis and Managed Apache Flink) that I wanted to match rather than fight.' },

      { type: 'section', id: 'approach', title: 'Content before pixels' },
      { type: 'p', text: 'Before designing any screen, I wrote out what it needed to hold, and broke each one into its actual parts. Pipelines became a table (name, description, region, status, enabled) with filter, sort, search, and count. Enrichments became a list, a form to add one, and actions like test and reorder. New Pipeline became a set of ordered steps instead of one long form.' },
      { type: 'list', numbered: true, cols: 2, items: [
        { title: 'A pipeline is the whole unit', text: 'Every screen is either a pipeline, a list of pipelines, or something a pipeline produces. If a feature didn’t attach to that object, it didn’t make the MVP.' },
        { title: 'Cost visibility is a priority', text: 'In a paid data tool, spend is not a footnote. It leads the dashboard and rides along in the pipelines table.' },
        { title: 'Make setup easy to follow', text: 'Creating a pipeline is the one moment a new user is guaranteed to feel lost, so it’s a guided five steps. Everything after assumes you know what you’re doing.' },
        { title: 'Match the mental models', text: 'Streams, connectors, schemas, enrichment. I used the language technical users already carry, so the product felt familiar on first open.' },
      ] },
      { type: 'image', src: '/work/motiv/ia.webp', alt: 'Diagram of how setup steps connect to a pipeline', caption: 'One object and its lifecycle: set it up, keep the data clean, shape it, send it on, then watch it run.' },

      { type: 'section', id: 'solution', title: 'Solution walkthrough' },
      { type: 'p', text: '**Home** is a cost and usage dashboard. Current month cost sits up top with processing, storage, and allocation KPIs, then a monthly chart, then breakdowns by application, pipeline, record validity, and region. Both people who open this app first want the same answer: ==is it working, and what is it costing?==' },
      { type: 'gallery', cols: 2, images: [
        { src: '/work/motiv/home.webp', alt: 'Luvio home dashboard' },
        { src: '/work/motiv/pipelines.webp', alt: 'Pipelines table with live status' },
      ], caption: 'Home dashboard and the Pipelines table — status as a colored state means you triage from the list without opening anything.' },
      { type: 'p', text: '**New Pipeline** is the guided five-step flow. Each decision stands on its own, and you handle invalid records before you worry about schema. A single long form would have buried the two steps that actually carry risk. Try it:' },
      { type: 'tabs', label: 'New pipeline flow', items: [
        { label: '1 · Information', src: '/work/motiv/new-1.webp', alt: 'Step 1, pipeline information', text: 'Name, description, region and secret.' },
        { label: '2 · Connection', src: '/work/motiv/new-2.webp', alt: 'Step 2, connection', text: 'Where the data comes from.' },
        { label: '3 · Invalid logs', src: '/work/motiv/new-3.webp', alt: 'Step 3, record invalid logs', text: 'How to handle records that fail.' },
        { label: '4 · Enrichments', src: '/work/motiv/new-4.webp', alt: 'Step 4, enrichments', text: 'Transform or add to the data.' },
        { label: '5 · Schema', src: '/work/motiv/new-5.webp', alt: 'Step 5, validate schema', text: 'Confirm the shape before it goes live.' },
      ] },
      { type: 'p', text: '**Inside a pipeline** you get General, Validation, Enrichments, and Settings. Configuration, data quality, and transformation each get a home instead of stacking onto one page, which keeps the object understandable as it grows.' },
      { type: 'gallery', cols: 2, images: [
        { src: '/work/motiv/inside-1.webp', alt: 'Pipeline detail, validation tab' },
        { src: '/work/motiv/inside-2.webp', alt: 'Pipeline detail, enrichments tab' },
      ] },

      { type: 'section', id: 'impact', title: 'Measuring success' },
      { type: 'p', text: 'I didn’t stay long enough to gather results, but these were the KPIs we defined to judge whether the product actually worked:' },
      { type: 'list', cols: 3, items: [
        { title: 'Activation', text: 'Time to a first working pipeline, and how many people finish the five-step flow without dropping out.' },
        { title: 'Health in practice', text: 'How fast someone gets a pipeline out of an Error state — the moment trust is won or lost.' },
        { title: 'Value realized', text: 'Whether the cost views actually get used, or whether the “cost is first-class” bet was wrong.' },
      ] },

      { type: 'section', id: 'learnings', title: 'Learnings' },
      { type: 'lead', text: 'Most of the value in a tool like this is decided ==before any visual polish==, in whether the structure matches the job.' },
      { type: 'p', text: 'Two weeks was enough to get a technical, messy domain into a shape that reads as a product, and that came from starting with content and one clear core object instead of with screens.' },
      { type: 'p', text: '**Next, I’d** run real discovery with target users rather than internal engineers, usability-test the create-pipeline flow (where a new customer either gets it or bounces), and harden the component system into a proper library.' },
    ],
  },

  // ─────────────────────────────── CREDITBOOK ───────────────────────────────
  {
    slug: 'creditbook-lms',
    client: 'CreditBook',
    year: '2022',
    discipline: 'Internal tool · Fintech',
    title: 'A single source of truth for lending operations',
    short: 'Pulling an email-and-spreadsheet loan process into one system — and cutting disbursement time by 70%.',
    summary:
      'CreditBook lends to small and micro businesses, and its Lending Ops team ran that lending by hand. I designed the Loan Management System that pulled the whole financing process into one place.',
    facts: [
      { label: 'Role', value: 'Product Designer' },
      { label: 'Timeline', value: '4 wks design · 4–6 wks dev' },
      { label: 'Team', value: '1 designer, 1 PM, 1 developer' },
      { label: 'Impact', value: '−70% disbursement time' },
    ],
    palette: { c1: '#F7C59F', c2: '#F2E3B3', c3: '#7FD1AE', c4: '#2FA58A' },
    stage: 'creditbook',
    blocks: [
      { type: 'section', id: 'overview', title: 'Overview' },
      { type: 'lead', text: 'Applications, KYC, disbursement, and repayment lived across paperwork, spreadsheets, and email threads — with ==no single place to see any of it.==' },
      { type: 'p', text: 'The Loan Management System included a dashboard for the money, a loan book for the pipeline, and an applicant profile deep enough to verify an applicant and make a call from a single screen.' },
      { type: 'p', text: 'Beyond the interface, the work meant getting stakeholder requirements straight, shaping product strategy with the data and dev teams, mapping how each user moves through the system, and defining the disbursement process itself.' },
      { type: 'stats', items: [
        { value: '70%', label: 'faster loan disbursement' },
        { value: '3', label: 'product lines in one system' },
        { value: '1', label: 'screen per applicant' },
      ] },

      { type: 'section', id: 'problem', title: 'Problem space' },
      { type: 'lead', text: 'Running a loan book in a remote setup meant having ==zero visibility== on a lot of operational work.' },
      { type: 'p', text: 'There was no database behind the paperwork, so no reliable way to see where an application stood. Status updates for KYC, disbursement, and repayment ran over email and were easy to lose. Nothing captured communication logs, application history, or rejected applications. For a remote-first team that was painful daily — and a hard wall for scaling, as every new financing product added to the pile.' },

      { type: 'section', id: 'discovery', title: 'Discovery' },
      { type: 'p', text: 'I ran 1:1 sessions with the Lending Ops team to understand what actually slowed them down.' },
      { type: 'list', cols: 2, items: [
        { title: 'Manual verification', text: 'Much of the verification couldn’t be automated — the government-level infrastructure for digital checks wasn’t there. We could record checks, but not skip them.' },
        { title: 'No central repository', text: 'Because everything ran over email, the process fell apart at scale. Nobody had one place to see an application’s full history and status.' },
      ] },
      { type: 'p', text: '**Constraint:** one month and a quick MVP. That meant moving fast into high fidelity, being deliberate about what made the first version, and ==designing around the manual reality== rather than pretending the automation existed.' },

      { type: 'section', id: 'principles', title: 'Principles' },
      { type: 'list', numbered: true, cols: 2, items: [
        { title: 'One place for every document', text: 'Everything about an applicant — business, documents, verification state, history — lives on one screen. No more stitching it together from email.' },
        { title: 'Make manual steps trackable', text: 'If we couldn’t automate a check, the next best thing was to log it clearly, so everyone could see exactly where an application stood.' },
        { title: 'Give Ops real visibility', text: 'The team needed to assign work, set limits, and move applications through stages without leaving the tool.' },
        { title: 'Build for a growing product line', text: 'SME, MSME, and partnership financing all had to live in the same system without it buckling.' },
      ] },
      { type: 'image', src: '/work/creditbook/ideation.webp', alt: 'Information flow and early sketches', caption: 'Mapping the flow of information alongside the initial sketches that became the base for high fidelity.' },

      { type: 'section', id: 'solution', title: 'Solution walkthrough' },
      { type: 'tabs', label: 'Loan Management System', items: [
        { label: 'Dashboard', src: '/work/creditbook/dashboard.webp', alt: 'Dashboard with disbursement and collection KPIs', text: 'The money view: principal disbursed, to be collected, outstanding, delayed payments, and active loans — each with movement against last week.' },
        { label: 'Loan Book', src: '/work/creditbook/loan-book.webp', alt: 'Loan book table filtered by product line', text: 'Every application in one table, filterable by SME, MSME, and Partnerships, split across Under Review, Approved, and Rejected. Assign a loan officer right from the list.' },
        { label: 'Applicant Profile', src: '/work/creditbook/applicant.webp', alt: 'Applicant profile with verification checklist', text: 'The whole applicant on one screen, with the verification process as explicit checks — so a manual process becomes a tracked one.' },
      ] },
      { type: 'p', text: 'The **Applicant Profile** is the pillar behind all of it: personal details, business and banking information, financing items, documents, and previous loans. Verification sits right there — information verified, in-person visit done, documentation complete, approve for financing — and you assign the officer and set the financing limit without leaving the page.' },
      { type: 'image', src: '/work/creditbook/applicant-detail.webp', alt: 'Applicant profile detail', frame: 'none', tint: true },

      { type: 'section', id: 'tradeoffs', title: 'Decisions & tradeoffs' },
      { type: 'tradeoffs', items: [
        { title: 'Everything on one applicant screen', upside: 'The team stops hunting through email and paperwork to make a call.', tradeoff: 'The screen is dense and long. For an internal tool used all day, depth beat simplicity — but it’s the first thing I’d revisit.' },
        { title: 'Tracking manual checks instead of hiding them', upside: 'Honest visibility into a process we couldn’t automate yet.', tradeoff: 'It still takes human effort. Given the missing infrastructure it was right, and it sets up automation later.' },
        { title: 'One system for every product line', upside: 'No separate tools as financing types grow.', tradeoff: 'More weight in a single interface — worth it to avoid the fragmentation we were replacing.' },
      ] },

      { type: 'section', id: 'learnings', title: 'Learnings' },
      { type: 'lead', text: 'These systems are really ==service design.==' },
      { type: 'p', text: 'Different products all lean on the same backend, so they need to be designed as one service with standardized processes, taking every touchpoint into account — not screen by screen.' },
      { type: 'p', text: '**Compliance and control are next.** As the application pool grows, AML and CFT checks need to be built into the flow, and data protection and access levels need real attention so the right people see the right things.' },
    ],
  },

  // ───────────────────────────────── MŪSEE ─────────────────────────────────
  {
    slug: 'musee',
    client: 'University of Toronto',
    year: '2025',
    discipline: 'Mobile app · 0→1',
    title: 'Mūsee — a lighter way to explore museums',
    short: 'Helping visitors find their way, and the story behind the art, without fighting their phone.',
    summary:
      'Museums are designed as educational spaces, but modern visitors come for connection and a good day out. Our team designed a 0→1 mobile companion focused on the “golden path” of a visit.',
    facts: [
      { label: 'Role', value: 'Product Designer (team of 4)' },
      { label: 'Timeline', value: '12 weeks' },
      { label: 'Methods', value: '8 interviews · lit review · testing' },
      { label: 'Output', value: 'Validated hi-fi prototype' },
    ],
    palette: { c1: '#FBF8EC', c2: '#EEF0C4', c3: '#CFD97A', c4: '#A9B53C', ink: '#2B2A1E' },
    stage: 'musee',
    blocks: [
      { type: 'section', id: 'overview', title: 'Overview' },
      { type: 'lead', text: 'Visitors report stress, confusion, and disengagement when information is hard to find or ==navigation feels overwhelming.==' },
      { type: 'p', text: 'We focused on 0→1 mobile product design for the “golden path” of a museum visit. The deliverable was a validated high-fidelity prototype, grounded in primary user interviews and secondary literature reviews. Team: Junaid, Drew, Erina, and Tina.' },

      { type: 'section', id: 'research', title: 'Research & discovery' },
      { type: 'p', text: 'Secondary research exposed a clear gap between stated museum goals and the actual visitor experience. We validated it with **8 user interviews** (I conducted two and helped lead synthesis).' },
      { type: 'stats', items: [
        { value: '100%', label: 'struggled with navigation and wayfinding' },
        { value: '100%', label: 'were dissatisfied with contextual info' },
        { value: '75%', label: 'had low motivation to use digital tools' },
      ] },
      { type: 'quote', text: 'I never feel compelled to take out my phone to scan a QR code… it’s kind of annoying, like fidgeting with QR codes.', by: 'Interview participant' },
      { type: 'list', cols: 3, items: [
        { title: 'Navigation gap', text: 'A critical need for real-time, context-aware wayfinding to prevent disorientation.' },
        { title: 'Contextual learning', text: 'Visitors Google the artist or ask the desk — the depth and format of info isn’t working.' },
        { title: 'Digital friction', text: 'Most visitors didn’t know museum apps existed, and QR codes felt like a chore.' },
      ] },

      { type: 'section', id: 'define', title: 'Define' },
      { type: 'hmw', text: 'Museum visitors want a way to easily navigate exhibits and discover special collections, while also accessing deeper context once they arrive.' },
      { type: 'image', src: '/work/musee/persona.webp', alt: 'Primary persona: Ivy the Illustrator', caption: 'Ivy, 28, a freelance illustrator in Toronto who visits every 1–2 months to “get lost” after busy weeks.' },

      { type: 'section', id: 'ideate', title: 'Ideate' },
      { type: 'p', text: 'We ran Crazy 8s and Round Robin, then wrote How-Might-We statements across three directions: ==wayfinding, contextual learning, and digital friction.== The activities narrowed scope and built consensus rather than dictating the final design.' },
      { type: 'image', src: '/work/musee/journey.webp', alt: 'To-be journey map', caption: 'To-be journey map of the golden path.' },
      { type: 'image', src: '/work/musee/taskflow.webp', alt: 'Task flow diagram', caption: 'The golden-path task flow, mapped against our three strategic directions.' },
      { type: 'image', src: '/work/musee/sketches.webp', alt: 'Interface sketches', caption: 'Quick sketches of key interactions — finalised with Erina.' },

      { type: 'section', id: 'design', title: 'The golden path' },
      { type: 'p', text: 'After testing the low-fidelity prototype with **8 users**, we made four rounds of changes before high fidelity. Explore the final flow:' },
      { type: 'tabs', label: 'Mūsee golden path', items: [
        { label: 'Onboard', src: '/work/musee/s-onboard.webp', alt: 'Onboarding screen', phone: true, text: 'A light onboarding personalises the visit around themes and goals — skippable, never a wall.' },
        { label: 'Choose a route', src: '/work/musee/s-route-1.webp', alt: 'Choosing a route', phone: true, text: 'Filter by Recommended, Nearby, or By Time — so a 45-minute lunch visit and a slow Sunday both work. (Navigation gap)' },
        { label: 'Navigate', src: '/work/musee/s-start-2.webp', alt: 'Starting a route with wayfinding', phone: true, text: 'Turn-by-turn wayfinding to the exhibit start point, with context on what you’re walking into.' },
        { label: 'Explore', src: '/work/musee/s-exhibit-1.webp', alt: 'Exhibit interaction', phone: true, text: 'Point your camera at artwork, or begin a guided experience — explore uninterrupted, your way. (Contextual learning · Digital friction)' },
        { label: 'Wrap up', src: '/work/musee/s-wrap.webp', alt: 'Visit highlights', phone: true, text: 'A visit recap with highlights and time spent turns the day into something to keep and share.' },
      ] },
      { type: 'image', src: '/work/musee/direction.webp', alt: 'Final creative direction: Instrument Serif and Inter', caption: 'Finalised creative direction — Instrument Serif with Inter, on a 1.25 type scale.' },

      { type: 'section', id: 'learnings', title: 'Reflections' },
      { type: 'list', cols: 2, items: [
        { title: 'Success · the emotional pivot', text: 'Moving from a purely educational app to one focused on enjoyment aligned with the visitor’s desire for a good day out rather than a history lesson.' },
        { title: 'Challenge · the scan feature', text: 'Testers were unsure if “Scan for Hidden” meant a code or the art itself. I added clear instructional copy and visual cues in high fidelity.' },
        { title: 'Next time · test micro-interactions earlier', text: 'I’d test mechanics like scanning in isolation before building the full flow, to catch usability issues sooner.' },
        { title: 'Next time · sharper scoping', text: 'The solution is generic across museums. I’d define a specific use case so functionality fits that environment.' },
      ] },
    ],
  },

  // ─────────────────────────────── H&R BLOCK ───────────────────────────────
  {
    slug: 'hr-block-redesign',
    client: 'H&R Block Canada',
    year: '2024',
    discipline: 'Website · Design system',
    title: 'Elevating the H&R Block website experience',
    short: 'A mobile-first IA and modular block system so filers find the right path — and marketing can ship pages.',
    summary:
      'H&R Block’s site struggled with complex navigation, weak mobile performance, and no personalization. I led the redesign: a simpler IA, a modular content-block system, and new tools like a tax calculator and office locator.',
    facts: [
      { label: 'Role', value: 'Lead Product Designer' },
      { label: 'Timeline', value: '2 months' },
      { label: 'Team', value: '1 designer, 1 PM, 1 developer' },
      { label: 'Platform', value: 'Responsive web' },
    ],
    palette: { c1: '#EFFBC9', c2: '#D8F27A', c3: '#8FD14F', c4: '#14AA40' },
    stage: 'hrblock',
    blocks: [
      { type: 'section', id: 'overview', title: 'Overview' },
      { type: 'lead', text: 'Individual filers, small business owners, and the self-employed were all hitting friction on a site with ==complex navigation and a weak mobile experience.==' },
      { type: 'bullets', items: [
        'Simplify navigation and improve usability.',
        'Optimize the mobile experience.',
        'Introduce interactive tools and personalized content to drive engagement and conversions.',
      ] },
      { type: 'gallery', cols: 2, images: [
        { src: '/work/hrblock/old-1.webp', alt: 'Previous H&R Block site, desktop' },
        { src: '/work/hrblock/old-2.webp', alt: 'Previous H&R Block site, mobile' },
      ], caption: 'The previous site.' },

      { type: 'section', id: 'research', title: 'Discovery & research' },
      { type: 'p', text: 'I combined stakeholder interviews, a UX audit, analytics, and competitor analysis (TurboTax, Wealthsimple).' },
      { type: 'stats', items: [
        { value: '58%', label: 'of sessions came from mobile' },
        { value: '−40%', label: 'less time on site for mobile users' },
        { value: '5', label: 'IA groups replacing tangled funnels' },
      ] },
      { type: 'quote', text: 'The mobile site is frustrating to use, especially for finding information quickly.', by: 'Stakeholder interview' },
      { type: 'hmw', text: 'How might we create a seamless, mobile-optimized platform that caters to the diverse needs of H&R Block’s users while driving engagement and conversions?' },
      { type: 'list', cols: 2, items: [
        { title: 'Navigation was organized around content, not jobs', text: 'Multiple content funnels made it hard to reach the end goal — ==file taxes.==' },
        { title: 'Mobile was failing Gen-Z filers', text: 'Office Locator and basic info were painful on phones, exactly where new filers live.' },
        { title: 'Labels and CTAs were confusing', text: 'With very similar offerings, customers lost track of which option they were signing up for.' },
        { title: 'Marketing needed flexibility', text: 'A modular system would let marketing spin up campaign pages without breaking structure.' },
      ] },

      { type: 'section', id: 'ia', title: 'Information architecture' },
      { type: 'p', text: 'The new IA removed clutter and created a streamlined hierarchy in five groups: **Taxes** (every path to file), **Resources** (calculator, articles, support), **About**, **Other areas of focus**, and **Standalone pages** for campaigns.' },
      { type: 'image', src: '/work/hrblock/ia.webp', alt: 'Redesigned information architecture', wide: true },

      { type: 'section', id: 'design', title: 'Design' },
      { type: 'list', numbered: true, cols: 2, items: [
        { title: 'Content review & planning', text: 'A collaborative review set the essential blocks and features, and where modular blocks could support long-term goals.' },
        { title: 'Insights + brand guidelines', text: 'H&R Block’s guidelines shaped the design system for visual and functional consistency.' },
        { title: 'Content block development', text: 'Modular blocks became the backbone — flexible for core pages and campaigns alike.' },
        { title: 'Mid-fidelity first', text: 'On a tight timeline, mid-fi kept focus on content and hierarchy while iterating fast.' },
      ] },
      { type: 'image', src: '/work/hrblock/blocks.webp', alt: 'Modular content block system', caption: 'The modular content-block design system.' },
      { type: 'image', src: '/work/hrblock/midfi.webp', alt: 'Mid-fidelity designs' },
      { type: 'image', src: '/work/hrblock/hifi.webp', alt: 'High-fidelity page designs', wide: true, caption: 'High-fidelity designs.' },

      { type: 'section', id: 'features', title: 'New features' },
      { type: 'p', text: 'The **Tax Calculator** and **Office Locator** were designed from scratch to tackle the biggest pain points from research.' },
      { type: 'tabs', label: 'Features', items: [
        { label: 'Office locator', src: '/work/hrblock/feature-1.webp', alt: 'Office locator with map', text: 'Search, filter, or tap Nearby — open hours and booking right on each result.' },
        { label: 'Tax calculator', src: '/work/hrblock/feature-2.webp', alt: 'Canadian income tax calculator', text: 'A simple calculator for a rough estimate of what you’ll get back or owe, with provincial variants.' },
      ] },

      { type: 'section', id: 'learnings', title: 'Learnings' },
      { type: 'list', cols: 2, items: [
        { title: 'Timelines demand prioritization', text: 'Mid-fidelity designs enabled faster iteration without sacrificing functionality.' },
        { title: 'Flexible content management is key', text: 'The modular system let marketing ship campaign pages while staying consistent.' },
        { title: 'Clear copy guides users', text: 'People move forward when copy makes every option obvious.' },
        { title: 'Collaboration is critical', text: 'Close coordination kept business and user needs aligned.' },
      ] },
    ],
  },

  // ──────────────────────────────── LONGMONT ────────────────────────────────
  {
    slug: 'longmont-web-design',
    client: 'City of Longmont, CO',
    year: '2024',
    discipline: 'Website · Civic',
    title: 'Redesigning the City of Longmont website',
    short: 'A centrally-managed, accessible city site where residents can actually find services.',
    summary:
      'Longmont’s site was failing residents, businesses, and visitors with outdated navigation, inconsistent content, and accessibility gaps. I led UX for a redesign built on research, card sorting, and flexible templates.',
    facts: [
      { label: 'Role', value: 'Lead UX Designer' },
      { label: 'Timeline', value: '4 months' },
      { label: 'Team', value: '1 designer, 1 PM, 1 developer' },
      { label: 'Status', value: 'Live' },
    ],
    palette: { c1: '#E7EEF6', c2: '#BFD3EA', c3: '#8FB0D6', c4: '#E07A4F' },
    stage: 'longmont',
    blocks: [
      { type: 'section', id: 'overview', title: 'Overview' },
      { type: 'lead', text: 'Residents, businesses, visitors, and city staff struggled to ==find and use important information== because of complex navigation, inconsistent content, and accessibility issues.' },
      { type: 'p', text: 'The redesign focused on a user-friendly, accessible platform aligned with the city’s goals: operational efficiency, community engagement, and better services for everyone.' },
      { type: 'gallery', cols: 2, images: [
        { src: '/work/longmont/old-1.webp', alt: 'Old Longmont website, desktop' },
        { src: '/work/longmont/old-2.webp', alt: 'Old Longmont website, mobile' },
      ], caption: 'The old website.' },
      { type: 'hmw', text: 'How might we create a more intuitive, accessible platform that meets the diverse needs of all stakeholders, ensuring efficient service delivery and community engagement?' },

      { type: 'section', id: 'research', title: 'Discovery & research' },
      { type: 'p', text: 'Stakeholder interviews, usability testing of the live site, Google Analytics, Hotjar, and a municipal competitor analysis.' },
      { type: 'stats', items: [
        { value: '57%', label: 'struggled with navigation in testing' },
        { value: '24%', label: 'reported inconsistent content' },
        { value: '−40%', label: 'mobile retention vs. desktop' },
      ] },
      { type: 'list', cols: 3, items: [
        { title: 'Improve navigation', text: 'Clear, well-labeled pathways are essential to reducing frustration.' },
        { title: 'Responsiveness is key', text: 'Cross-platform design is critical for retention and accessibility.' },
        { title: 'Organize content', text: 'Better categorization, supported by design, improves discoverability.' },
      ] },

      { type: 'section', id: 'concepts', title: 'Creative concepts' },
      { type: 'p', text: '**Concept A** was vibrant and modern, blending community spirit with heritage. **Concept B** was clean and accessible, with softer tones. Drag to compare:' },
      { type: 'compare', before: { src: '/work/longmont/concept-a.webp', label: 'Concept A' }, after: { src: '/work/longmont/concept-b.webp', label: 'Concept B' } },
      { type: 'p', text: 'The final design ==combined A’s vibrancy with B’s simplicity==, balancing usability, inclusivity, and Longmont’s identity.' },
      { type: 'image', src: '/work/longmont/concept-final.webp', alt: 'Final combined concept', wide: true },

      { type: 'section', id: 'ia', title: 'Card sorting & IA' },
      { type: 'p', text: 'A card sort with the Public Information Team aligned the structure with how city employees cluster departments — supporting ==their role as first point of contact for citizens.==' },
      { type: 'p', text: 'We developed two systems: decentralized ownership (A) and centralized management (B). **System B** won: a single content source, flexible taxonomy-based navigation, no duplication, and easy reassignment via tags — so Communications can keep everything consistent.' },
      { type: 'gallery', cols: 2, images: [
        { src: '/work/longmont/system-a.webp', alt: 'System A, decentralized' },
        { src: '/work/longmont/system-b.webp', alt: 'System B, centralized' },
      ] },
      { type: 'image', src: '/work/longmont/ia.webp', alt: 'Finalised information architecture', wide: true, caption: 'Finalised information architecture.' },

      { type: 'section', id: 'design', title: 'Designing the solution' },
      { type: 'p', text: 'Wireframes prioritized critical services — bill pay, registrations, events — around simplicity, content priority, consistency, ADA accessibility, and mobile-first design.' },
      { type: 'image', src: '/work/longmont/wireframes.webp', alt: 'Wireframes', wide: true },
      { type: 'p', text: '**Flexible templates** gave key content types a consistent frame, while **modular blocks** let the Longmont team build pages for different services and campaigns without compromising design integrity.' },
      { type: 'image', src: '/work/longmont/hifi-2.webp', alt: 'High-fidelity designs and modular blocks', tint: true },

      { type: 'section', id: 'learnings', title: 'Learnings' },
      { type: 'list', cols: 2, items: [
        { title: 'Flexibility in content management', text: 'Templates plus modules gave the team freedom without losing consistency.' },
        { title: 'Balance structure and customization', text: 'Fixed elements kept uniformity; modular blocks allowed customization.' },
        { title: 'Accessibility from the start', text: 'ADA checks from wireframes through QA saved time and kept the site inclusive.' },
        { title: 'Design ↔ dev collaboration', text: 'A Figma-based handoff and regular syncs enabled real-time problem solving.' },
      ] },
    ],
  },
];

export const otherProjects = [
  { name: 'Topshelf Hockey', kind: 'App design', year: '2024', href: 'https://thetopshelfhockey.ca/', img: '/work/other/topshelf.webp', palette: { c1: '#EAF2FB', c2: '#C9DDF2', c3: '#9CC0E6', c4: '#5B8FD1' } },
  { name: 'Huddl', kind: 'Web app', year: '2024', href: 'https://huddl.app/', img: '/work/other/huddl.webp', palette: { c1: '#C9B8FF', c2: '#8E73F2', c3: '#5B3FD4', c4: '#F5A86B' } },
];

export const experience = [
  { when: 'Now', role: 'Master of Information, UX Design', org: 'University of Toronto', text: 'Back in Toronto after Calgary, focusing on bridging data-backed logic and impactful interaction. Open to full-time and contract roles.' },
  { when: '2024 — 2025', role: 'Product Designer', org: 'Motiv Digital', text: 'Led design direction and strategy for a range of products inside a Calgary venture studio.' },
  { when: '2021 — 2023', role: 'Product & Marketing Designer', org: 'CreditBook', text: 'Led product and marketing design for a fintech suite, cutting loan disbursement time by 70%.' },
  { when: '2020 — 2021', role: 'Marketing Designer', org: 'FindMyAdventure', text: 'Led brand and marketing design across digital and print, lifting brand recall by 50%+.' },
];

export const links = {
  email: 'junaidahmedrana@gmail.com',
  linkedin: 'https://www.linkedin.com/in/junaidahmedrana/',
  resume: 'https://drive.google.com/file/d/1Xj41K9d2Z5ChxdRjAz0NRM0GQ2d2oxid/view?usp=drive_link',
};
