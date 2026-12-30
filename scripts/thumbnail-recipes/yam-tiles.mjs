import sharp from "sharp";

const size = 800;
const tile = (x, y, w, h, ink) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${ink}"/>`;
const sheet = (dx, dy, tiles) =>
  `<g transform="matrix(1,-0.18,0.51,0.66,${dx},${dy})">${tiles.map((entry) => tile(...entry)).join("")}</g>`;

export async function renderYamTiles() {
  const art =
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800"><defs>
<linearGradient id="paper" x2=".9" y2="1"><stop stop-color="#f1f1f1"/><stop offset="1" stop-color="#bcbcbc"/></linearGradient>
<linearGradient id="ink" x2=".7" y2="1"><stop stop-color="#141414"/><stop offset="1" stop-color="#494949"/></linearGradient>
<linearGradient id="wash" x2="1" y2=".2"><stop stop-color="#575757"/><stop offset="1" stop-color="#bcbcbc"/></linearGradient>
<pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#b7b7b7"/><circle cx="2" cy="2" r="1.2" fill="#302f2f"/><circle cx="6" cy="6" r="1.2" fill="#302f2f"/></pattern>
<pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#4c4c4c"/><path d="M2 0V9" stroke="#757575" stroke-width="2"/></pattern>
</defs>${tile(0, 0, size, size, "url(#paper)")}
${sheet(31, 475, [
  [0, 0, 498, 295, "#d8d8d8"],
  [0, 0, 171, 295, "url(#wash)"],
  [179, 0, 319, 136, "#232323"],
  [179, 144, 319, 151, "url(#ink)"],
])}
${sheet(66, 338, [
  [0, 0, 498, 295, "#dfdfdf"],
  [0, 0, 498, 83, "url(#dots)"],
  [0, 91, 304, 204, "url(#hatch)"],
  [312, 91, 186, 204, "#d0d0d0"],
])}
${sheet(101, 201, [
  [0, 0, 498, 295, "#e8e8e8"],
  [0, 0, 301, 295, "url(#ink)"],
  [309, 0, 189, 119, "url(#dots)"],
  [309, 127, 92, 168, "url(#wash)"],
  [409, 127, 89, 168, "#cecece"],
])}</svg>`);

  // Each sheet is a window; the cuts within it are that window's panes.
  const pixels = await sharp(art)
    .grayscale()
    .removeAlpha()
    .toColourspace("b-w")
    .blur(0.55)
    .raw()
    .toBuffer();

  // Fixed seed and scan texture reproduce the approved print grain.
  let seed = 0x79616d;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const index = y * size + x;
      const grain = ((seed >>> 24) / 255 - 0.5) * 37;
      const value = pixels[index] + grain + (y % 3 === 0 ? -4 : 1);
      pixels[index] = Math.max(0, Math.min(255, Math.round(value)));
    }
  }

  // Preserve the two encodes used by the approved mockup and its exported cover.
  const proof = await sharp(pixels, {
    raw: { width: size, height: size, channels: 1 },
  })
    .webp({ quality: 89 })
    .toBuffer();
  return sharp(proof).webp().toBuffer();
}
