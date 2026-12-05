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
  placeholder: string;
  home: HomePlacement | null;
};

const homepageBlurb =
  "TODO(aniket): This page only repeats the homepage blurb. Write what you did, what shipped, and what a client should know.";

const featuredImage = {
  width: 1284,
  height: 738
};

export const projects: Project[] = [
  {
    slug: "pit-wall",
    title: "Pit Wall",
    // draft: needs Aniket review
    summary:
      "I built Pit Wall, a Formula 1 decision dashboard. A script refreshes the latest completed-race snapshots from the live APIs.",
    // draft: needs Aniket review
    labels: "Vite 7 - React 19 - TypeScript - bun - Tailwind v4 - shadcn/ui - Recharts - TanStack Query - Convex",
    image: {
      src: "/assets/images/Pit_Wall.webp",
      alt: "Pit Wall, the Formula 1 dashboard",
      ...featuredImage
    },
    githubUrl: null,
    githubLabel: null,
    liveUrl: "https://f1.aniketarora.be",
    liveLabel: "Pit Wall, the Formula 1 site",
    // draft: needs Aniket review
    placeholder: "The site is live at f1.aniketarora.be.",
    home: {
      group: "featured",
      layout: "Left",
      imageClass: "c-project__img--pitwall"
    }
  },
  {
    slug: "office-of-the-future",
    title: "Office Of The Future - ML6",
    summary:
      "This project was made with the company ML6. My team and I had to look at how we could make their office 'Future Proof'.",
    labels: "Chart.js - Google Cloud - OpenCV - Flask",
    image: {
      src: "/assets/images/Office_Of_The_Future.webp",
      alt: "Office of the Future project interface preview",
      ...featuredImage
    },
    githubUrl: "https://github.com/StijnVandendriessche1/MCT-S4-Project-III",
    githubLabel: "View Office Of The Future project on GitHub",
    liveUrl: null,
    liveLabel: null,
    placeholder: homepageBlurb,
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
    image: {
      src: "/assets/images/Snek.webp",
      alt: "Snek exergame interface preview",
      ...featuredImage
    },
    githubUrl: null,
    githubLabel: null,
    liveUrl: null,
    liveLabel: null,
    placeholder: homepageBlurb,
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
    image: {
      src: "/assets/images/Krypto.webp",
      alt: "Krypto cryptocurrency charting interface preview",
      ...featuredImage
    },
    githubUrl: "https://github.com/AniketArora/Krypto-CreateIII",
    githubLabel: "View Krypto project on GitHub",
    liveUrl: null,
    liveLabel: null,
    placeholder: homepageBlurb,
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
      "A personalized fitness assistant using AI agents to suggest exercises and recipes based on user preferences.",
    labels: "Python - LangChain - PyTorch - OpenAI API",
    image: null,
    githubUrl: null,
    githubLabel: null,
    liveUrl: null,
    liveLabel: null,
    placeholder: homepageBlurb,
    home: { group: "other" }
  },
  {
    slug: "point",
    title: "Point",
    summary: "A POS system where you can manage stock, make payments, and order.",
    labels: "Flutter",
    image: null,
    githubUrl: "https://github.com/AniketArora/Point",
    githubLabel: "View Point project on GitHub",
    liveUrl: null,
    liveLabel: null,
    placeholder: homepageBlurb,
    home: { group: "other" }
  },
  {
    slug: "quiz",
    title: "Quiz",
    summary:
      "A .NET site where you can play a quiz with friends. Includes a full auto-generated controller & repo.",
    labels: "C# - .NET Core",
    image: null,
    githubUrl: "https://github.com/AniketArora/Project-Quiz-Backend",
    githubLabel: "View Quiz project on GitHub",
    liveUrl: null,
    liveLabel: null,
    placeholder: homepageBlurb,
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
    placeholder: homepageBlurb,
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
    placeholder: homepageBlurb,
    home: { group: "other" }
  },
  {
    slug: "portfolio",
    title: "Portfolio",
    summary: "My portfolio website that you are currently on.",
    labels: "Adobe XD - Web",
    image: null,
    githubUrl: "https://github.com/AniketArora/Portfolio",
    githubLabel: "View Portfolio project on GitHub",
    liveUrl: null,
    liveLabel: null,
    placeholder: homepageBlurb,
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
    placeholder: homepageBlurb,
    home: { group: "other" }
  },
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
