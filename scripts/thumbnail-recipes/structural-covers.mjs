import { inkPrint, rect, size } from "./print.mjs";

export function renderWindowSnap() {
  // Show a few intermediate positions as windows snap to distinct regions.
  const art = [rect(0, 0, size, size, "#e5e5e5")];
  const region = [
    [38, 73, 436, 331],
    [485, 73, 270, 545],
    [38, 415, 436, 203],
  ];
  const motion = [
    [61, 119],
    [-107, 54],
    [96, -55],
  ];
  for (const t of [0.8, 0.42, 0.18]) {
    for (const [i, [x, y, w, h]] of region.entries()) {
      const [dx, dy] = motion[i];
      art.push(
        `<rect x="${x + t * dx}" y="${y + t * dy}" width="${w}" height="${h}" fill="none" stroke="#888" stroke-width="4"/>`,
      );
    }
  }
  for (const [i, geometry] of region.entries()) {
    art.push(rect(...geometry, ["#292929", "#797979", "#b5b5b5"][i]));
  }
  return inkPrint(art.join(""), 0x574d);
}

export function renderDotfileLinks() {
  // The same set of configuration marks fans out from one source to several
  // destinations, as with a dotfiles checkout linked into a home directory.
  const art = [rect(0, 0, size, size, "#e8e8e8")];
  const lengths = [92, 57, 75, 39];
  for (const [index, width] of lengths.entries()) {
    const y = 310 + index * 47;
    art.push(rect(68, y, width, 23, "#242424"));
    for (const [branch, top] of [83, 322, 561].entries()) {
      const target = top + index * 44;
      const elbow = 342 + 18 * index + branch * 38;
      const fill = ["#202020", "#535353", "#898989"][branch];
      art.push(
        `<path d="M ${68 + width} ${y + 11} H ${elbow} V ${target + 11} H 607" fill="none" stroke="${fill}" stroke-width="${6 - branch}"/>`,
      );
      art.push(rect(607, target, width, 23, fill));
    }
  }
  return inkPrint(art.join(""), 0x444f54);
}

export function renderMatrixProduct() {
  // Each dark cluster is the product of an input column and an input row.
  // Two rank-one contributions overlap to form the final matrix print.
  const column = [0.08, 0.32, 0.75, 0.98, 0.79, 0.31, 0.13, 0.01];
  const row = [0.02, 0.21, 0.61, 0.92, 0.84, 0.46, 0.17, 0.04];
  const cell = 88;
  const art = [rect(0, 0, size, size, "#e8e8e8")];
  for (const [y, a] of column.entries()) {
    for (const [x, b] of row.entries()) {
      const secondary = (column[y - 2] ?? 0) * (row[x - 3] ?? 0);
      const density = Math.min(1, a * b * 0.91 + secondary * 0.66);
      if (density < 0.06) continue;
      const shade = Math.round(219 - 201 * density);
      art.push(
        rect(
          48 + x * cell,
          48 + y * cell,
          cell - 4,
          cell - 4,
          `rgb(${shade},${shade},${shade})`,
        ),
      );
    }
  }
  return inkPrint(art.join(""), 0x4d4154);
}

function piDigits(count) {
  const scale = 10n ** BigInt(count + 12);
  const atan = (inverse) => {
    const square = inverse * inverse;
    let power = scale / inverse;
    let result = 0n;
    for (let n = 1n, sign = 1n; power >= n; n += 2n, sign = -sign) {
      result += sign * (power / n);
      power /= square;
    }
    return result;
  };
  // Machin's formula; extra digits protect the plotted prefix from rounding.
  return (16n * atan(5n) - 4n * atan(239n)).toString().slice(0, count);
}

export function renderSequenceWalk() {
  // Map digits of Pi to ten equally spaced headings to draw a 2D walk.
  let x = 0;
  let y = 0;
  const points = [[x, y]];
  for (const digit of piDigits(780)) {
    const direction = (Number(digit) * Math.PI) / 5;
    x += Math.cos(direction);
    y += Math.sin(direction);
    points.push([x, y]);
  }
  const xs = points.map(([px]) => px);
  const ys = points.map(([, py]) => py);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const width = Math.max(...xs) - minX;
  const height = Math.max(...ys) - minY;
  const unit = 680 / Math.max(width, height);
  const originX = (size - width * unit) / 2;
  const originY = (size - height * unit) / 2;
  const coords = points.map(
    ([px, py]) =>
      `${(originX + (px - minX) * unit).toFixed(2)},${(originY + (py - minY) * unit).toFixed(2)}`,
  );
  const art = [rect(0, 0, size, size, "#e6e6e6")];
  for (let i = 0; i < coords.length - 1; i += 156) {
    const fill = ["#929292", "#707070", "#505050", "#373737", "#181818"][
      i / 156
    ];
    art.push(
      `<polyline points="${coords.slice(i, i + 157).join(" ")}" fill="none" stroke="${fill}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
    );
  }
  return inkPrint(art.join(""), 0x5049);
}
