/**
 * Single source of truth for the whole portfolio.
 * Replace the placeholder copy, links and images below with your own details.
 * Nothing in the components needs to be edited to personalise the site.
 */

export type Tone = "ink" | "paper";

export type SculptureKind =
  | "portrait"
  | "robot"
  | "easel"
  | "city"
  | "windows"
  | "idcard"
  | "dashboard"
  | "phone";

export interface Chip {
  label: string;
  /** Horizontal offset from the chip field centre, in percent of its width. */
  x: number;
  /** Vertical offset from the chip field centre, in percent of its height. */
  y: number;
  /** Rotation in degrees. */
  rot: number;
  /** Hide on narrow portrait screens when the field gets crowded. */
  hideOnMobile?: boolean;
}

export interface CaseScreen {
  src: string;
  alt: string;
  title: string;
  text: string;
}

export interface CasePart {
  label: string;
  kind: "phone" | "wide";
  lead?: string;
  screens: CaseScreen[];
}

export interface CaseStudy {
  slug: string;
  tone: Tone;
  year: string;
  role: string;
  stack: string[];
  story: string[];
  /** Single 16:9-ish cover image for a standard case. */
  media?: { src: string; alt: string; ratio?: string };
  /** Optional hero images for a rich case (e.g. three phone screens). */
  cover?: { src: string; alt: string }[];
  /** Optional case sections with a series of annotated screens. */
  parts?: CasePart[];
}

export interface ProjectLink {
  label: string;
  href?: string;
  note?: string;
  previewImage?: string;
  case?: CaseStudy;
}

export interface Chapter {
  id: string;
  /** Big timeline heading, e.g. "2019 — 2021". */
  years: string;
  /** Compact label used in the bottom rail. */
  railYear: string;
  place: string;
  /** Text extruded on the circular stage (upper case is applied automatically). */
  title3d: string;
  role: string;
  about: string;
  work: string;
  extra?: string;
  stack: string[];
  did: string[];
  team?: string;
  links?: ProjectLink[];
  tone: Tone;
  sculpture: SculptureKind;
  chips: Chip[];
}

export interface RailStop {
  year: string;
  name: string;
}

export interface SocialLink {
  label: string;
  href: string;
  /** Short key used for the mobile header rules. */
  key: "photos" | "email" | "telegram" | "linkedin" | "instagram";
}

export interface PortfolioData {
  name: string;
  role: string;
  roleLead: string;
  roleEmphasis: string;
  introNote: string;
  startLabel: string;
  startYear: number;
  email: string;
  emailDisplay: string;
  contactThesis: string;
  url: string;
  description: string;
  socials: SocialLink[];
  chapters: Chapter[];
  contactChips: Chip[];
  rail: RailStop[];
  photos: { src: string; alt: string; width: number; height: number }[];
}

const ledgerModules: CasePart = {
  label: "iOS app",
  kind: "phone",
  screens: [
    {
      src: "/work/ledgerly/ios-home.jpg",
      alt: "Ledgerly on iOS: home screen with the total, chart, goal and accounts",
      title: "Home",
      text: "The screen has one focus: the total. Under it sits a single line showing how much changed since the last check-in. The chart is right below and can be scrubbed, followed by the goal and the accounts.",
    },
    {
      src: "/work/ledgerly/ios-checkin.jpg",
      alt: "Ledgerly on iOS: weekly check-in with a keypad",
      title: "Weekly check-in",
      text: "Once a week the app walks through accounts one card at a time. Type the new amount, add or subtract on the keypad, or tap “Same as before”. Balances can also be dictated or read from a bank screenshot.",
    },
    {
      src: "/work/ledgerly/ios-asset.jpg",
      alt: "Ledgerly on iOS: one account with its chart and history",
      title: "Account",
      text: "Every account gets its own page: the balance in its own currency, the same amount in the main currency, a chart and the history of updates. Debts work the same way: a credit card shows in red and is subtracted from the total.",
    },
    {
      src: "/work/ledgerly/ios-insights.jpg",
      alt: "Ledgerly on iOS: insights for the month",
      title: "Insights",
      text: "Each card answers one question: how much was added this month, how that compares with the average, and which currencies the money is held in.",
    },
  ],
};

