/**
 * Exact copy for the aniketarora.be refresh.
 * Source of truth alongside refresh/spec.md and refresh/mockups/index.html.
 *
 * Cleared by Aniket: the three hero figures, the ETL speed-up, and the
 * client slot "Energy & Utilities". Findings stay a placeholder plus
 * a TODO(aniket). Do not invent any other figure or client.
 *
 * The X handle is @AniketArora_1 everywhere, including metadata.
 * @Anipoes is retired and must not appear.
 */

export const placeholders = {
  figure: "[figure — pending OK]",
  client: "[client — pending OK]",
  findings: "[findings — pending OK]",
  figureCaption: "From the resume. Shown once cleared.",
} as const;

export const site = {
  name: "Aniket Arora",
  title: "Aniket Arora · Senior Data Scientist, AI agents and forecasting",
  description:
    "Senior Data Scientist at IBM Consulting in Brussels. I build and test AI agents and forecasting models.",
  positioning:
    "Senior Data Scientist at IBM Consulting in Brussels. I build and test AI agents and forecasting models.",
  url: "https://aniketarora.be",
  urlLabel: "aniketarora.be",
  email: "arora.aniket@hotmail.com",
  resumeHref: "/resume",
  updated: "Nov 2026",
  copyright: "© 2026 Aniket Arora",
  locale: "en",
  ogImage: "/og-image.webp",
  twitter: {
    card: "summary_large_image",
    site: "@AniketArora_1",
    creator: "@AniketArora_1",
  },
  sameAs: [
    "https://www.linkedin.com/in/aniket-arora/",
    "https://github.com/AniketArora",
    "https://x.com/AniketArora_1",
  ],
  jsonLd: {
    jobTitle: "Senior Data Scientist",
    worksFor: "IBM Consulting",
  },
} as const;

export const actions = {
  email: "Email me",
  resume: "Resume (PDF)",
  resumeFull: "Full resume (PDF)",
  cookieReject: "Reject",
  cookieAccept: "Accept",
  cookieSettings: "Cookie settings",
  // draft: needs Aniket review
  cookieCopy: "I load Vercel Analytics and Speed Insights only if you accept.",
  skipToContent: "Skip to content",
  openMenu: "Open menu",
  readCaseStudy: "Read case study",
  hideCaseStudy: "Hide case study",
} as const;

export const social = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/aniket-arora/", short: "in/aniket-arora" },
  { label: "GitHub", href: "https://github.com/AniketArora", short: "AniketArora" },
  { label: "X", href: "https://x.com/AniketArora_1", short: "@AniketArora_1" },
] as const;

export const nav = [
  { id: "now", label: "Now", href: "#now" },
  { id: "work", label: "Work", href: "#work" },
  { id: "experience", label: "Experience", href: "#experience" },
  { id: "projects", label: "Projects", href: "#projects" },
  { id: "contact", label: "Contact", href: "#contact" },
] as const;

/** Key figures. Values stay as placeholders until Aniket signs them off. */
export const figures = [
  {
    id: "extraction",
    label: "Data extraction, before and after",
    labelMobile: "Data extraction",
    value: "Document extraction 3-5x faster (from 60+ minutes to 10-15 minutes).",
    caption: "",
  },
  {
    id: "incidents",
    label: "Incidents resolved per month",
    labelMobile: "Incidents per month",
    value: "About 200 incidents a month.",
    caption: "",
  },
  {
    id: "hackathon",
    label: "Hackathon result, 2025",
    labelMobile: "Hackathon, 2025",
    value: "3rd place, 2025 Government Client Hackathon.",
    caption: "",
  },
] as const;

export const now = {
  heading: "Now",
  dek: "Updated Nov 2026",
  /** The Role row is hidden on mobile (the hero already states it). */
  hideOnMobile: ["role"],
  rows: [
    {
      id: "role",
      label: "Role",
      value: "Senior Data Scientist at IBM Consulting, Brussels, since Jan 2025.",
    },
    {
      id: "building",
      label: "Building",
      value:
        "AI agents and forecasting models, and the tests that check them before they ship.",
    },
    {
      id: "side-project",
      label: "Side project",
      value: "Pit Wall, a live analysis dashboard for the 2026 Formula 1 season.",
    },
    {
      id: "teaching",
      label: "Teaching",
      value:
        "Guest lecture at Howest on RAG, AI agents and responsible AI, 2025.",
    },
  ],
} as const;

