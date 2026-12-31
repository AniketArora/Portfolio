"use client";

import { useState } from "react";

export default function Architecture({
  steps,
}: {
  steps: readonly (readonly [string, string])[];
}) {
  const [active, setActive] = useState(0);

  return (
    <section className="c-projects__row">
      <h2>How it works</h2>
      <div>
        <div
          className="c-flow"
          role="group"
          aria-label="Explore the architecture"
        >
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
