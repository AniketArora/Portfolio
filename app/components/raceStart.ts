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
