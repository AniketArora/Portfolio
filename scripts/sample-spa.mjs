// Run with bun scripts/sample-spa.mjs. The site only needs the resulting JSON.
// OpenF1, 2023 Belgian Grand Prix, https://openf1.org/docs/
import { writeFile } from "node:fs/promises";

async function load(endpoint) {
  await new Promise((resolve) => setTimeout(resolve, 1100));
  const response = await fetch("https://api.openf1.org/v1/" + endpoint);
  if (!response.ok) throw new Error(endpoint + " returned " + response.status);
  return response.json();
}

const laps = await load("laps?session_key=9141");
const stints = await load("stints?session_key=9141");
const gaps = await load("intervals?session_key=9141");
const drivers = await load("drivers?session_key=9141");
const start = (number, lap) =>
  Date.parse(
    laps.find((row) => row.driver_number === number && row.lap_number === lap)
      .date_start,
  );
const origin = start(1, 42);
const end = start(1, 43);
const cars = [];

for (const number of [1, 16, 4]) {
  const driver = drivers.find((row) => row.driver_number === number);
  const stint = stints.find(
    (row) =>
      row.driver_number === number && row.lap_start <= 41 && row.lap_end >= 42,
  );
  const data = await load("car_data?session_key=9141&driver_number=" + number);
  const intervals = gaps.filter((row) => row.driver_number === number);
  const samples = [];
  for (const lap of number === 1 ? [42] : [41, 42]) {
    const from = start(number, lap);
    const to = start(number, lap + 1);
    const readings = data.filter(
      (row) => from < Date.parse(row.date) && Date.parse(row.date) < to,
    );
    // Integrate speed between readings, rescaling to one lap at each timing line.
    const times = [from, ...readings.map((row) => Date.parse(row.date)), to];
    const speeds = [
      readings[0].speed,
      ...readings.map((row) => row.speed),
      readings.at(-1).speed,
    ];
    const distance = [0];
    for (let i = 1; i < times.length; i++) {
      const dt = times[i] - times[i - 1];
      if (dt > 1500 || dt <= 0) throw new Error("Check telemetry sampling");
      distance.push(
        distance[i - 1] + (dt * (speeds[i] + speeds[i - 1])) / 7200,
      );
    }
    const length = distance.at(-1);
    if (Math.abs(length - 7004) > 200)
      throw new Error("Unexpected lap distance");
    for (const [i, row] of readings.entries()) {
      const time = times[i + 1];
      if (time < origin - 1000 || time > end + 1000) continue;
      const gap =
        number === 1
          ? 0
          : intervals.findLast((item) => Date.parse(item.date) <= time)
              .gap_to_leader;
      if (!Number.isFinite(gap)) throw new Error("Missing leader gap");
      const progress = lap - 42 + distance[i + 1] / length;
      samples.push([
        time - origin,
        Math.round(progress * 100000),
        row.speed,
        row.n_gear,
        Math.round(gap * 1000),
      ]);
    }
  }
  cars.push({
    code: driver.name_acronym,
    name: driver.first_name + " " + driver.last_name,
    team: driver.team_name,
    tyre: stint.compound[0] + stint.compound.slice(1).toLowerCase(),
    samples,
  });
}
await writeFile(
  new URL("../lib/spa.json", import.meta.url),
  JSON.stringify({ duration: end - origin, cars }) + "\n",
);
