"use client";
import {
  addTransitionType,
  startTransition,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  ViewTransition,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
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
// p = pale blue, b = brand blue, w = paper; l* = stroked lines in that tone.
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

// A hovered or keyboard-focused field ("field:Web") or project ("project:quiz").
type Trace = `field:${ProjectField}` | `project:${string}` | null;

function Network({ items }: { items: Entry[] }) {
  const [skill, setSkill] = useState<ProjectField | "">("");
  const [hovered, setHovered] = useState<Trace>(null);
  const [focused, setFocused] = useState<Trace>(null);
  const matches = items.filter((item) => !skill || item.fields.includes(skill));
  const order = skill
    ? [skill, ...projectFields.filter((s) => s !== skill)]
    : projectFields;
  const chart = useRef<SVGSVGElement>(null);
  // The lines use a non-scaling stroke on a stretched viewBox, so dashes are
  // measured in screen pixels: give each trace its on-screen length.
  useLayoutEffect(() => {
    const svg = chart.current;
    if (!svg) return;
    const measure = () => {
      const box = svg.getBoundingClientRect();
      const [sx, sy] = [box.width / 100, box.height / 100];
      for (const path of svg.querySelectorAll<SVGPathElement>(
        ".network-trace",
      )) {
        const total = path.getTotalLength();
        let length = 0;
        let last = path.getPointAtLength(0);
        for (let i = 1; i <= 24; i++) {
          const point = path.getPointAtLength((total * i) / 24);
          length += Math.hypot((point.x - last.x) * sx, (point.y - last.y) * sy);
          last = point;
        }
        // Re-measuring must not animate the dash offset to the new length.
        path.style.transition = "none";
        path.style.setProperty("--length", Math.ceil(length + 2) + "px");
        void getComputedStyle(path).strokeDashoffset;
        path.style.transition = "";
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(svg);
    return () => observer.disconnect();
  }, [skill]);
  const trace = hovered ?? focused;
  const field = trace?.startsWith("field:") ? trace.slice(6) : "";
  const project = trace?.startsWith("project:") ? trace.slice(8) : "";
  const traced = matches.find((item) => item.slug === project);
  const lines = matches.flatMap((item, i) =>
    item.fields.map((tag) => {
      const y = ((order.indexOf(tag) + 0.5) * 100) / order.length;
      const end = ((i + 0.5) * 100) / matches.length;
      return {
        key: tag + item.slug,
        tag,
        lit: tag === field || item.slug === project,
        d: `M0 ${y} C50 ${y} 50 ${end} 100 ${end}`,
      };
    }),
  );
  const lit = lines.filter((line) => line.lit);
  // Stagger each drawn line by at most 40ms and the whole set by 300ms.
  const step = lit.length > 1 ? Math.min(40, 300 / (lit.length - 1)) : 0;
  const dim = (related: boolean) => (trace && !related ? "is-dim" : undefined);
  const handlers = (key: Trace) => ({
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType !== "touch") setHovered(key);
    },
    onPointerLeave: () => setHovered((now) => (now === key ? null : now)),
    onFocus: (event: FocusEvent<HTMLElement>) => {
      if (event.currentTarget.matches(":focus-visible")) setFocused(key);
    },
    onBlur: () => setFocused((now) => (now === key ? null : now)),
  });
  return (
    <>
      <p role="status">
        {matches.length} projects · Select a field to explore connections.
      </p>
      <div
        className={"network" + (trace ? " network--tracing" : "")}
        style={{ height: Math.max(matches.length, order.length) * 62 }}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          ref={chart}
        >
          {lines.map((line) => (
            <path
              key={line.key}
              className={
                "network-line" +
                (skill === line.tag ? " network-line--field" : "") +
                (dim(line.lit) ? " is-dim" : "")
              }
              d={line.d}
            />
          ))}
          {lines.map((line) => (
            <path
              key={"trace" + line.key}
              className={
                "network-trace" + (line.lit ? " network-trace--lit" : "")
              }
              d={line.d}
              style={
                line.lit
                  ? ({
                      "--delay": lit.indexOf(line) * step + "ms",
                    } as CSSProperties)
                  : undefined
              }
            />
          ))}
        </svg>
        <div>
          {order.map((tag) => (
            <button
              key={tag}
              type="button"
              aria-pressed={skill === tag}
              className={dim(tag === field || !!traced?.fields.includes(tag))}
              onClick={() => setSkill(skill === tag ? "" : tag)}
              {...handlers(`field:${tag}`)}
            >
              {tag}
            </button>
          ))}
        </div>
        <div>
          {matches.map((item) => (
            <Link
              key={item.slug}
              href={"/projects/" + item.slug}
              className={dim(
                item.slug === project ||
                  (!!field && item.fields.includes(field as ProjectField)),
              )}
              {...handlers(`project:${item.slug}`)}
            >
              <ViewTransition
                name={"title-" + item.slug}
                default="archive-title"
              >
                <span className="network-title">{item.title}</span>
              </ViewTransition>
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

type ActiveTransition = {
  skipTransition: () => void;
  types?: { has: (type: string) => boolean };
};

// A second view switch while one is still animating would otherwise wait for
// the first to finish (React queues it). Finish the running one so the new
// switch starts right away from the latest layout.
function finishArchiveTransition() {
  const running = (
    document as Document & { activeViewTransition?: ActiveTransition | null }
  ).activeViewTransition;
  if (running) {
    if (running.types?.has("archive-view") ?? true) running.skipTransition();
    return;
  }
  for (const animation of document.documentElement.getAnimations({
    subtree: true,
  })) {
    const effect = animation.effect as KeyframeEffect | null;
    if (effect?.pseudoElement?.startsWith("::view-transition")) {
      animation.finish();
    }
  }
}

export default function Archive({ items }: { items: Entry[] }) {
  const [view, setView] = useState("List");
  const [preview, setPreview] = useState<Entry>();
  const floating = useRef<HTMLDivElement>(null);
  const archive = useRef<HTMLDivElement>(null);
  // While a view transition plays, the browser targets clicks at <html>.
  // Pass them on to the tab or project under the pointer so the animation
  // never swallows a click.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.target !== document.documentElement || !archive.current) return;
      const hit = [
        ...archive.current.querySelectorAll<HTMLElement>("a, button"),
      ].findLast((element) => {
        const box = element.getBoundingClientRect();
        return (
          event.clientX >= box.left &&
          event.clientX <= box.right &&
          event.clientY >= box.top &&
          event.clientY <= box.bottom
        );
      });
      hit?.click();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return (
    <div className="archive" data-view={view} ref={archive}>
      <div role="group" aria-label="Project view" className="archive-tabs">
        {["List", "Grid", "Graph"].map((name) => (
          <button
            key={name}
            aria-pressed={view === name}
            onClick={() => {
              setPreview(undefined);
              if (name === view) return;
              finishArchiveTransition();
              // Inside a transition so React runs a view transition: each
              // project travels from its old position to its new one.
              startTransition(() => {
                addTransitionType("archive-view");
                setView(name);
              });
            }}
          >
            {name}
          </button>
        ))}
      </div>
      {view === "Graph" ? (
        <Network items={items} />
      ) : (
        projectGroups.map((group, index) => (
          <section className="c-projects__row" key={group}>
            <ViewTransition
              name={"archive-group-" + index}
              default="archive-title"
            >
              <h2>{group}</h2>
            </ViewTransition>
            <div>
              {items
                .filter((item) => item.group === group)
                .map((item) => (
                  <ViewTransition
                    key={item.slug}
                    name={"project-" + item.slug}
                    default="archive-entry"
                  >
                    <Link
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
                        <ViewTransition
                          name={"art-" + item.slug}
                          default="archive-cover"
                        >
                          <Cover item={item} />
                        </ViewTransition>
                      )}
                      <ViewTransition
                        name={"title-" + item.slug}
                        default="archive-title"
                      >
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
                  </ViewTransition>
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
