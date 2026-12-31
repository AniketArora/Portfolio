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
            <stop stopOpacity="0" />
            <stop offset=".35" stopColor="white" stopOpacity=".22" />
            <stop offset=".74" stopOpacity=".16" />
            <stop offset="1" stopOpacity="0" />
          </linearGradient>
          <clipPath id="flag-shape">
            <path
              className="stripe"
              d="M0 4 C12 4 24 4 36 4 V26 C24 26 12 26 0 26 Z"
            />
          </clipPath>
        </defs>
        <g clipPath="url(#flag-shape)">
          <rect width="12" height="30" fill="#16171c" />
          <rect x="12" width="12" height="30" fill="#ffda32" />
          <rect x="24" width="12" height="30" fill="#ef3643" />
          <rect width="36" height="30" fill="url(#fabric)" />
        </g>
      </svg>
      Brussels, Belgium
      {active && <span role="tooltip">Local time · {time}</span>}
    </button>
  );
}
