type ProjectImage = {
  src: string;
  alt: string;
};

export const projectGroups = [
  "Featured projects",
  "Enterprise case studies",
  "Earlier work"
] as const;

export const projectFields = ["Python", "Machine Learning", "Web", "Data", "Design", "Mobile"] as const;
export type ProjectField = (typeof projectFields)[number];

export type Project = {
  fields: ProjectField[];
  aliases?: string[];
  slug: string;
  title: string;
  group: (typeof projectGroups)[number];
  summary: string;
  labels: string;
  year?: string;
  image?: ProjectImage;
  githubUrl: string | null;
  liveUrl: string | null;
  sections: { title: string; body: string }[];
};

export const projects: Project[] = [
  {
    slug: "pit-wall",
    fields: ["Web", "Data"],
    aliases: ["F1", "Formula 1", "Formula One", "Spa", "race strategy"],
    title: "Pit Wall",
    group: "Featured projects",
    summary:
      "I built a Formula 1 dashboard to explore how pit stops, pace and tyre strategy shape a race result.",
    labels: "React, TypeScript, Recharts, TanStack Query, Convex, Vite, Tailwind CSS",
    image: {
      src: "/assets/images/Pit_Wall.webp",
      alt: "Pit Wall race briefing with links to the forecast, pace and strategy views"
    },
    githubUrl: null,
    liveUrl: "https://f1.aniketarora.be",
    sections: [
      {
        title: "Reading a race",
        body: "A driver can lose the lead in the pit lane and still be on course to win. To make sense of the running order, you need to see who has stopped, how many laps each set of tyres has covered and whether a driver is gaining time. I put the race briefing, pace analysis and strategy views in the same workspace."
      },
      {
        title: "Why snapshots?",
        body: "For a post-race comparison, the useful reference point is a completed race. I wrote a script to refresh the latest snapshot from the race APIs. That gives the charts a common reference while you switch views. The trade-off is freshness. A correction at the source needs another refresh before it appears in the snapshot."
      }
    ]
  },
  {
    slug: "apollo-fitness",
    fields: ["Python", "Machine Learning"],
    title: "Apollo Fitness",
    group: "Featured projects",
    summary:
      "A private prototype that uses AI agents to suggest workouts and meals based on personal preferences.",
    labels: "Python, LangChain, PyTorch, OpenAI API",
    year: "2024–present",
    githubUrl: null,
    liveUrl: null,
    sections: [
      {
        title: "Keeping the plan relevant",
        body: "A request for a workout leaves a lot unsaid. Someone training at home may have no weights, and a meal suggestion can miss a dietary preference. I built agent workflows that use individual preferences as context for both kinds of suggestions."
      },
      {
        title: "What I tested",
        body: "I demonstrated the prototype to a small group of testers. The preview here illustrates one part of that experience. Change the equipment and compare the alternatives for each movement. The examples are written in advance and run in your browser."
      }
    ]
  },
  {
    slug: "financial-forecasting",
    fields: ["Data", "Machine Learning"],
    title: "Financial forecasting",
    group: "Enterprise case studies",
    summary:
      "I support a financial forecasting model and contribute to an AI system for exploring alternative scenarios.",
    labels: "Prophet, Snowflake, Azure Machine Learning, Azure Data Factory",
    year: "2025–present",
    githubUrl: null,
    liveUrl: null,
    sections: [
      {
        title: "The planning question",
        body: "A forecast gives a planning team a starting point. The next question is often how the outlook would change if one assumption moved. That calls for a way to compare scenarios against the same starting point."
      },
      {
        title: "My contribution",
        body: "I support a time-series model built with Prophet and work across Snowflake, Azure Machine Learning and Azure Data Factory. I also contribute to the agent workflows for financial forecasting and simulation."
      },
      {
        title: "An illustrative scenario",
        body: "Suppose a planner wants to bring an expected cost forward by one quarter. The annual total might be unchanged while the monthly outlook shifts. Comparing the baseline and the revised series side by side makes that timing difference visible."
      }
    ]
  },
  {
    slug: "predictive-maintenance",
    fields: ["Data", "Machine Learning"],
    title: "Predictive maintenance",
    group: "Enterprise case studies",
    summary:
      "I used machine learning to help a maintenance team decide where to intervene across a fleet of several million devices.",
    labels: "XGBoost, ensemble learning, incident analysis",
    githubUrl: null,
    liveUrl: null,
    sections: [
      {
        title: "Choosing what to investigate",
        body: "The team had to decide which devices warranted attention first. At this scale, even a small share of the fleet could represent thousands of potential investigations."
      },
      {
        title: "From risk to action",
        body: "I led predictive maintenance analyses using XGBoost ensemble models. The results helped the team prioritise interventions more quickly. I worked with clients and partners to turn investigations into specific remediation plans."
      },
      {
        title: "A fleet-wide issue",
        body: "In a related investigation, I identified a vendor software issue affecting roughly half the fleet. I supported a patch that resolved the issue for about 99% of affected devices."
      }
    ]
  },
  {
    slug: "geospatial-analysis",
    fields: ["Data"],
    title: "Mapping network incidents",
    group: "Enterprise case studies",
    summary:
      "I used cell tower data to identify clusters of devices affected by telecom network issues.",
    labels: "Plotly, geospatial analysis, investigation notebooks",
    year: "2022–2024",
    githubUrl: null,
    liveUrl: null,
    sections: [
      {
        title: "One incident or many?",
        body: "A list of disconnected devices can look like a collection of separate faults. Seeing several reports around the same cell tower gives investigators a reason to check for a shared network problem."
      },
      {
        title: "Building the map",
        body: "I built the workflow from cell tower data through to interactive Plotly maps. The maps let the maintenance team see which devices clustered together and where to investigate next. A cluster is a clue, and the team still needs to confirm the cause."
      },
      {
        title: "Recurring investigations",
        body: "I also developed reusable notebooks for triage and root-cause analysis. A maintenance team of six to seven people adopted them for recurring investigations."
      }
    ]
  },
  {
    slug: "data-pipelines",
    fields: ["Python", "Data"],
    title: "Faster analytics pipelines",
    group: "Enterprise case studies",
    summary:
      "I built reusable Python pipelines that brought data extraction down from over an hour to 10–15 minutes.",
    labels: "Python, Elasticsearch, PostgreSQL, TimescaleDB, SQL",
    year: "2025",
    githubUrl: null,
    liveUrl: null,
    sections: [
      {
        title: "Repeated preparation",
        body: "Each investigation drew on data from Elasticsearch, PostgreSQL and TimescaleDB. Getting the data out could take more than an hour, and analysts still had to reconcile types, missing values and duplicate records before combining the results."
      },
      {
        title: "Shared checks",
        body: "I built a common Python workflow for extraction, cleaning, type validation and DataFrame merges. I also introduced uv, pre-commit and Ruff so the team could reproduce the environment and run the same code checks."
      },
      {
        title: "Time saved",
        body: "Extraction took 10–15 minutes. Across the full analysis cycle, the reusable workflow saved roughly two to three hours per cycle over a period of more than three months."
      },
      {
        title: "Faster reporting",
        body: "For operational KPIs, I used SQL and TimescaleDB materialized views to precompute results. Query runtimes fell from minutes to seconds, and reporting latency went from hours to about three minutes."
      }
    ]
  },
  {
    slug: "office-of-the-future",
    fields: ["Web", "Python", "Data", "Machine Learning"],
    title: "Office of the Future",
    group: "Earlier work",
    summary:
      "My team built a computer vision prototype for ML6 to study how people used the office.",
    labels: "OpenCV, Google Cloud, Flask, Chart.js",
    year: "2021",
    image: {
      src: "/assets/images/Office_Of_The_Future.webp",
      alt: "Office dashboard showing meeting room availability, coffee supply and dishwasher status"
    },
    githubUrl: "https://github.com/StijnVandendriessche1/MCT-S4-Project-III",
    liveUrl: null,
    sections: [
      {
        title: "Finding a free room",
        body: "In 2021, I worked on the occupancy analysis for a team prototype. An office manager might want to see how much a room gets used over time, while a colleague needs to know if it’s free right now. The dashboard put current room availability alongside historical charts."
      }
    ]
  },
  {
    slug: "snek",
    fields: ["Python", "Web"],
    title: "Snek",
    group: "Earlier work",
    summary:
      "A movement game for children aged six to twelve who steer a snake with floor buttons.",
    labels: "Python, Flask, Socket.IO",
    image: {
      src: "/assets/images/Snek.webp",
      alt: "Snek start screen with a single large play button"
    },
    githubUrl: null,
    liveUrl: null,
    sections: [
      {
        title: "The floor as a controller",
        body: "I adapted the familiar controls of Snake for physical play. Children move between buttons on the ground to turn the snake on screen. The project paired the floor controls with a Python server using Flask and Socket.IO."
      }
    ]
  },
  {
    slug: "krypto",
    fields: ["Mobile", "Data"],
    title: "Krypto",
    group: "Earlier work",
    summary: "Companion web and mobile apps for comparing cryptocurrency price charts.",
    labels: "Xamarin, Chart.js, Coinbase API",
    image: {
      src: "/assets/images/Krypto.webp",
      alt: "Krypto price charts above a list of additional currencies"
    },
    githubUrl: "https://github.com/AniketArora/Krypto-CreateIII",
    liveUrl: null,
    sections: [
      {
        title: "One chart language",
        body: "I wanted the same price movement to be easy to spot on a phone and in a browser. I used Coinbase data and paired each chart with the currency name, price and percentage change. The web view put the most popular currencies first, with more prices in a compact list."
      }
    ]
  },
  {
    slug: "point",
    fields: ["Mobile"],
    title: "Point",
    group: "Earlier work",
    summary: "A Flutter point-of-sale app for managing stock, orders and payments.",
    labels: "Flutter",
    githubUrl: "https://github.com/AniketArora/Point",
    liveUrl: null,
    sections: [
      {
        title: "At the counter",
        body: "I brought three connected tasks into one app. Staff can check what’s available, put together an order and take payment. The order ties the customer’s purchase to the items the shop keeps in stock."
      }
    ]
  },
  {
    slug: "quiz",
    fields: ["Web"],
    title: "Quiz",
    group: "Earlier work",
    summary: "A .NET web app for playing quizzes with friends.",
    labels: "C#, .NET Core",
    githubUrl: "https://github.com/AniketArora/Project-Quiz-Backend",
    liveUrl: null,
    sections: [
      {
        title: "Behind the questions",
        body: "I used the quiz as a project to explore code generation in .NET. The backend includes a generated controller for handling requests and a generated repository for data access."
      }
    ]
  },
  {
    slug: "fake-news-database",
    fields: ["Python", "Data"],
    title: "Fake News Database",
    group: "Earlier work",
    summary: "A Python client-server project for exploring a shared news dataset.",
    labels: "Python, threading, NumPy",
    year: "2020",
    githubUrl:
      "https://github.com/StijnVandendriessche1/project-2020-Aniket_Arora-Stijn_Vandendriessche",
    liveUrl: null,
    sections: [
      {
        title: "Serving several clients",
        body: "The project focused on how multiple clients could connect to the same data source. We used Python threads to handle connections and NumPy to work with the data on the server."
      }
    ]
  },
  {
    slug: "stadsbouwers",
    fields: ["Design"],
    title: "Stadsbouwers",
    group: "Earlier work",
    summary: "A website design for a local building company.",
    labels: "Adobe XD",
    githubUrl: "https://github.com/Nobilus/Stadsbouwers",
    liveUrl: null,
    sections: [
      {
        title: "Design work",
        body: "I designed the site in Adobe XD. The brief gave me a local business to design for and a practical question to work through. What would a prospective customer need to know about the builder before getting in touch?"
      }
    ]
  },
  {
    slug: "portfolio",
    fields: ["Design", "Web"],
    title: "Portfolio",
    group: "Earlier work",
    summary:
      "My personal website, from the original Adobe XD designs to the current Next.js project archive.",
    labels: "Adobe XD, Next.js, TypeScript, CSS",
    githubUrl: "https://github.com/AniketArora/Portfolio",
    liveUrl: null,
    sections: [
      {
        title: "From overview to detail",
        body: "I use the homepage to give visitors a quick way to try out ideas from my work. The project pages go deeper into the decisions behind them. Next.js builds the individual pages from the same project list that powers the archive."
      }
    ]
  },
  {
    slug: "daylight-app",
    fields: ["Design", "Web"],
    title: "Daylight app",
    group: "Earlier work",
    summary: "A web interaction study for my User Interaction course.",
    labels: "Web design, micro-interactions",
    githubUrl: null,
    liveUrl: null,
    sections: [
      {
        title: "Interaction design",
        body: "I used daylight as the subject for an exercise in micro-interactions. The design question was how a small change on screen could help someone understand the effect of an action."
      }
    ]
  }
];

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug) ?? null;
}
