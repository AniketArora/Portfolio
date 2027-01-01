import race from "../../lib/spa.json";
import { locate } from "../../lib/telemetry";

const colors = ["#91b8ff", "#ff7886", "#ffab68"];
const leader = race.cars[0];

export function createTelemetry(panel: HTMLElement) {
  const title = panel.querySelector("b")!;
  const subtitle = panel.querySelector("span")!;
  const readings = panel.querySelectorAll("small");
  const plots = panel.querySelectorAll("path");
  let drivers: number[] = [];
  let lastSample = -1;

  function plot(row: number, index: number, from: number, to: number) {
    const samples = race.cars[index].samples;
    let d = "";
    for (let x = 0; x <= 220; x += 4) {
      const t = from + ((to - from) * x) / 220;
      if (t < 0) continue;
      const speed = locate(samples, 0, t).reading[2];
      d += (d ? "L" : "M") + x + " " + (35 - speed / 10).toFixed(1);
    }
    plots[row].setAttribute("d", d);
    plots[row].style.stroke = colors[index];
    readings[row].style.color = colors[index];
  }

  function select(indices: number[]) {
    drivers = indices;
    lastSample = -1;
    panel.hidden = !drivers.length;
    readings[1].hidden = drivers.length < 2;
    plots[1].removeAttribute("d");
    if (!drivers.length) return;
    const driver = race.cars[drivers[0]];
    title.textContent =
      drivers.length === 2
        ? drivers.map((i) => race.cars[i].code).join(" vs ")
        : driver.name;
    subtitle.textContent =
      drivers.length === 2
        ? "Speed · Last 10 s"
        : driver.team + " · " + driver.tyre + " tyres";
  }

  function update(time: number) {
    if (!drivers.length || Math.floor(time / 100) === lastSample) return;
    lastSample = Math.floor(time / 100);
    drivers.forEach((index, row) => {
      const driver = race.cars[index];
      const [, , speed, gear, gap] = locate(driver.samples, 0, time).reading;
      const interval = gap ? "+" + (gap / 1000).toFixed(3) + " s" : "Leader";
      const code = drivers.length > 1 ? driver.code + " · " : "";
      readings[row].textContent =
        code + speed + " km/h · Gear " + gear + " · " + interval;
      plot(row, index, time - 10000, time);
    });
  }

  function corner(name: string, at: number) {
    select([]);
    panel.hidden = false;
    title.textContent = name + " · " + leader.code;
    subtitle.textContent = "Entry / minimum / exit · km/h";
    const from = locate(leader.samples, 1, (at - 0.03) * 100000).result;
    const to = locate(leader.samples, 1, (at + 0.03) * 100000).result;
    const speeds = leader.samples
      .filter(([t]) => t >= from && t <= to)
      .map((sample) => sample[2]);
    readings[0].textContent = [
      speeds[0],
      Math.min(...speeds),
      speeds.at(-1),
    ].join(" / ");
    plot(0, 0, from, to);
  }

  return { select, update, corner };
}
