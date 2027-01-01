"use client";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  ViewTransition,
  type AnimationEvent,
  type FocusEvent,
  type PointerEvent,
} from "react";

const plans = [
  {
    name: "Upper body",
    minutes: 45,
    moves: ["Push-ups", "Rows", "Chest press", "Pull-ups", "Curls", "Dips"],
  },
  {
    name: "Leg day",
    minutes: 35,
    moves: ["Squats", "Lunges", "Deadlifts", "Step-ups", "Calf raises"],
  },
  {
    name: "Full body",
    minutes: 50,
    moves: [
      "Burpees",
      "Plank",
      "Squats",
      "Push-ups",
      "Rows",
      "Lunges",
      "Curls",
      "Crunches",
    ],
  },
];

export default function WorkoutPreview() {
  const [index, setIndex] = useState(0);
  const [quick, setQuick] = useState(false);
  const [counts, setCounts] = useState(() => plans.map(() => 0));
  const [stepped, setStepped] = useState(false);
  const [pressed, setPressed] = useState(false);
  const touch = useRef({ x: 0, y: 0, swiped: false });
  const demo = useRef(0);
  const { name, minutes, moves } = plans[index];
  const total = quick ? 2 : moves.length;
  const done = Math.min(counts[index], total);
  const complete = done === total;

  function changePlan(direction: number) {
    setIndex((index + direction + plans.length) % plans.length);
  }

  useEffect(() => () => clearTimeout(demo.current), []);

  function advance() {
    setStepped(true);
    setCounts(
      counts.map((count, i) =>
        i === index ? (complete ? 0 : count + 1) : count,
      ),
    );
    if (done + 1 === total) {
      window.dispatchEvent(
        new CustomEvent("portfolio-sound", { detail: "complete" }),
      );
    }
  }

  // Hovering (mouse), keyboard-focusing or scrolling the card into view plays
  // the next step once:
  // the button presses itself and the next exercise is ticked off. It never
  // completes the plan; that stays a deliberate click. One step short of the
  // end, the demo starts the plan over so it keeps showing progress.
  function preview() {
    if (
      demo.current ||
      complete ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const next = done + 1 < total ? done + 1 : 0;
    setPressed(true);
    demo.current = window.setTimeout(() => {
      setPressed(false);
      setStepped(true);
      setCounts((current) =>
        current.map((count, i) => (i === index ? next : count)),
      );
      demo.current = window.setTimeout(() => (demo.current = 0), 400);
    }, 160);
  }

  function settle() {
    if (!pressed) return;
    // Left before the step committed: release the press and skip the step.
    clearTimeout(demo.current);
    demo.current = 0;
    setPressed(false);
  }

  return (
    <ViewTransition name="art-apollo-fitness">
      <div
        className="art mint"
        onPointerEnter={(event: PointerEvent) => {
          if (event.pointerType === "mouse") preview();
        }}
        onPointerLeave={settle}
        onAnimationEnd={(event: AnimationEvent) => {
          // The phone has risen into place on scroll (WorkReveal).
          if (event.animationName === "work-phone-in") preview();
        }}
        onFocus={(event: FocusEvent<HTMLDivElement>) => {
          if (
            !event.currentTarget.contains(event.relatedTarget) &&
            event.target.matches(":focus-visible")
          )
            preview();
        }}
        onTouchStart={({ touches }) => {
          touch.current = {
            x: touches[0].clientX,
            y: touches[0].clientY,
            swiped: false,
          };
        }}
        onTouchEnd={({ changedTouches }) => {
          const dx = changedTouches[0].clientX - touch.current.x;
          const dy = changedTouches[0].clientY - touch.current.y;
          if (Math.abs(dx) > Math.max(40, Math.abs(dy))) {
            touch.current.swiped = true;
            changePlan(dx < 0 ? 1 : -1);
          }
        }}
        onClickCapture={(event) => {
          if (touch.current.swiped && event.detail) {
            event.preventDefault();
            event.stopPropagation();
            touch.current.swiped = false;
          }
        }}
      >
        <Link
          href="/projects/apollo-fitness"
          aria-label="View Apollo Fitness"
          tabIndex={-1}
        />
        <div className="phone">
          <b className="apollo">
            <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
              <path d="M2 21 12 3l10 18H2l8-6 4 2" />
            </svg>{" "}
            Apollo
          </b>
          <div className="plan" aria-live="polite" aria-atomic="true">
            <div key={index}>
              <b>{name}</b>
              <br />
              {quick ? 15 : minutes} min · {total} exercises
            </div>
            <div className="progress-ring" data-finished={complete}>
              <svg aria-hidden="true" viewBox="0 0 48 48">
                <circle cx="24" cy="24" r="20" opacity=".16" />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  pathLength="1"
                  strokeDasharray="1"
                  strokeDashoffset={1 - done / total}
                />
              </svg>
              {done}/{total}
              <span className="sr-only"> exercises completed</span>
            </div>
          </div>
          <button
            type="button"
            className="exercise"
            data-pressed={pressed || undefined}
            onClick={advance}
          >
            <span
              key={index + ":" + done}
              className={stepped ? "step" : undefined}
            >
              {complete ? (
                "Plan complete · Restart"
              ) : (
                <>✓ Complete {moves[done]}</>
              )}
            </span>
          </button>
        </div>
        <div className="plan-controls">
          <button
            type="button"
            aria-pressed={quick}
            onClick={() => setQuick(!quick)}
          >
            {quick ? `Restore ${minutes} min` : "Only 15 min?"}
          </button>
          <button type="button" onClick={() => changePlan(1)}>
            Next plan{" "}
            <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
              <path d="M6 5v14M3 8v8m3-4h12m0-7v14m3-11v8" />
            </svg>
          </button>
        </div>
      </div>
    </ViewTransition>
  );
}
