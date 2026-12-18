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

const sonarPlay: CaseStudy = {
  slug: "sonarplay",
  tone: "ink",
  year: "2025",
  role: "Frontend Developer",
  stack: [
    "React.js",
    "React Native",
    "JavaScript (ES6+)",
    "REST APIs",
    "Razorpay",
    "Stripe",
    "Google Play Billing",
  ],
  story: [
    "Cross-platform audiobook & audio streaming app (React.js, React Native).",
    "Audiobook discovery, book details, and subscription flows.",
    "REST APIs for content, user profiles, and subscription data.",
    "Payments via Razorpay, Stripe, and Google Play Billing.",
    "Audio playback, offline listening, reusable cross-platform components.",
  ],
};

const scamScan: CaseStudy = {
  slug: "scamscan",
  tone: "paper",
  year: "2024",
  role: "Frontend Developer",
  stack: ["React.js", "JavaScript (ES6+)", "HTML5", "CSS3", "REST APIs"],
  story: [
    "Fraud-monitoring dashboard for users, transactions, services, providers.",
    "Dynamic search, filtering, pagination on data-driven tables.",
    "REST APIs to retrieve and manage user, transaction, provider data.",
    "Add/edit workflows plus detailed user and transaction views.",
  ],
};

const crmApplication: CaseStudy = {
  slug: "crm-application",
  tone: "ink",
  year: "2024",
  role: "Frontend Developer",
  stack: ["React.js", "JavaScript (ES6+)", "HTML5", "CSS3", "REST APIs"],
  story: [
    "CRM frontend modules built with React.js and JavaScript.",
    "Reusable components for customer management, listings, forms, workflows.",
    "REST APIs to retrieve, display, and manage application data.",
    "Interactive forms, data tables, responsive UIs.",
    "Bug fixes and feature enhancements for better usability.",
  ],
};

const metaSociety: CaseStudy = {
  slug: "meta-society",
  tone: "paper",
  year: "2024",
  role: "Frontend Developer",
  stack: [
    "React.js",
    "React Native",
    "JavaScript",
    "HTML5",
    "CSS3",
    "REST APIs",
  ],
  story: [
    "Cross-platform society management app (React.js, React Native).",
    "Member management: family details, roles, contacts, registrations.",
    "Facility booking for amenities, events, community activities.",
    "Notifications, announcements, discussion forums, chat.",
    "Reusable components and responsive UI for web and mobile.",
  ],
};

