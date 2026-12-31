"use client";
import Link from "next/link";
import { useState } from "react";
const plans = [
  ["Upper body", "45 min · 6 exercises"],
  ["Leg day", "35 min · 5 exercises"],
  ["Full body", "50 min · 8 exercises"],
];
export default function WorkoutPreview() {
  const [index, setIndex] = useState(0);
  const [name, duration] = plans[index];
  return (
    <div className="art mint">
      <div className="phone">
        <b className="apollo">
          <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
            <path d="M2 21 12 3l10 18H2l8-6 4 2" />
          </svg>{" "}
          Apollo
        </b>
        <h3>Today&apos;s plan</h3>
        <div className="plan">
          <div aria-live="polite" aria-atomic="true">
            <b>{name}</b>
            <br />
            {duration}
          </div>
          <svg
            key={index}
            aria-hidden="true"
            viewBox="0 0 160 38"
            stroke="#1b4335"
            strokeWidth="5"
            strokeLinecap="round"
            id="bars"
            className="active"
          >
            {Array.from({ length: 20 }, (_, i) => (
              <path
                key={i}
                style={{ animationDelay: i * 18 + "ms" }}
                d={`M${4 + i * 8} 35v-${Math.round(6 + Math.abs(Math.sin(i * 0.48 + index)) * 23)}`}
              />
            ))}
          </svg>
        </div>
      </div>
      <Link href="/projects/apollo-fitness" aria-label="View Apollo Fitness" />
      <button
        type="button"
        onClick={() => setIndex((index + 1) % plans.length)}
      >
        Next plan{" "}
        <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
          <path d="M6 5v14M3 8v8m3-4h12m0-7v14m3-11v8" />
        </svg>
      </button>
    </div>
  );
}
