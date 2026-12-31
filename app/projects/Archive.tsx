"use client";
import { useState, useRef, ViewTransition, type ReactNode } from "react";
import Link from "next/link";
import {
  projectGroups,
  projectFields,
  type Project,
  type ProjectField,
} from "../../lib/projects";
import "../../css/archive.css";

type Entry = Pick<
  Project,
  "slug" | "title" | "summary" | "labels" | "year" | "image" | "group" | "fields"
>;

// Flat motifs on a 320x160 canvas. Classes map to three tones (see archive.css):
// p = pale blue, b = brand blue, w = white; l* = stroked lines in that tone.
const motifs: Record<string, ReactNode> = {
  "apollo-fitness": (
    <>
      <path className="lp" d="M58 76h96" />
      <rect className="b" x="66" y="50" width="16" height="52" rx="5" />
      <rect className="b" x="130" y="50" width="16" height="52" rx="5" />
      <rect className="b" x="48" y="60" width="12" height="32" rx="4" />
      <rect className="b" x="152" y="60" width="12" height="32" rx="4" />
      <rect className="w" x="192" y="18" width="76" height="124" rx="14" />
      <rect className="p" x="204" y="36" width="52" height="16" rx="5" />
      <rect className="b" x="204" y="60" width="52" height="16" rx="5" />
      <rect className="p" x="204" y="84" width="52" height="16" rx="5" />
      <rect className="p" x="204" y="108" width="34" height="16" rx="5" />
    </>
  ),
  "financial-forecasting": (
    <>
      <path
        className="p"
        d="M176 78C220 70 258 48 296 34V106C258 100 220 90 176 78Z"
      />
      <path className="lb" d="M30 108 58 94l28 8 28-26 28 12 34-10" />
      <path className="lb dots" d="M176 78C220 80 258 72 296 70" />
      <circle className="b" cx="176" cy="78" r="9" />
    </>
  ),
  "predictive-maintenance": (
    <>
      {Array.from({ length: 27 }, (_, i) => (
        <rect
          key={i}
          className={[6, 11, 25].includes(i) ? "b" : i % 4 ? "p" : "w"}
          x={36 + (i % 9) * 29}
          y={20 + Math.floor(i / 9) * 29}
          width="20"
          height="20"
          rx="5"
        />
      ))}
    </>
  ),
  "geospatial-analysis": (
    <>
      <circle className="w" cx="122" cy="58" r="36" />
      <circle className="w" cx="236" cy="86" r="28" />
      {[
        [40, 30], [72, 92], [168, 26], [184, 120], [278, 30], [292, 128],
        [206, 50], [148, 108], [96, 128], [262, 136], [44, 70], [196, 88],
      ].map(([cx, cy]) => (
        <circle key={cx + "-" + cy} className="p" cx={cx} cy={cy} r="5" />
      ))}
      {[
        [108, 44], [130, 40], [140, 62], [116, 70], [100, 62], [126, 82],
        [228, 76], [246, 74], [240, 98], [224, 94],
      ].map(([cx, cy]) => (
        <circle key={cx + "-" + cy} className="b" cx={cx} cy={cy} r="6" />
      ))}
    </>
  ),
  "data-pipelines": (
    <>
      <path
        className="lp"
        d="M92 33C124 33 120 70 150 70M92 66H150M92 99C124 99 120 70 150 70M206 70H226"
      />
      <rect className="w" x="36" y="22" width="56" height="22" rx="6" />
      <rect className="w" x="36" y="55" width="56" height="22" rx="6" />
      <rect className="w" x="36" y="88" width="56" height="22" rx="6" />
      <rect className="b" x="150" y="42" width="56" height="56" rx="12" />
      <rect className="w" x="226" y="34" width="64" height="72" rx="8" />
      <rect className="b" x="238" y="74" width="10" height="20" rx="3" />
      <rect className="b" x="253" y="60" width="10" height="34" rx="3" />
      <rect className="b" x="268" y="48" width="10" height="46" rx="3" />
    </>
  ),
  point: (
    <>
      <path
        className="w"
        d="M108 16h92v120l-11.5 8-11.5-8-11.5 8-11.5-8-11.5 8-11.5-8-11.5 8-11.5-8Z"
      />
      <rect className="p" x="122" y="32" width="64" height="8" rx="4" />
      <rect className="p" x="122" y="52" width="44" height="8" rx="4" />
      <rect className="p" x="122" y="68" width="52" height="8" rx="4" />
      <rect className="p" x="122" y="84" width="38" height="8" rx="4" />
      <rect className="b" x="122" y="108" width="64" height="10" rx="5" />
      <rect className="b" x="196" y="66" width="84" height="54" rx="9" />
      <rect className="p" x="206" y="80" width="22" height="16" rx="4" />
    </>
  ),
  quiz: (
    <>
      <rect
        className="p"
        x="96"
        y="26"
        width="128"
        height="96"
        rx="12"
        transform="rotate(-9 160 74)"
      />
      <rect
        className="p"
        x="96"
        y="26"
        width="128"
        height="96"
        rx="12"
        transform="rotate(7 160 74)"
      />
      <rect className="w" x="96" y="22" width="128" height="100" rx="12" />
      <rect className="p" x="112" y="38" width="96" height="10" rx="5" />
      <rect className="p" x="112" y="60" width="44" height="22" rx="6" />
      <rect className="b" x="164" y="60" width="44" height="22" rx="6" />
      <rect className="p" x="112" y="88" width="44" height="22" rx="6" />
      <rect className="p" x="164" y="88" width="44" height="22" rx="6" />
    </>
  ),
  "fake-news-database": (
    <>
      <rect className="w" x="84" y="16" width="168" height="122" rx="8" />
      <rect className="b" x="100" y="30" width="136" height="14" rx="4" />
      <rect className="p" x="100" y="56" width="60" height="44" rx="4" />
      {[56, 70, 84, 112, 124].map((y) => (
        <rect key={y} className="p" x={y > 100 ? 100 : 172} y={y} width={y > 100 ? 136 : 64} height="6" rx="3" />
      ))}
      <rect className="p" x="172" y="96" width="40" height="6" rx="3" />
    </>
  ),
  stadsbouwers: (
    <>
      <path className="lp" d="M236 136V24M190 30H292M276 30V60" />
      <rect className="b" x="276" y="58" width="14" height="12" rx="3" />
      <rect className="p" x="190" y="74" width="40" height="62" rx="4" />
      <rect className="b" x="112" y="34" width="72" height="102" rx="4" />
      {Array.from({ length: 8 }, (_, i) => (
        <rect
          key={i}
          className="w"
          x={124 + (i % 2) * 28}
          y={48 + Math.floor(i / 2) * 20}
          width="20"
          height="12"
          rx="2"
        />
      ))}
      <path className="lp" d="M104 136H300" />
    </>
  ),
  portfolio: (
    <>
      <rect className="w" x="56" y="16" width="208" height="120" rx="10" />
      <path className="p" d="M66 16h188a10 10 0 0 1 10 10v8H56v-8a10 10 0 0 1 10-10Z" />
      <circle className="b" cx="70" cy="25" r="4" />
      <circle className="w" cx="84" cy="25" r="4" />
      <circle className="w" cx="98" cy="25" r="4" />
      <rect className="p" x="74" y="48" width="96" height="16" rx="4" />
      <rect className="b" x="174" y="56" width="8" height="8" rx="2" />
      <rect className="p" x="74" y="76" width="52" height="44" rx="6" />
      <rect className="p" x="134" y="76" width="52" height="44" rx="6" />
      <rect className="b" x="194" y="76" width="52" height="44" rx="6" />
    </>
  ),
  "daylight-app": (
    <>
      <path
        className="lp"
        d="M196 18v12M196 102v12M148 66h12M232 66h12M162 32l9 9M221 91l9 9M162 100l9-9M221 41l9-9"
      />
      <circle className="b" cx="196" cy="66" r="24" />
      <path className="lp" d="M112 134H280" />
      <circle className="w" cx="236" cy="134" r="11" />
      <circle className="b" cx="236" cy="134" r="6" />
    </>
  ),
};

