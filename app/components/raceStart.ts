export function sound(detail: "light" | "go" | "driver") {
  window.dispatchEvent(new CustomEvent("portfolio-sound", { detail }));
}

export function setupStart(
  stage: HTMLElement,
  signal: AbortSignal,
  reset: () => void,
  go: () => void,
) {
  const start = stage.querySelector<HTMLButtonElement>(".start-line")!;
  const lights = stage.querySelector<HTMLButtonElement>(".lights")!;
  const bulbs = lights.querySelectorAll("i");
  const label = lights.querySelector("b")!;
  let timer = 0;
  let released = 0;

  function cancel() {
    clearTimeout(timer);
    lights.hidden = true;
    released = 0;
    bulbs.forEach((bulb) => bulb.classList.remove("lit"));
  }

  function begin() {
    cancel();
    reset();
    lights.getAnimations().forEach((animation) => animation.cancel());
    delete lights.dataset.mode;
    lights.hidden = false;
    label.textContent = "Tap when the lights go out";
    let count = 0;
    function next() {
      if (count < bulbs.length) {
        bulbs[count++].classList.add("lit");
        sound("light");
        timer = window.setTimeout(
          next,
          count === bulbs.length ? 650 + Math.random() * 1600 : 550,
        );
      } else {
        bulbs.forEach((bulb) => bulb.classList.remove("lit"));
        label.textContent = "Go!";
        released = performance.now();
        sound("go");
        go();
        timer = window.setTimeout(cancel, 2500);
      }
    }
    next();
  }

  function react() {
    const elapsed = performance.now() - released;
    const jumped = !released;
    cancel();
    lights.hidden = false;
    label.textContent = jumped
      ? "Jump start · Try again"
      : Math.round(elapsed) + " ms · Try again";
    if (jumped) go();
    timer = window.setTimeout(cancel, 3000);
  }

  start.addEventListener("click", begin, { signal });
  lights.addEventListener(
    "click",
    () => {
      if (lights.dataset.mode === "auto") return;
      if (label.textContent?.includes("Try again")) begin();
      else react();
    },
    { signal },
  );
  stage.addEventListener(
    "keydown",
    (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.repeat)
        return;
      if (event.key.toLowerCase() === "r") {
        event.preventDefault();
        begin();
      } else if (event.key === " " && !lights.hidden) {
        event.preventDefault();
        lights.click();
      }
    },
    { signal },
  );
  signal.addEventListener("abort", cancel);
  return cancel;
}

const seenKey = "portfolio-race-lights";
const skipEvents = ["wheel", "pointerdown", "keydown", "touchstart"] as const;

export function autoStartPending() {
  try {
    return !sessionStorage.getItem(seenKey);
  } catch {
    return false;
  }
}

// Plays the start lights once per browser session as soon as the circuit is
// in view: five lights 200ms apart, a short hold, then lights out and launch.
// Any user input skips straight to the running replay.
export function autoStart(
  stage: HTMLElement,
  signal: AbortSignal,
  launch: () => void,
  skip: () => void,
) {
  const lights = stage.querySelector<HTMLButtonElement>(".lights")!;
  const bulbs = lights.querySelectorAll("i");
  const label = lights.querySelector("b")!;
  const timers: number[] = [];
  let state: "waiting" | "lights" | "done" = "waiting";
  let inView = false;

  function markSeen() {
    try {
      sessionStorage.setItem(seenKey, "1");
    } catch {
      // Without storage the sequence simply runs on the next load too.
    }
  }
  function detach() {
    state = "done";
    observer.disconnect();
    timers.forEach(clearTimeout);
    for (const type of skipEvents)
      window.removeEventListener(type, interrupt, true);
    window.removeEventListener("scroll", interrupt);
    document.removeEventListener("visibilitychange", check);
  }
  function restore() {
    lights.hidden = true;
    delete lights.dataset.mode;
    lights.removeAttribute("tabindex");
    bulbs.forEach((bulb) => bulb.classList.remove("lit"));
  }
  function interrupt() {
    if (state === "done") return;
    const showing = state === "lights";
    detach();
    markSeen();
    if (showing) {
      lights.getAnimations().forEach((animation) => animation.cancel());
      restore();
    }
    skip();
  }
  function run() {
    state = "lights";
    observer.disconnect();
    markSeen();
    label.textContent = "";
    lights.dataset.mode = "auto";
    lights.tabIndex = -1;
    lights.hidden = false;
    bulbs.forEach((bulb, i) =>
      timers.push(
        window.setTimeout(() => bulb.classList.add("lit"), 200 + i * 200),
      ),
    );
    timers.push(
      window.setTimeout(() => {
        bulbs.forEach((bulb) => bulb.classList.remove("lit"));
        detach();
        launch();
        timers.push(
          window.setTimeout(() => {
            lights
              .animate([{ opacity: 1 }, { opacity: 0 }], {
                duration: 170,
                easing: "cubic-bezier(0.2, 0, 0, 1)",
              })
              .finished.then(() => {
                if (lights.dataset.mode === "auto") restore();
              })
              .catch(() => {});
          }, 120),
        );
      }, 1400),
    );
  }
  function check() {
    if (state === "waiting" && inView && !document.hidden) run();
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      inView = entry.intersectionRatio >= 0.5;
      check();
    },
    { threshold: [0, 0.5, 1] },
  );
  observer.observe(stage);
  for (const type of skipEvents)
    window.addEventListener(type, interrupt, { capture: true, passive: true });
  window.addEventListener("scroll", interrupt, { passive: true });
  document.addEventListener("visibilitychange", check);
  signal.addEventListener("abort", () => {
    const showing = state !== "waiting";
    detach();
    if (showing) restore();
  });
  return interrupt;
}
