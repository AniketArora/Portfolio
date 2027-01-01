// Samples store elapsed ms, estimated progress in 1/100000 laps, km/h, gear and gap in ms.
// Interpolate distance only. Keep the last recorded reading for the instruments.
export function locate(rows: number[][], column: 0 | 1, value: number) {
  let lo = 0,
    hi = rows.length - 1;
  while (hi - lo > 1) {
    const mid = (hi + lo) >> 1;
    if (rows[mid][column] <= value) lo = mid;
    else hi = mid;
  }
  const a = rows[lo],
    b = rows[hi];
  const t = (value - a[column]) / (b[column] - a[column]);
  const other = 1 - column;
  return {
    reading: value >= b[column] ? b : a,
    result: a[other] + (b[other] - a[other]) * t,
  };
}
