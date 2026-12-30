import sharp from "sharp";

export const size = 800;
export const rect = (x, y, width, height, fill) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}"/>`;

export async function inkPrint(body, seed) {
  const svg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">${body}</svg>`,
  );
  const ink = await sharp(svg)
    .removeAlpha()
    .toColourspace("b-w")
    .raw()
    .toBuffer();
  return printRaster(ink, seed);
}

export function printRaster(ink, seed) {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const grain = ((seed >>> 24) / 255 - 0.5) * 30;
      const paper = 2 * Math.sin(x / 50 + y / 25) + 2 * Math.sin(y / 3);
      ink[i] = Math.max(0, Math.min(255, Math.round(ink[i] + grain + paper)));
    }
  }
  return sharp(ink, { raw: { width: size, height: size, channels: 1 } })
    .webp({ quality: 85 })
    .toBuffer();
}