function Cover({ item }: { item: Entry }) {
  const motif = !item.image && motifs[item.slug];
  return (
    <div
      className={"archive-cover" + (item.image ? "" : " archive-cover--art")}
      aria-hidden="true"
      style={
        item.image
          ? { backgroundImage: `url("${item.image.src}")` }
          : undefined
      }
    >
      {motif && (
        <svg className="archive-art" viewBox="0 0 320 160">
          {motif}
        </svg>
      )}
      <span>{item.labels.split(",")[0]}</span>
    </div>
  );
}

function Network({ items }: { items: Entry[] }) {
  const [skill, setSkill] = useState<ProjectField | "">("");
  const matches = items.filter((item) => !skill || item.fields.includes(skill));
  const order = skill
    ? [skill, ...projectFields.filter((s) => s !== skill)]
    : projectFields;
  return (
    <>
      <p role="status">
        {matches.length} projects · Select a field to explore connections.
      </p>
      <div
        className="network"
        style={{ height: Math.max(matches.length, order.length) * 62 }}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {matches.flatMap((item, i) =>
            item.fields.map((tag) => {
              const y = ((order.indexOf(tag) + 0.5) * 100) / order.length;
              const end = ((i + 0.5) * 100) / matches.length;
              return (
                <path
                  key={tag + item.slug}
                  d={`M0 ${y} C50 ${y} 50 ${end} 100 ${end}`}
                  stroke={skill === tag ? "#254fff" : "#b9caf3"}
                />
              );
            }),
          )}
        </svg>
        <div>
          {order.map((tag) => (
            <button
              key={tag}
              type="button"
              aria-pressed={skill === tag}
              onClick={() => setSkill(skill === tag ? "" : tag)}
            >
              {tag}
            </button>
          ))}
        </div>
        <div>
          {matches.map((item) => (
            <Link key={item.slug} href={"/projects/" + item.slug}>
              {item.title}
            </Link>
          ))}
        </div>
      </div>
      {skill && (
        <button className="reset-graph" onClick={() => setSkill("")}>
          Show all projects
        </button>
      )}
    </>
  );
}

