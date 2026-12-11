/** Deterministic pseudo-random sparkline points, so the same KPI always draws the same line. */
export function hash(text: string): number {
  let h = 7;
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

export function sparkPoints(label: string, n = 8): number[] {
  let h = hash(label);
  const pts: number[] = [];
  for (let i = 0; i < n; i++) {
    h = (h * 1103515245 + 12345) >>> 0;
    pts.push(4 + (h % 20));
  }
  return pts;
}