export const portfolio: PortfolioData = {
  name: "Bhargav Dodiya",
  role: "Frontend Developer",
  roleLead: "Frontend Developer,",
  roleEmphasis: "React.js · React Native",
  introNote:
    "Frontend Developer with 3+ years of experience building responsive web and mobile apps with React.js, React Native, and JavaScript. Reusable components, REST APIs, state management, scalable UIs, performance optimization, and production-ready delivery.",
  startLabel: "Start at 2023",
  startYear: 2023,
  email: "bhargavsinhdodiya4@gmail.com",
  emailDisplay: "bhargavsinhdodiya4@gmail.com",
  contactThesis: "Let's talk — I'm open to work.",
  url: "https://bhargavdodiya.dev",
  description:
    "Portfolio of Bhargav Dodiya, a frontend developer with 3+ years of experience building responsive web and mobile applications using React.js and React Native.",
  socials: [
    {
      label: "Email",
      href: "mailto:bhargavsinhdodiya4@gmail.com",
      key: "email",
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/bhargavsinh-dodiya/",
      key: "linkedin",
    },
  ],
  chapters: [
    {
      id: "eleven-axis-services",
      years: "12/2024 – Present",
      railYear: "2024–Present",
      place: "11 Axis Services Pvt. Ltd.",
      title3d: "11 AXIS SERVICES",
      role: "Front-end Developer",
      about: "Ahmedabad, Gujarat · Front-end Developer · 12/2024 – Present",
      work: "Building responsive web and mobile apps with React.js and React Native.",
      stack: ["React.js", "React Native", "JavaScript", "REST APIs"],
      did: [
        "Responsive web + mobile apps with React.js, React Native, JavaScript.",
        "Reusable components and scalable UI architecture.",
        "REST APIs, third-party services, payment gateway integration.",
        "Responsive layouts; performance, usability, maintainability.",
        "Frontend troubleshooting with backend developers and designers.",
      ],
      team: "Frontend team",
      links: [
        {
          label: "SonarPlay",
          href: "https://example.com/sonarplay",
          note: "Audiobook & audio streaming platform",
          case: sonarPlay,
        },
        {
          label: "ScamScan",
          href: "https://example.com/scamscan",
          note: "Fraud detection & monitoring dashboard",
          case: scamScan,
        },
      ],
      tone: "paper",
      sculpture: "phone",
      chips: [
        { label: "React.js", x: -40, y: -15, rot: -8 },
        { label: "React Native", x: -30, y: 12, rot: 6 },
        { label: "JavaScript", x: 8, y: -32, rot: 4 },
        { label: "Razorpay", x: 38, y: -18, rot: 7 },
        { label: "Stripe", x: 30, y: 8, rot: -5 },
        { label: "REST APIs", x: -32, y: -42, rot: -12, hideOnMobile: true },
      ],
    },
    {
      id: "centillion-softech",
      years: "06/2023 – 10/2024",
      railYear: "2023–24",
      place: "Centillion Softech Pvt. Ltd.",
      title3d: "CENTILLION SOFTECH",
      role: "React Developer",
      about: "Ahmedabad, Gujarat · React Developer · 06/2023 – 10/2024",
      work: "Built responsive web apps with React.js, JavaScript, HTML5, and CSS3.",
      stack: ["React.js", "JavaScript", "HTML5", "CSS3", "REST APIs"],
      did: [
        "Responsive, interactive web apps with React.js, JavaScript, HTML5, CSS3.",
        "Reusable React components and dynamic UIs.",
        "REST APIs for data-driven application functionality.",
        "CRM and HRM frontend modules.",
        "Usability improvements, bug fixes, feature maintenance.",
      ],
      team: "Frontend team",
      links: [
        {
          label: "CRM Application",
          href: "https://example.com/crm-application",
          note: "Customer relationship management frontend modules",
          case: crmApplication,
        },
        {
          label: "Meta Society",
          href: "https://example.com/meta-society",
          note: "Society management application",
          case: metaSociety,
        },
      ],
      tone: "ink",
      sculpture: "city",
      chips: [
        { label: "React.js", x: -38, y: -14, rot: -7 },
        { label: "JavaScript", x: -28, y: 14, rot: 5 },
        { label: "HTML5", x: 10, y: -30, rot: 4 },
        { label: "CSS3", x: 36, y: -20, rot: 6 },
        { label: "REST APIs", x: -30, y: -40, rot: -10, hideOnMobile: true },
      ],
    },
  ],
  contactChips: [
    { label: "linkedin", x: -20, y: -14, rot: -3 },
    { label: "mail", x: 15, y: 8, rot: -6 },
  ],
  rail: [
    { year: "Hi", name: "Intro" },
    { year: "2024–Present", name: "11 Axis Services" },
    { year: "2023–24", name: "Centillion Softech" },
    { year: "Now", name: "Contact" },
  ],
  photos: [
    {
      src: "/work/orbit-health.jpg",
      alt: "Patient portal dashboard",
      width: 1600,
      height: 900,
    },
    {
      src: "/work/harbor-ventures.jpg",
      alt: "Investment platform landing page",
      width: 1600,
      height: 900,
    },
    {
      src: "/work/trust-index.jpg",
      alt: "Research report interface",
      width: 1600,
      height: 900,
    },
    {
      src: "/work/safepass.jpg",
      alt: "Identity onboarding concept",
      width: 1600,
      height: 900,
    },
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
export const ALL_CASES: IndexedCase[] = portfolio.chapters.flatMap(
  (chapter, chapterIndex) =>
    (chapter.links ?? [])
      .filter((link): link is ProjectLink & { case: CaseStudy } =>
        Boolean(link.case),
      )
      .map((link) => ({ link, caseStudy: link.case, chapterIndex })),
);
