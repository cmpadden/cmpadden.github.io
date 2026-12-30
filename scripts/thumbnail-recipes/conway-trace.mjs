import { inkPrint, rect, size } from "./print.mjs";

const offsets = [-1, 0, 1].flatMap((y) =>
  [-1, 0, 1].flatMap((x) => (x || y ? [[x, y]] : [])),
);
const key = (x, y) => `${x},${y}`;

function step(live) {
  const neighbors = new Map();
  for (const cell of live) {
    const [x, y] = cell.split(",").map(Number);
    for (const [dx, dy] of offsets) {
      const id = key(x + dx, y + dy);
      neighbors.set(id, (neighbors.get(id) ?? 0) + 1);
    }
  }
  return new Set(
    [...neighbors].flatMap(([id, count]) =>
      count === 3 || (count === 2 && live.has(id)) ? [id] : [],
    ),
  );
}

export function renderConwayTrace() {
  // Show the same glider at successive generations. The steps retain its
  // familiar silhouette while the diagonal makes its motion unmistakable.
  let live = new Set([key(2, 1), key(3, 2), key(1, 3), key(2, 3), key(3, 3)]);
  const cellSize = 44;
  const art = [rect(0, 0, size, size, "#e5e5e5")];
  for (let line = 4; line < size; line += cellSize) {
    art.push(
      rect(line, 0, 1, size, "#c7c7c7"),
      rect(0, line, size, 1, "#c7c7c7"),
    );
  }

  const shades = ["#b1b1b1", "#8f8f8f", "#6c6c6c", "#474747", "#202020"];
  for (const shade of shades) {
    for (const cell of live) {
      const [x, y] = cell.split(",").map(Number);
      art.push(rect(5 + x * cellSize, 5 + y * cellSize, 42, 42, shade));
    }
    for (let generation = 0; generation < 12; generation++) live = step(live);
  }
  return inkPrint(art.join(""), 0xc04a);
}
