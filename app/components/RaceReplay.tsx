"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { spaPath } from "../../lib/spa-track";
import race from "../../lib/spa.json";
import "../../css/race.css";

import { paints } from "./raceRenderer";
import { corners, setupReplay } from "./replayControls";

export default function RaceReplay({ liveUrl }: { liveUrl: string }) {
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => setupReplay(stage.current!), []);
  return (
    <div
      ref={stage}
      className="stage"
      role="group"
      aria-label="Race replay"
      aria-keyshortcuts="R"
    >
      <svg className="contours" viewBox="0 0 700 490" aria-hidden="true">
        <g
          id="terrain"
          mask="url(#mask)"
          fill="none"
          stroke="var(--track-contour)"
          strokeWidth=".8"
        ></g>
      </svg>
      <svg className="map" viewBox="0 0 700 490" aria-label="Spa-Francorchamps">
        <defs>
          <radialGradient id="fade">
            <stop offset=".45" stopColor="white" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="mask">
            <rect width="700" height="490" fill="url(#fade)" />
          </mask>
          <path id="track" d={spaPath} />
        </defs>
        <use
          href="#track"
          stroke="var(--track-edge)"
          strokeWidth="19"
          fill="none"
          strokeLinejoin="round"
        />
        <use
          href="#track"
          stroke="var(--track-paper)"
          strokeWidth="13"
          fill="none"
          strokeLinejoin="round"
        />
        <use
          href="#track"
          stroke="var(--track-line)"
          strokeWidth="7"
          strokeLinejoin="round"
          fill="none"
        />
        <use
          id="hit"
          href="#track"
          stroke="transparent"
          strokeWidth="42"
          fill="none"
          tabIndex={0}
          role="slider"
          aria-label="Leader position on circuit"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
        />
        <g className="corners" textAnchor="middle">
          {corners.map(
            (c) =>
              c.x && (
                <text
                  key={c.name}
                  x={c.x}
                  y={c.y}
                  role="button"
                  tabIndex={0}
                  aria-label={c.name + " speed profile"}
                  aria-pressed="false"
                  data-corner={c.at}
                  aria-controls="telemetry"
                >
                  {c.name}
                </text>
              ),
          )}
        </g>
      </svg>
      <canvas id="trails" width="1400" height="980" aria-hidden="true"></canvas>
      <div id="cars" hidden>
        {race.cars.map((driver, i) => (
          <button
            key={driver.code}
            type="button"
            className="driver"
            style={{ "--paint": paints[i] } as CSSProperties}
            aria-label={driver.code + ", " + driver.name + " telemetry"}
            aria-pressed="false"
            aria-controls="telemetry"
          >
            <span>{driver.code}</span>
          </button>
        ))}
      </div>
      <div id="probe" hidden>
        <span></span>
      </div>
      <div className="c-replay" role="group" aria-label="Replay controls">
        <div className="telemetry" id="telemetry" hidden>
          <b />
          <span />
          <small />
          <small hidden />
          <svg viewBox="0 0 220 36" aria-hidden="true">
            <path />
            <path />
          </svg>
        </div>
        <div className="caption">
          <a href={liveUrl}>
            <b>Spa-Francorchamps</b>{" "}
            <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
              <path d="M4 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0M12 3v11M4 8.5q4-2 8 0t8 0" />
            </svg>
          </a>
          <small>
            2023 replay · Lap 42/44 ·{" "}
            <select aria-label="Replay speed" defaultValue="6">
              {[1, 3, 6, 12].map((speed) => (
                <option key={speed} value={speed}>
                  {speed}×
                </option>
              ))}
            </select>
          </small>
          <small>
            Data:{" "}
            <a
              title="Recorded telemetry and timing from the 2023 Belgian Grand Prix. Positions estimated from speed and lap times."
              href="https://openf1.org/docs/"
            >
              OpenF1
            </a>{" "}
            (estimated positions)
          </small>
        </div>
        <div className="c-replay__bar">
          <button
            type="button"
            aria-label="Play replay"
            data-tip="Play replay"
            id="play"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M6 3l15 9-15 9z" />
            </svg>
          </button>
          <input
            className="scrubber"
            type="range"
            min="0"
            max={race.duration}
            step="1"
            aria-label="Replay time"
            defaultValue={Math.round(race.duration * 0.61)}
          />
          <button
            type="button"
            className="start-line"
            aria-label="Start race lights"
            aria-keyshortcuts="R"
            data-tip="Start race lights (R)"
          />
          <button
            type="button"
            className="night-mode"
            aria-label="Night race"
            aria-pressed="false"
            data-tip="Night race: floodlights off"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 2.5h13v7.5H3zM9.5 10v11M6 21h7M19 4.5l2.5-1.5M19 8.5l2.5 1.5M19.5 6.5H22" />
              <path strokeWidth="3.4" d="M6.6 6.25h.01M12.4 6.25h.01" />
            </svg>
          </button>
        </div>
      </div>
      <button type="button" className="lights" hidden>
        <span aria-hidden="true">
          {[1, 2, 3, 4, 5].map((i) => (
            <i key={i} />
          ))}
        </span>
        <b aria-live="polite" />
      </button>
    </div>
  );
}
