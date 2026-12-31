"use client";
import { useEffect, useState } from "react";

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Brussels",
  hour: "2-digit",
  minute: "2-digit",
  timeZoneName: "short",
});

export default function Location() {
  const [active, setActive] = useState(false);
  const [time, setTime] = useState("");
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setTime(clock.format(new Date())), 1000);
    return () => clearInterval(timer);
  }, [active]);
  function show() {
    setTime(clock.format(new Date()));
    setActive(true);
  }
  return (
    <button
      type="button"
      className="location"
      onPointerEnter={show}
      onPointerLeave={() => setActive(false)}
      onFocus={show}
      onBlur={() => setActive(false)}
      onClick={show}
      onKeyDown={(e) => {
        if (e.key === "Escape") setActive(false);
      }}
      aria-expanded={active}
    >
      <svg viewBox="0 0 36 30" className="flag" aria-hidden="true">
        <defs>
          <linearGradient id="fabric">
            <stop stopColor="#16171c" />
            <stop offset=".3333" stopColor="#16171c" />
            <stop offset=".3333" stopColor="#ffda32" />
            <stop offset=".6667" stopColor="#ffda32" />
            <stop offset=".6667" stopColor="#ef3643" />
            <stop offset="1" stopColor="#ef3643" />
          </linearGradient>
        </defs>
        <path
          className="stripe"
          fill="url(#fabric)"
          d="M0 5 C12 5 24 5 36 5 V25 C24 25 12 25 0 25 Z"
        />
      </svg>
      Brussels, Belgium
      {active && <span role="tooltip">Local time · {time}</span>}
    </button>
  );
}
