export type ProjectImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type HomePlacement =
  | {
      group: "featured";
      layout: "Left" | "Right";
      imageClass: string;
    }
  | {
      group: "other";
    };

export type Project = {
  slug: string;
  title: string;
  summary: string;
  labels: string;
  image: ProjectImage | null;
  githubUrl: string | null;
  githubLabel: string | null;
  liveUrl: string | null;
  liveLabel: string | null;
  question: string | null;
  built: string;
  result: string | null;
  pending: string | null;
  home: HomePlacement | null;
};

const pendingNote =
  "TODO(aniket): This page only repeats the homepage blurb. Write what you did, what shipped, and what a client should know.";

export const projects: Project[] = [
  {
    slug: "office-of-the-future",
    title: "Office Of The Future - ML6",
    summary:
      "This project was made with the company ML6. My team and I had to look at how we could make their office 'Future Proof'.",
    labels: "Chart.js - Google Cloud - OpenCV - Flask",
    image: null,
    githubUrl: "https://github.com/StijnVandendriessche1/MCT-S4-Project-III",
    githubLabel: "View Office Of The Future project on GitHub",
    liveUrl: null,
    liveLabel: null,
    question: null,
    // draft: needs Aniket review
    built:
      "This project was made with the company ML6. My team and I had to look at how we could make their office 'Future Proof'.",
    result: null,
    pending: pendingNote,
    home: {
      group: "featured",
      layout: "Right",
      imageClass: "c-project__img--ml6"
    }
  },
  {
    slug: "snek",
    title: "Snek - Exergame",
    summary:
      "The classic snake game made as an exergame. Children between 6 to 12 years need to move the snake around by pushing buttons placed on the ground.",
    labels: "Flask - SocketIO - Python",
    image: null,
    githubUrl: null,
    githubLabel: null,
    liveUrl: null,
    liveLabel: null,
    question: null,
    // draft: needs Aniket review
    built:
      "The classic snake game made as an exergame. Children between 6 to 12 years need to move the snake around by pushing buttons placed on the ground.",
    result: null,
    pending: pendingNote,
    home: {
      group: "featured",
      layout: "Left",
      imageClass: "c-project__img--Snek"
    }
  },
  {
    slug: "krypto",
    title: "Krypto - Cryptocurrency charts",
    summary:
      "A Webapp & App that visualizes the most popular cryptocurrencies at the moment. The goal was to make both projects look similar.",
    labels: "Xamarin - Chart.js - Coinbase API - Micro-interactions",
    image: null,
    githubUrl: "https://github.com/AniketArora/Krypto-CreateIII",
    githubLabel: "View Krypto project on GitHub",
    liveUrl: null,
    liveLabel: null,
    question: null,
    // draft: needs Aniket review
    built:
      "A web app and an app that visualize the most popular cryptocurrencies at the moment. The goal was to make both projects look similar.",
    result: null,
    pending: pendingNote,
    home: {
      group: "featured",
      layout: "Right",
      imageClass: "c-project__img--ml6"
    }
  },
  {
    slug: "apollo-fitness",
    title: "Apollo Fitness",
    summary:
      "A personalized fitness assistant (WIP) using AI agents to suggest exercises and recipes based on user preferences.",
    labels: "Python - LangChain - PyTorch - OpenAI API",
    image: null,
    githubUrl: "https://github.com/AniketArora",
    githubLabel: "View Fitness AI Agent project on GitHub",
    liveUrl: null,
    liveLabel: null,
    question: null,
    // draft: needs Aniket review
    built:
      "A personalized fitness assistant, still in progress, using AI agents to suggest exercises and recipes based on user preferences.",
    result: null,
    pending: pendingNote,
    home: { group: "other" }
  },
  {
    slug: "point",
    title: "Point",
    summary: "A POS system where you can manage stock, make payments, and order.",
    labels: "Flutter - Work In Progress",
    image: null,
    githubUrl: "https://github.com/AniketArora/Point",
    githubLabel: "View Point project on GitHub",
    liveUrl: null,
    liveLabel: null,
    question: null,
    // draft: needs Aniket review
    built: "A POS system where you can manage stock, make payments, and order.",
    result: null,
    pending: pendingNote,
    home: { group: "other" }
  },
  {
    slug: "quiz",
    title: "Quiz",
    summary:
      "A .NET site where you can play a quiz with friends. Includes a full auto-generated controller & repo.",
    labels: "C# - .NET Core - Work In Progress",
    image: null,
    githubUrl: "https://github.com/AniketArora/Project-Quiz-Backend",
    githubLabel: "View Quiz project on GitHub",
    liveUrl: null,
    liveLabel: null,
    question: null,
    // draft: needs Aniket review
    built:
      "A .NET site where you can play a quiz with friends. It includes a full auto-generated controller and repo. The repo is my backend project, and the database diagram is in the Documentation folder.",
    result: null,
    pending: pendingNote,
    home: { group: "other" }
  },
  {
    slug: "fake-news-database",
    title: "Fake News Database",
    summary: "A python server where you can connect clients to and see data.",
    labels: "Python - Threading - NumPy",
    image: null,
    githubUrl:
      "https://github.com/StijnVandendriessche1/project-2020-Aniket_Arora-Stijn_Vandendriessche",
    githubLabel: "View Fake news database project on GitHub",
    liveUrl: null,
    liveLabel: null,
    question: null,
    // draft: needs Aniket review
    built: "A Python server where you can connect clients and see data.",
    result: null,
    pending: pendingNote,
    home: { group: "other" }
  },
  {
    slug: "stadsbouwers",
    title: "Stadsbouwers",
    summary: "A website that I designed for a local builder.",
    labels: "Adobe XD",
    image: null,
    githubUrl: "https://github.com/Nobilus/Stadsbouwers",
    githubLabel: "View Stadsbouwers project on GitHub",
    liveUrl: null,
    liveLabel: null,
    question: null,
    // draft: needs Aniket review
    built:
      "A website that I designed for a local builder. The repo is that site, with pages for nieuwbouw, optoppen, staalframebouw, referenties, and contact.",
    result: null,
    pending: pendingNote,
    home: { group: "other" }
  },
  {
    slug: "portfolio",
    title: "Portfolio",
    summary: "My portfolio website that you are currently on.",
    labels: "Adobe XD - Web - Work In Progress",
    image: null,
    githubUrl: "https://github.com/AniketArora/Portfolio",
    githubLabel: "View Portfolio project on GitHub",
    liveUrl: null,
    liveLabel: null,
    question: null,
    // draft: needs Aniket review
    built: "My portfolio website, the one you are on. It is a Next.js site built with React and TypeScript.",
    result: null,
    pending: pendingNote,
    home: { group: "other" }
  },
  {
    slug: "daylight-app",
    title: "Daylight app",
    summary: "An assignment that I got for my course on User Interaction.",
    labels: "Web - Micro-interactions",
    image: null,
    githubUrl: null,
    githubLabel: null,
    liveUrl: null,
    liveLabel: null,
    question: null,
    // draft: needs Aniket review
    built: "An assignment that I got for my course on User Interaction.",
    result: null,
    pending: pendingNote,
    home: { group: "other" }
  },
  {
    slug: "pit-wall",
    title: "Pit Wall",
    summary: "Formula 1 decision dashboard.",
    // draft: needs Aniket review
    labels: "Vite 7, React 19, TypeScript, bun, Tailwind v4, shadcn/ui, Recharts, TanStack Query, Convex.",
    image: null,
    githubUrl: null,
    githubLabel: null,
    liveUrl: "https://f1.aniketarora.be",
    liveLabel: "Pit Wall, the Formula 1 site",
    // draft: needs Aniket review
    question: "Where do the season standings, the calendar, and the latest session results sit together?",
    // draft: needs Aniket review
    built:
      "I built Pit Wall, a Formula 1 decision dashboard. A script refreshes the latest completed-race snapshots from the live APIs.",
    // draft: needs Aniket review
    result: "The site is live at f1.aniketarora.be.",
    pending: null,
    home: null
  }
];

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug) ?? null;
}

export function featuredProjects() {
  return projects.filter(
    (project): project is Project & { home: Extract<HomePlacement, { group: "featured" }> } =>
      project.home?.group === "featured"
  );
}

export function otherProjects() {
  return projects.filter((project) => project.home?.group === "other");
}
