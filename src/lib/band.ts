type Point = [number, number];

/** A flat ribbon along a cubic curve, gathered in the fist at its start. Where it twists, its back comes to the front. */
export function ribbon([a, b, c, d]: [Point, Point, Point, Point], width: number, twist: number): { front: string; back: string } {
  const edges = (t: number): [Point, Point] => {
    const u = 1 - t;
    const at = (axis: 0 | 1) => u ** 3 * a[axis] + 3 * u * u * t * b[axis] + 3 * u * t * t * c[axis] + t ** 3 * d[axis];
    const along = (axis: 0 | 1) => 3 * u * u * (b[axis] - a[axis]) + 6 * u * t * (c[axis] - b[axis]) + 3 * t * t * (d[axis] - c[axis]);
    const half = (width / 2) * (1 - .8 * Math.exp(-t * 16)) * Math.tanh((twist - t) * 24) / Math.hypot(along(0), along(1));
    return [[at(0) - along(1) * half, at(1) + along(0) * half], [at(0) + along(1) * half, at(1) - along(0) * half]];
  };
  const outline = (from: number, to: number) => {
    const rows = Array.from({ length: 49 }, (_, step) => edges(from + (to - from) * step / 48));
    const points = [...rows.map(([left]) => left), ...rows.map(([, right]) => right).reverse()];
    return `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')}Z`;
  };
  return { front: outline(0, twist), back: outline(twist, 1) };
}
