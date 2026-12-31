"use client";
import { useEffect, useState } from "react";

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Brussels",
  hour: "2-digit",
  minute: "2-digit",
  timeZoneName: "short",
});

export default function Location() {
  const [map, setMap] = useState(false);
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
      onPointerLeave={() => {
        if (!map) setActive(false);
      }}
      onFocus={show}
      onBlur={() => {
        setActive(false);
        setMap(false);
      }}
      onClick={() => {
        show();
        setMap(!map);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setActive(false);
          setMap(false);
        }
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
      {map && (
        <span className="city-map">
          <svg viewBox="0 0 180 104" aria-hidden="true">
            <path
              fill="#dbe6ff"
              d="M6 30 40 14 55 21 66 11 82 13 93 4 113 15 127 13 134 34 162 44 149 53 155 68 141 75 147 91 135 99 104 85 91 69 71 74 66 60 41 59 32 45 14 45Z"
            />
            <path
              stroke="#fff"
              strokeWidth="3"
              fill="none"
              d="M10 31 52 33 82 42 109 22M40 53 82 42 121 60 141 90M82 42 78 18"
            />
            <circle cx="82" cy="42" r="6" fill="#254fff" />
          </svg>
          <b>Brussels · {time}</b>
        </span>
      )}
      {active && !map && <span role="tooltip">Local time · {time}</span>}
    </button>
  );
}