export const work = {
  heading: "Work",
  dek: "What I do at IBM Consulting.",
  pendingLabel: {
    client: "Client and outcome",
    figure: "Speed-up",
  },
  tabs: [
    {
      id: "agents",
      label: "Agents",
      lead:
        "I build agentic workflows with retrieval and test how they behave before people rely on them.",
      bullets: [
        "An agentic system for forecasting and scenario simulation.",
        "Retrieval-augmented generation (RAG) workflows.",
        "Testing agents before people rely on their answers.",
      ],
      stack: "Python · LangChain · IBM watsonx · OpenAI API",
      pending: { kind: "client" as const, value: "Energy & Utilities" },
    },
    {
      id: "forecasting",
      label: "Forecasting",
      lead:
        "Forecasting and predictive models that help a team decide what to act on first.",
      bullets: [
        "A forecasting model built with Prophet, across Snowflake and Azure.",
        "Predictive-maintenance models (XGBoost ensembles) that rank devices for intervention.",
        "Scenario analysis and simulation, supported by the agentic system.",
      ],
      stack: "Python · Prophet · XGBoost · Snowflake · Azure ML · Azure Data Factory",
      pending: { kind: "client" as const, value: "Energy & Utilities" },
    },
    {
      id: "etl",
      label: "ETL",
      lead: "A Python ETL foundation so every analysis starts from clean, validated data.",
      bullets: [
        "One place for type validation, duplicate and null handling, and merges.",
        "KPI pipelines on TimescaleDB with materialized views.",
        "uv, pre-commit and ruff so the code stays maintainable.",
      ],
      stack: "Python · Elasticsearch · Postgres · TimescaleDB · SQL",
      pending: {
        kind: "figure" as const,
        value: "Document extraction 3-5x faster (from 60+ minutes to 10-15 minutes).",
      },
    },
  ],
} as const;

export const experience = {
  heading: "Experience",
  dek: "Roles and education, newest first.",
  columns: ["Role", "Organisation", "Dates", "Location"],
  groups: [
    {
      id: "ibm",
      label: "IBM Consulting, Brussels",
      rows: [
        {
          role: "Senior Data Scientist",
          organisation: "IBM Consulting",
          dates: "Jan 2025 – present",
          datesMobile: "Jan 2025 – now",
          location: "Brussels",
        },
        {
          role: "Data Scientist",
          organisation: "IBM Consulting",
          dates: "Apr 2022 – Dec 2024",
          datesMobile: "Apr 2022 – Dec 2024",
          location: "Brussels",
        },
        {
          role: "Junior DevOps Engineer",
          organisation: "IBM Consulting",
          dates: "Sep 2021 – Apr 2022",
          datesMobile: "Sep 2021 – Apr 2022",
          location: "Brussels",
        },
        {
          role: "Automation intern",
          organisation: "IBM Consulting",
          dates: "Feb 2021 – Sep 2021",
          datesMobile: "Feb 2021 – Sep 2021",
          location: "Brussels",
        },
      ],
    },
    {
      id: "education",
      label: "Education",
      rows: [
        {
          role: "Bachelor, New Media & Communication Technology",
          roleMobile: "Bachelor NMCT, Howest",
          organisation: "Howest",
          dates: "2018 – 2021",
          datesMobile: "2018 – 2021",
          location: "Belgium",
        },
      ],
    },
  ],
} as const;