export default function Archive({ items }: { items: Entry[] }) {
  const [view, setView] = useState("List");
  const [preview, setPreview] = useState<Entry>();
  const floating = useRef<HTMLDivElement>(null);
  return (
    <div className="archive" data-view={view}>
      <div role="group" aria-label="Project view" className="archive-tabs">
        {["List", "Grid", "Graph"].map((name) => (
          <button
            key={name}
            aria-pressed={view === name}
            onClick={() => {
              setPreview(undefined);
              setView(name);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      {view === "Graph" ? (
        <Network items={items} />
      ) : (
        projectGroups.map((group) => (
          <section className="c-projects__row" key={group}>
            <h2>{group}</h2>
            <div>
              {items
                .filter((item) => item.group === group)
                .map((item) => (
                  <Link
                    key={item.slug}
                    href={"/projects/" + item.slug}
                    className="c-projects__entry"
                    onPointerMove={(event) => {
                      if (
                        view !== "List" ||
                        event.pointerType !== "mouse" ||
                        matchMedia("(prefers-reduced-motion: reduce)").matches
                      )
                        return;
                      setPreview(item);
                      const x =
                        event.clientX + 285 > innerWidth
                          ? event.clientX - 276
                          : event.clientX + 16;
                      floating.current!.style.transform = `translate(${x}px,${Math.max(4, Math.min(innerHeight - 140, event.clientY - 65))}px)`;
                    }}
                    onPointerLeave={() => setPreview(undefined)}
                    onClick={() => setPreview(undefined)}
                  >
                    {view === "Grid" && (
                      <ViewTransition name={"art-" + item.slug}>
                        <Cover item={item} />
                      </ViewTransition>
                    )}
                    <ViewTransition name={"title-" + item.slug}>
                      <h3>{item.title}</h3>
                    </ViewTransition>
                    <p>{item.summary}</p>
                    {view === "List" && (
                      <span className="archive-meta">
                        {item.year && <span>{item.year}</span>}
                        <span>{item.labels.split(",")[0]}</span>
                      </span>
                    )}
                  </Link>
                ))}
            </div>
          </section>
        ))
      )}
      <div className="archive-hover" ref={floating}>
        {preview && <Cover item={preview} />}
      </div>
    </div>
  );
}
