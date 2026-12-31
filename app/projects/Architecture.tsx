"use client";

import { useEffect, useRef, useState } from "react";

const travel = { duration: 420, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" };
// Time at which the eased travel reaches 97% of the distance.
const arrival = 250;

// The point where the dot meets a step: the edge of that step facing the
// direction it travels along (left/right in a row, top/bottom in a column).
function edge(step: HTMLElement, vertical: boolean, far: boolean) {
  const x = step.offsetLeft + step.offsetWidth / 2;
  const y = step.offsetTop + step.offsetHeight / 2;
  return vertical
    ? [x, step.offsetTop + (far ? step.offsetHeight : 0)]
    : [step.offsetLeft + (far ? step.offsetWidth : 0), y];
}

export default function Architecture({
  steps,
}: {
  steps: readonly (readonly [string, string])[];
}) {
  // `active` is the selected step (aria-pressed, immediate); `lit` is the
  // step whose fill and description show, which changes when the dot lands.
  const [active, setActive] = useState(0);
  const [lit, setLit] = useState(0);
  const [moving, setMoving] = useState(false);
  const flow = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const motion = useRef<{
    animation: Animation;
    timer: number;
    flying: boolean;
  } | null>(null);

  useEffect(
    () => () => {
      clearTimeout(motion.current?.timer);
      motion.current?.animation.cancel();
    },
    [],
  );

  function select(index: number) {
    setActive(index);
    const marker = dot.current;
    const box = flow.current;
    const current = motion.current;
    const flying = !!current?.flying;
    if (!flying && index === lit) return;
    clearTimeout(current?.timer);
    if (
      !marker?.animate ||
      !box ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      current?.animation.cancel();
      motion.current = null;
      setMoving(false);
      setLit(index);
      return;
    }
    const buttons = box.querySelectorAll("button");
    const vertical = getComputedStyle(box).flexDirection === "column";
    let from = edge(buttons[lit], vertical, index > lit);
    let opacity = 0;
    if (flying) {
      // Interrupted mid-flight: continue from wherever the dot is now.
      const style = getComputedStyle(marker);
      if (style.translate !== "none") {
        from = style.translate.split(" ").map((value) => parseFloat(value) || 0);
      }
      opacity = Number(style.opacity);
    }
    current?.animation.cancel();
    const along = vertical ? 1 : 0;
    const forward = from[along] < edge(buttons[index], vertical, false)[along];
    const to = edge(buttons[index], vertical, !forward);
    const at = (point: number[]) => `${point[0]}px ${point[1]}px`;
    // Keyframe offsets are eased progress, which is linear in distance here.
    // The dot hides while it passes through a skipped step, and is 97% of
    // the way there at `arrival`, where the step lights up and it sinks in.
    const span = to[along] - from[along];
    const hidden = [...buttons]
      .filter((_, i) => i !== index)
      .map((button) => {
        const near = vertical ? button.offsetTop : button.offsetLeft;
        const far = near + (vertical ? button.offsetHeight : button.offsetWidth);
        const [a, b] = [(near - from[along]) / span, (far - from[along]) / span];
        return [Math.max(0, Math.min(a, b)), Math.min(1, Math.max(a, b))];
      })
      .filter(([a, b]) => b - a > 0.01)
      .sort((x, y) => x[0] - y[0]);
    const points: [number, number][] = [[0, opacity]];
    const shown = Math.min(0.2, hidden[0]?.[0] ?? 1);
    if (shown > 0) points.push([shown, 1]);
    for (const [a, b] of hidden) {
      const mid = (a + b) / 2;
      if (a > 0) points.push([a, 1]);
      points.push([Math.min(a + 0.03, mid), 0], [Math.max(b - 0.03, mid), 0]);
      points.push([b, 1]);
    }
    points.push([0.97, 1]);
    const frames: Keyframe[] = points.map(([offset, alpha]) => ({
      offset,
      opacity: alpha,
      scale: 0.5 + alpha / 2,
    }));
    frames[0].translate = at(from);
    frames.push({ offset: 1, opacity: 0, scale: 0.5, translate: at(to) });
    const animation = marker.animate(frames, travel);
    const timer = window.setTimeout(() => {
      if (motion.current?.animation === animation) {
        motion.current.flying = false;
      }
      setLit(index);
      setMoving(false);
    }, arrival);
    motion.current = { animation, timer, flying: true };
    setMoving(true);
  }

  return (
    <section className="c-projects__row">
      <h2>How it works</h2>
      <div>
        <div
          className="c-flow"
          role="group"
          aria-label="Explore the architecture"
          ref={flow}
        >
          {steps.map(([name], index) => (
            <button
              type="button"
              key={name}
              className={
                "c-flow__step" +
                (!moving && lit === index ? " c-flow__step--lit" : "")
              }
              onClick={() => select(index)}
              aria-pressed={active === index}
            >
              {name}
            </button>
          ))}
          <span className="c-flow__dot" aria-hidden="true" ref={dot} />
        </div>
        <p aria-live="polite">{steps[lit][1]}</p>
      </div>
    </section>
  );
}
