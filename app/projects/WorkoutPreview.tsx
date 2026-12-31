"use client";

import { useState } from "react";

const workouts = {
  "Upper body": {
    Bodyweight: ["Push-up", "Plank shoulder tap", "Reverse snow angel"],
    Dumbbells: ["Floor press", "Bent-over row", "Shoulder press"]
  },
  "Lower body": {
    Bodyweight: ["Air squat", "Reverse lunge", "Glute bridge"],
    Dumbbells: ["Goblet squat", "Weighted reverse lunge", "Romanian deadlift"]
  }
};

export default function WorkoutPreview() {
  const [focus, setFocus] = useState<keyof typeof workouts>("Upper body");
  const [equipment, setEquipment] = useState<"Bodyweight" | "Dumbbells">("Bodyweight");

  return (
    <section className="c-preview c-preview--workout">
      <h2>Today’s plan</h2>
      <p>Illustrative workout · Private prototype</p>
      <div className="c-workout__controls">
        <label>
          Focus
          <select
            value={focus}
            onChange={(event) => setFocus(event.target.value as keyof typeof workouts)}
          >
            {Object.keys(workouts).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label>
          Equipment
          <select
            value={equipment}
            onChange={(event) => setEquipment(event.target.value as typeof equipment)}
          >
            {Object.keys(workouts[focus]).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      </div>
      <ol aria-live="polite">
        {workouts[focus][equipment].map((name, index) => (
          <li key={name}>
            <span>0{index + 1}</span> {name}
          </li>
        ))}
      </ol>
      <p>
        {equipment === "Bodyweight"
          ? "This version uses no equipment."
          : "This version uses dumbbells in all three movements."}
      </p>
    </section>
  );
}