export const projects = {
  heading: "Projects",
  dek: "Things I built outside client work.",
  items: [
    {
      id: "pit-wall",
      title: "Pit Wall",
      badge: { text: "Live", variant: "outline" as const },
      summary: "Formula 1 decision dashboard.",
      meta: "2026 · Data product · F1 session analysis",
      metaMobile: "2026 · Data product",
      image: {
        light: "/assets/projects/pitwall-1440.jpg",
        dark: "/assets/projects/pitwall-1440-dark.jpg",
        alt: "Pit Wall briefing page for the Las Vegas Grand Prix, with a race forecast and championship context",
        width: 790,
        height: 494,
      },
      // draft: needs Aniket review
      question: "Where do the season standings, the calendar, and the latest session results sit together?",
      // draft: needs Aniket review
      questionMobile: "Where do the standings, the calendar, and the latest results sit together?",
      // draft: needs Aniket review
      built:
        "I built Pit Wall, a Formula 1 decision dashboard. The stack is Vite 7, React 19, TypeScript, bun, Tailwind v4, shadcn/ui, Recharts, TanStack Query, and Convex. A script refreshes the latest completed-race snapshots from the live APIs.",
      // draft: needs Aniket review
      builtMobile:
        "I built Pit Wall, a Formula 1 decision dashboard. A script refreshes the latest completed-race snapshots from the live APIs.",
      // draft: needs Aniket review
      result: "The site is live at f1.aniketarora.be.",
      // draft: needs Aniket review
      resultMobile: "The site is live at f1.aniketarora.be.",
      links: [
        { label: "Open Pit Wall", href: "https://f1.aniketarora.be", variant: "outline" as const },
      ],
    },
    {
      id: "speedboard",
      title: "Speedboard",
      badge: { text: "2019", variant: "neutral" as const },
      summary: "An electric longboard I built and rode.",
      meta: "Arduino · Raspberry Pi · Python · Flask · Socket.IO · MySQL",
      metaMobile: "Arduino · Raspberry Pi · Python · Flask",
      question: "Can I build an electric longboard from parts and ride it?",
      built:
        "An Arduino drives the motor controller. A Raspberry Pi runs a Flask and Socket.IO server that sends start, forward and reverse commands over serial, reads a Hall sensor and logs each command to MySQL. A web front end sends the commands.",
      builtMobile:
        "An Arduino drives the motor controller. A Raspberry Pi server sends start, forward and reverse over serial, reads a Hall sensor and logs each command.",
      result:
        "Built and ridden in 2019, and written up as a step-by-step guide on Instructables.",
      resultMobile: "Ridden in 2019 and written up on Instructables.",
      links: [
        {
          label: "Code on GitHub",
          href: "https://github.com/AniketArora/Speedboard",
          variant: "outline" as const,
        },
        {
          label: "Build guide",
          href: "https://www.instructables.com/Speedboard-Electric-Skateboard/",
          variant: "ghost" as const,
        },
      ],
    },
    {
      id: "go-or-python",
      title: "Go or Python for model serving",
      titleMobile: "Go or Python for serving",
      badge: { text: "2021", variant: "neutral" as const },
      summary: "Research project on MLOps at Howest.",
      meta: "Research project, Howest · Azure ML · TensorFlow · Go · Docker · Helm",
      metaMobile: "Azure ML · TensorFlow · Go · Docker · Helm",
      question: "When does Go make sense next to Python in an MLOps pipeline?",
      built:
        "An Azure ML pipeline that prepares data, trains, checks, registers and deploys a TensorFlow model, and the same model served from a Go API and a Python API, each in Docker and deployed with Helm.",
      result:
        "Code is public. The trained model is not included because I don't own it.",
      resultPending: placeholders.findings,
      links: [
        {
          label: "Code on GitHub",
          href: "https://github.com/AniketArora/Bemobile-ResearchProject",
          variant: "outline" as const,
        },
      ],
    },
  ],
} as const;

export const contact = {
  heading: "Contact",
  lead: "For work on AI agents, forecasting or data products, email me.",
  /** The Email row is hidden on mobile (the button already does that job). */
  hideEmailRowOnMobile: true,
  links: [
    { label: "Email", href: "mailto:arora.aniket@hotmail.com", short: "arora.aniket@hotmail.com" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/aniket-arora/", short: "in/aniket-arora" },
    { label: "GitHub", href: "https://github.com/AniketArora", short: "AniketArora" },
    { label: "X", href: "https://x.com/AniketArora_1", short: "@AniketArora_1" },
  ],
} as const;