const ledgerWeb: CasePart = {
  label: "Web",
  kind: "wide",
  lead: "The same product on a wide screen.",
  screens: [
    {
      src: "/work/ledgerly/web-overview.jpg",
      alt: "Ledgerly on the web: overview with the total, chart, goal and accounts",
      title: "Overview",
      text: "The total and the chart on the left, the goal and the accounts on the right.",
    },
    {
      src: "/work/ledgerly/web-assets.jpg",
      alt: "Ledgerly on the web: assets as a table grouped by purpose",
      title: "Assets",
      text: "Accounts as a table grouped by purpose: savings, everyday money, credit cards. The selected account opens on the right.",
    },
    {
      src: "/work/ledgerly/web-goals.jpg",
      alt: "Ledgerly on the web: savings goal with progress, plan and forecast",
      title: "Goals",
      text: "A savings goal with a plan and a forecast of when you reach it at the current pace.",
    },
    {
      src: "/work/ledgerly/web-cmdk.jpg",
      alt: "Ledgerly on the web: command palette over the overview",
      title: "Command palette",
      text: "⌘K updates a balance, starts a check-in or opens a report without touching the mouse.",
    },
  ],
};

export const portfolio: PortfolioData = {
  name: "Bhargavsinh",
  role: "Product designer",
  roleLead: "Product designer,",
  roleEmphasis: "ex-frontend developer.",
  introNote:
    "I spent almost a decade building interfaces for the web before moving into product design. Below are the places I worked, in order, from 2018 to now.",
  startLabel: "Start at 2018",
  startYear: 2018,
  email: "hello@bhargavsinh.dev",
  emailDisplay: "hello@bhargavsinh.dev",
  contactThesis: "If you want to talk, message me.",
  url: "https://bhargavsinh.dev",
  description:
    "Portfolio of Bhargavsinh, a product designer who spent almost a decade as a frontend developer. Now designing B2B products and design systems.",
  socials: [
    { label: "Photos", href: "/photos", key: "photos" },
    { label: "Email", href: "mailto:hello@bhargavsinh.dev", key: "email" },
    { label: "Telegram", href: "https://t.me/bhargavsinh", key: "telegram" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/bhargavsinh/", key: "linkedin" },
    { label: "Instagram", href: "https://www.instagram.com/bhargavsinh/", key: "instagram" },
  ],
  chapters: [
    {
      id: "studio-north",
      years: "2018 — 2019",
      railYear: "2018–19",
      place: "Studio North",
      title3d: "STUDIO NORTH",
      role: "Junior frontend developer",
      about: "A small digital studio building sites for culture and hospitality brands.",
      work: "My first job in the browser. Most sites were hand-written HTML, CSS and JavaScript, with a few built in Vue. Designers handed over layouts; I built them and kept refining until the page matched the idea. Several projects always ran at once, so I learned to plan my time early.",
      stack: ["HTML", "SCSS", "JavaScript", "jQuery", "Vue"],
      did: [
        "Built new layouts and kept legacy sites alive",
        "Worked directly with the design team",
        "Partnered with backend developers on CMS integrations",
        "Ran several projects in parallel, each with its own deadline",
        "Shipped my first projects in Vue",
      ],
      tone: "paper",
      sculpture: "robot",
      chips: [
        { label: "JavaScript", x: -38, y: -28, rot: -5 },
        { label: "Vue", x: 35, y: -30, rot: 18 },
        { label: "SCSS", x: -36, y: -8, rot: 7 },
        { label: "HTML", x: 21, y: 6, rot: -3 },
        { label: "GSAP", x: -21, y: -42, rot: -14, hideOnMobile: true },
      ],
    },
    {
      id: "frame-form",
      years: "2019 — 2021",
      railYear: "2019–21",
      place: "Frame & Form",
      title3d: "FRAME & FORM",
      role: "Frontend developer → team lead",
      about: "An interactive studio where every launch was an experiment in motion.",
      work: "A studio where every site was a playground. I joined as a frontend developer, later led a team of five, and shipped five motion-heavy launches in two years.",
      stack: ["Vue", "Nuxt", "GSAP", "Three.js", "Lenis", "TypeScript"],
      did: [
        "Close partnership with designers on experimental layouts",
        "Motion at the core: scroll scenes, transitions, generative graphics",
        "Balanced visual impact with usability and speed",
        "Profiled rendering so heavy pages stayed smooth",
        "Mentored juniors, then led a team of five",
      ],
      links: [
        {
          label: "Orbit Health",
          href: "https://example.com/orbit-health",
          note: "patient portal and design system",
          previewImage: "/work/orbit-health.jpg",
          case: {
            slug: "orbit-health",
            tone: "ink",
            year: "2020",
            role: "Frontend lead, four developers",
            stack: ["Next.js", "React", "TypeScript", "GSAP", "Storybook"],
            story: [
              "A patient portal with two jobs: make a stressful appointment feel simple, and give care teams one place to see everything.",
              "The team had four developers and a short runway. I split the work by complexity so the marketing pages and the product flows could move in parallel.",
              "We built a small block editor the content team still uses today. After that, new pages came together in hours rather than weeks.",
              "Charts animate in step with scroll position and respect reduced-motion settings. We profiled every scene and removed the bottlenecks one by one.",
            ],
            media: { src: "/work/orbit-health.jpg", alt: "Orbit Health patient portal shown on a laptop", ratio: "16 / 9" },
          },
        },
        {
          label: "Lumen Journal",
          href: "https://example.com/lumen-journal",
          note: "editorial platform with motion",
          previewImage: "/work/lumen-journal.jpg",
          case: {
            slug: "lumen-journal",
            tone: "paper",
            year: "2019",
            role: "Frontend developer",
            stack: ["Nuxt", "GSAP", "TypeScript", "SCSS"],
            story: [
              "An independent design journal that wanted every story to feel like its own small exhibit.",
              "Motion carries the reading rhythm: headlines uncover line by line, figures slide into place and marginal notes drift as you scroll.",
              "Most of the work went into keeping the type sharp and the animations calm on older phones. GSAP timelines run off a single ticker so nothing competes for frames.",
            ],
            media: { src: "/work/lumen-journal.jpg", alt: "Lumen Journal editorial home page", ratio: "16 / 9" },
          },
        },
        {
          label: "Arc Rail",
          href: "https://example.com/arc-rail",
          note: "wayfinding for a regional rail network",
          previewImage: "/work/arc-rail.jpg",
        },
      ],
      tone: "ink",
      sculpture: "easel",
      chips: [
        { label: "GSAP", x: -41, y: -25, rot: -8 },
        { label: "p5.js", x: 34, y: -29, rot: 10 },
        { label: "Nuxt", x: -43, y: -7, rot: 6 },
        { label: "Vue", x: -28, y: 8, rot: 3 },
        { label: "TypeScript", x: 37, y: 1, rot: -12 },
        { label: "Three.js", x: 20, y: -38, rot: 4, hideOnMobile: true },
        { label: "Lenis", x: 16, y: 10, rot: 8, hideOnMobile: true },
      ],
    },
    {
      id: "loop-mobility",
      years: "2021 — 2022",
      railYear: "2021–22",
      place: "Loop Mobility",
      title3d: "LOOP MOBILITY",
      role: "Frontend developer, Operator Tools",
      about: "A mobility platform for fleets. Dispatch, drivers and reporting in one place.",
      work: "I built dashboards, reports and forms and worked with the product designer every day. Then I began proposing changes to tables and hierarchy, not only building them. The team ran two-week sprints with daily stand-ups and weekly retros, so everyone knew where the product was going.",
      stack: ["React", "MobX", "TypeScript", "Styled Components", "Storybook", "Figma"],
      did: [
        "New operator features in React and MobX",
        "Dashboards, ride reports, tables and charts",
        "Multi-step forms, filters and role-based screens",
        "Moved legacy Angular views to React",
        "Estimated tasks and planned sprints with the team",
        "Worked with QA on every feature",
        "Proposed clearer hierarchy and table layouts",
      ],
      team: "5 devs · 2 QA · product designer · PM",
      tone: "paper",
      sculpture: "city",
      chips: [
        { label: "React", x: -37, y: -3, rot: -5 },
        { label: "MobX", x: -29, y: -24, rot: 4 },
        { label: "TypeScript", x: 10, y: -34, rot: 5 },
        { label: "Styled Components", x: 35, y: -23, rot: 6 },
        { label: "Figma", x: -26, y: 1, rot: 3, hideOnMobile: true },
        { label: "Storybook", x: 30, y: 0, rot: -6 },
      ],
    },
    {
      id: "independent",
      years: "2022 — 2023",
      railYear: "2022–23",
      place: "Independent",
      title3d: "INDEPENDENT",
      role: "Independent designer & developer",
      about: "Whole products on my own, from the first call to the final deploy.",
      work: "Clients came with an idea and I took it to production: structure, interface, code, and a CMS so they could run it themselves. For Harbor that meant Next.js with server rendering, tuned for load speed, and Strapi behind it, so the team adds companies, news and people without a developer.",
      stack: ["React", "Next.js", "TypeScript", "SCSS", "Strapi", "AWS"],
      did: [
        "Public website for the fund",
        "Admin panel on Strapi, so the team edits everything themselves",
        "Server rendering and load speed on Next.js",
        "Hosting on AWS and Vercel",
        "Whole cycle alone, from structure to deploy",
      ],
      links: [
        {
          label: "Harbor Ventures",
          href: "https://example.com/harbor-ventures",
          note: "early-stage fund backing climate and health tech",
          previewImage: "/work/harbor-ventures.jpg",
          case: {
            slug: "harbor-ventures",
            tone: "ink",
            year: "2022",
            role: "Design and development, solo",
            stack: ["Next.js", "React", "Strapi", "SCSS"],
            story: [
              "A website for an early-stage venture fund: what it backs, who is behind it, and a direct way for founders to get in touch.",
              "Built on Next.js with server rendering and tuned for load speed on modest connections.",
              "Strapi sits behind it. The fund's small team adds companies, news and people themselves, without waiting for a developer.",
            ],
            media: { src: "/work/harbor-ventures.jpg", alt: "Harbor Ventures website on a wide screen", ratio: "16 / 9" },
          },
        },
        {
          label: "Kinetic FC",
          note: "football club brand and match-day site on Vue and GSAP",
          previewImage: "/work/kinetic-fc.jpg",
        },
      ],
      tone: "ink",
      sculpture: "windows",
      chips: [
        { label: "React", x: -39, y: -14, rot: -7 },
        { label: "AWS", x: -29, y: 14, rot: 5 },
        { label: "Next.js", x: 9, y: -20, rot: 4 },
        { label: "TypeScript", x: 35, y: -23, rot: 6 },
        { label: "Strapi", x: -27, y: 9, rot: -4 },
        { label: "SCSS", x: 34, y: 6, rot: -8 },
      ],
    },
    {
      id: "veridian-labs",
      years: "2023 — 2025",
      railYear: "2023–25",
      place: "Veridian Labs",
      title3d: "VERIDIAN LABS",
      role: "Senior frontend developer",
      about: "Identity verification and anti-fraud tools for teams all over the world.",
      work: "Special projects, product pages, and the page builder the team now assembles reports from. I sat with designers before any of it was built, turning dense ideas into components that stayed in sync with Figma.",
      stack: ["React", "Next.js", "TypeScript", "SCSS", "Figma"],
      did: [
        "Planned layout, behaviour and usability with designers up front",
        "Turned complex visuals into maintainable components, UI kit in sync with Figma",
        "Built animation-heavy landings that still load fast",
        "Led two developers, reviewed their code and UI decisions",
      ],
      links: [
        {
          label: "Signal 2024",
          href: "https://example.com/signal-2024",
          note: "campaign site with a film",
          previewImage: "/work/signal-2024.jpg",
        },
        {
          label: "Trust Index",
          href: "https://example.com/trust-index",
          note: "research report and ranking",
          previewImage: "/work/trust-index.jpg",
          case: {
            slug: "trust-index",
            tone: "paper",
            year: "2024",
            role: "Design engineer",
            stack: ["Next.js", "TypeScript", "D3", "SCSS"],
            story: [
              "A yearly research report that ranks how different sectors handle identity checks and fraud.",
              "The ranking had to stay readable on a phone and still reward curiosity on a large screen. Each row opens into its sources and methodology.",
              "We shipped the whole report as static pages with a small amount of client-side charting, so it loads quickly and is easy to cite.",
            ],
            media: { src: "/work/trust-index.jpg", alt: "Trust Index research report with interactive ranking", ratio: "16 / 9" },
          },
        },
        {
          label: "SafePass",
          href: "https://example.com/safepass",
          note: "identity check onboarding flow",
          previewImage: "/work/safepass.jpg",
          case: {
            slug: "safepass",
            tone: "ink",
            year: "2023",
            role: "Frontend developer",
            stack: ["React", "TypeScript", "SCSS", "Storybook"],
            story: [
              "SafePass is the first step of an identity check: a short, calm flow that asks for a document, a selfie and a few details.",
              "We tested every screen with people who had never used a verification product before. The biggest win was showing progress honestly and explaining what happens next.",
              "The flow was built as a set of small components with every state documented in Storybook, then reused across three products.",
            ],
            media: { src: "/work/safepass.jpg", alt: "SafePass identity onboarding flow on a phone", ratio: "16 / 9" },
          },
        },
        {
          label: "The Brief",
          href: "https://example.com/the-brief",
          note: "compliance editorial hub",
        },
        {
          label: "Fraud Atlas",
          href: "https://example.com/fraud-atlas",
          note: "story of how scams work",
          previewImage: "/work/fraud-atlas.jpg",
          case: {
            slug: "fraud-atlas",
            tone: "paper",
            year: "2024",
            role: "Frontend developer & motion",
            stack: ["Next.js", "GSAP", "TypeScript", "SCSS"],
            story: [
              "An interactive long-read that maps the most common scam patterns and the psychology behind them.",
              "The story is told in chapters. Each chapter has a small interactive diagram that readers can pull apart before moving on.",
              "GSAP ScrollTrigger handles the pacing while the artwork stays as lightweight vector scenes, so the piece keeps its rhythm on mid-range laptops.",
            ],
            media: { src: "/work/fraud-atlas.jpg", alt: "Fraud Atlas interactive story on a laptop", ratio: "16 / 9" },
          },
        },
      ],
      tone: "paper",
      sculpture: "idcard",
      chips: [
        { label: "Figma", x: -39, y: -21, rot: -6 },
        { label: "SCSS", x: -38, y: -3, rot: 4 },
        { label: "React", x: -8, y: -25, rot: -3 },
        { label: "Next.js", x: 37, y: -15, rot: 15 },
        { label: "TypeScript", x: 29, y: 8, rot: -7 },
      ],
    },
    {
      id: "meridian-os",
      years: "2025 — 2026",
      railYear: "2025–26",
      place: "Meridian OS",
      title3d: "MERIDIAN OS",
      role: "Product / UI designer",
      about: "A B2B platform for real-estate investment teams.",
      work: "From information architecture down to components and the design system: reporting, dense tables, analytics. The screens are under NDA, so this chapter lives as a diagram rather than a gallery.",
      stack: ["Figma", "Storybook", "Claude Design", "Claude Code"],
      did: [
        "Requirements first-hand from the business, turned into design decisions",
        "Reporting dashboards, multi-column tables, analytical widgets",
        "Design system: components, patterns, visual language",
        "UX reviews of hierarchy, layout and flows",
        "Design critiques, presenting the reasoning in product terms",
        "Working in Figma, and mostly in Claude Design and Claude Code",
      ],
      tone: "ink",
      sculpture: "dashboard",
      chips: [
        { label: "Claude", x: -41, y: -26, rot: 8 },
        { label: "Claude Design", x: -37, y: -3, rot: -5 },
        { label: "Figma", x: 30, y: -18, rot: 5 },
        { label: "Storybook", x: 21, y: 4, rot: -8 },
      ],
    },
    {
      id: "ledgerly",
      years: "2026 — now",
      railYear: "2026",
      place: "Ledgerly",
      title3d: "LEDGERLY",
      role: "Side project, with a friend",
      about: "A calm net-worth tracker for money in several currencies: every account adds up to one clear number.",
      work: "I am responsible for the design. I built the design system that the iOS app and the web version are built on, and I sweat the small moments that make a weekly check-in feel effortless.",
      stack: ["Figma", "Next.js", "TypeScript", "Supabase", "GSAP"],
      did: [
        "Product decisions and the structure of the app",
        "Design system for iOS and web",
        "Weekly check-in flow: keypad, voice and screenshots",
        "Home, assets, goals and insights screens",
        "Landing page",
      ],
      links: [
        {
          label: "Ledgerly",
          href: "https://example.com/ledgerly",
          note: "iOS app and web",
          previewImage: "/work/ledgerly-cover.jpg",
          case: {
            slug: "ledgerly",
            tone: "ink",
            year: "2026",
            role: "Product design",
            stack: ["Figma", "Next.js", "TypeScript", "Supabase"],
            story: [
              "A net-worth tracker for people who keep money in several currencies. You add your accounts, update the balances once a week and see one number: what you have in total.",
              "The iOS app is the main product. The web version came after it and follows the same structure.",
              "The design system uses flat, deep backgrounds and solid surfaces. Translucent glass is kept for the floating layer only. Numbers are set in an expanded display face, so the total reads at a glance.",
            ],
            cover: [
              {
                src: "/work/ledgerly/ios-home.jpg",
                alt: "Ledgerly on iOS: home screen with the total, chart, goal and accounts",
              },
              {
                src: "/work/ledgerly/ios-checkin.jpg",
                alt: "Ledgerly on iOS: weekly check-in with a keypad",
              },
              {
                src: "/work/ledgerly/ios-insights.jpg",
                alt: "Ledgerly on iOS: insights",
              },
            ],
            parts: [ledgerModules, ledgerWeb],
          },
        },
      ],
      tone: "paper",
      sculpture: "phone",
      chips: [
        { label: "Supabase", x: -36, y: -29, rot: -9 },
        { label: "TypeScript", x: -38, y: -7, rot: 3 },
        { label: "Next.js", x: 1, y: 2, rot: 7 },
        { label: "Figma", x: 36, y: -6, rot: -4 },
      ],
    },
  ],
  contactChips: [
    { label: "linkedin", x: -20, y: -14, rot: -3 },
    { label: "telegram", x: -35, y: 9, rot: 6 },
    { label: "mail", x: 15, y: 8, rot: -6 },
    { label: "instagram", x: 27, y: -11, rot: 4 },
  ],
  rail: [
    { year: "Hi", name: "Intro" },
    { year: "2018–19", name: "Studio North" },
    { year: "2019–21", name: "Frame & Form" },
    { year: "2021–22", name: "Loop Mobility" },
    { year: "2022–23", name: "Independent" },
    { year: "2023–25", name: "Veridian Labs" },
    { year: "2025–26", name: "Meridian OS" },
    { year: "2026", name: "Ledgerly" },
    { year: "Now", name: "Contact" },
  ],
  photos: [
    { src: "/work/lumen-journal.jpg", alt: "Editorial layout study", width: 1600, height: 900 },
    { src: "/work/harbor-ventures.jpg", alt: "Investment platform landing page", width: 1600, height: 900 },
    { src: "/work/kinetic-fc.jpg", alt: "Sports brand campaign art direction", width: 1600, height: 900 },
    { src: "/work/trust-index.jpg", alt: "Research report interface", width: 1600, height: 900 },
    { src: "/work/safepass.jpg", alt: "Identity onboarding concept", width: 1600, height: 900 },
    { src: "/work/fraud-atlas.jpg", alt: "Interactive story chapter artwork", width: 1600, height: 900 },
    { src: "/work/orbit-health.jpg", alt: "Patient portal dashboard", width: 1600, height: 900 },
    { src: "/work/ledgerly-cover.jpg", alt: "Ledgerly product overview", width: 1600, height: 900 },
  ],
};

/** Derived helpers ------------------------------------------------------- */

export const INTRO_INDEX = 0;
export const CONTACT_INDEX = portfolio.chapters.length + 1;
export const STOP_COUNT = portfolio.rail.length;

/** 3D title for every stop. */
export function getStopTitle(index: number): string {
  if (index === 0) return portfolio.name;
  if (index === CONTACT_INDEX) return portfolio.email;
  return portfolio.chapters[index - 1]?.title3d ?? "";
}

export function getStopTone(index: number): Tone {
  if (index === 0 || index === CONTACT_INDEX) return "ink";
  return portfolio.chapters[index - 1]?.tone ?? "ink";
}

export function getStopSculpture(index: number): SculptureKind {
  if (index === 0 || index === CONTACT_INDEX) return "portrait";
  return portfolio.chapters[index - 1]?.sculpture ?? "portrait";
}

export interface IndexedCase {
  link: ProjectLink;
  caseStudy: CaseStudy;
  chapterIndex: number;
}

/** Flat list of every project with a case sheet, in timeline order. */
export const ALL_CASES: IndexedCase[] = portfolio.chapters.flatMap((chapter, chapterIndex) =>
  (chapter.links ?? [])
    .filter((link): link is ProjectLink & { case: CaseStudy } => Boolean(link.case))
    .map((link) => ({ link, caseStudy: link.case, chapterIndex })),
);
