import study from "../content/lab/study.json";

export const { years, sizes, runs, clusters } = study;
export const series: Record<string, number[]> = study.series;
export const examples: Record<
  string,
  Record<string, string[][]>
> = study.examples;
export const last = years.length - 1;
export function share(term: string, index: number) {
  return (series[term][index] * 10000) / sizes[index];
}

export function hit(term: string, i: number, threshold = 50) {
  const start = share(term, i);
  return share(term, i + 1) >= Math.max(start * (1 + threshold / 100), start + 5);
}

export function points(term: string, max: number, height: number) {
  return years.map((_, i) => [
    (i * 600) / last,
    height * (1 - share(term, i) / max),
  ]);
}
