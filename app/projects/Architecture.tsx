"use client";

import { useState } from "react";

const workflows = {
  "pit-wall": [
    [
      "Race APIs",
      "The refresh script reads race data from live APIs. It focuses on the latest completed race so the analysis starts with a settled result."
    ],
    [
      "Snapshot",
      "The script captures the result for reuse. Looking up the same snapshot keeps the underlying race consistent as you explore different comparisons."
    ],
    [
      "Dashboard",
      "React renders the briefing and Recharts draws the comparisons. A visitor can move from the result to the pace and strategy behind it."
    ]
  ],
  "apollo-fitness": [
    [
      "Preferences",
      "The starting point is what the person wants. In the example above, a training focus and available equipment narrow the exercise choices."
    ],
    [
      "Retrieval",
      "Retrieval-augmented generation (RAG) brings relevant context into the request. This gives the agents more to work with than the latest message alone."
    ],
    [
      "AI agents",
      "I use Python and LangChain to coordinate workout and meal suggestions. Each task draws on the preferences relevant to it."
    ],
    [
      "Plan",
      "The result is a suggested workout or meal plan. Compare the examples above to see how a change in equipment can lead to different exercise choices."
    ]
  ]
};

export default function Architecture({ slug }: { slug: keyof typeof workflows }) {
  const [active, setActive] = useState(0);
  const steps = workflows[slug];

  return (
    <section className="c-projects__row">
      <h2>How it works</h2>
      <div>
        <div className="c-flow" role="group" aria-label="Explore the architecture">
          {steps.map(([name], index) => (
            <button
              type="button"
              key={name}
              onClick={() => setActive(index)}
              aria-pressed={active === index}
            >
              {name}
            </button>
          ))}
        </div>
        <p aria-live="polite">{steps[active][1]}</p>
      </div>
    </section>
  );
}
