import { inkPrint, printRaster, rect, size } from "./print.mjs";

export function renderDarkroom() {
  // A 35 mm negative: perforations run along both edges, while each frame
  // records the same abstract light field at a different exposure.
  const pixels = Buffer.alloc(size * size);
  const tilt = Math.PI / 7;
  const cos = Math.cos(tilt);
  const sin = Math.sin(tilt);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x - 400) * cos - (y - 400) * sin;
      const v = (x - 400) * sin + (y - 400) * cos;
      let ink = 226;
      if (Math.abs(v) < 154) {
        ink = 26;
        const perforation = ((u % 63) + 63) % 63;
        if (
          Math.abs(v) > 119 &&
          Math.abs(v) < 142 &&
          perforation > 15 &&
          perforation < 40
        ) {
          ink = 225;
        }
        const frame = Math.floor((u + 152) / 304);
        const slot = u + 152 - frame * 304;
        if (slot > 12 && slot < 292 && Math.abs(v) < 103) {
          const fx = (slot - 152) / 140;
          const fy = v / 103;
          const spot = Math.hypot((fx + 0.19) * 0.85, fy * 1.2);
          const shade = Math.hypot((fx - 0.37) * 0.9, fy + 0.16);
          const exposure = 0.78 ** Math.max(-2, Math.min(frame, 2));
          const light =
            0.83 * Math.exp(-3.1 * spot ** 2) -
            0.57 * Math.exp(-4.8 * shade ** 2);
          ink = Math.min(
            227,
            Math.max(29, Math.round(88 + light * exposure * 205)),
          );
        }
      }
      pixels[y * size + x] = ink;
    }
  }
  return printRaster(pixels, 0x50484f54);
}

function gradientNoise(seed) {
  const slopes = Array.from({ length: 96 }, () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x80000000 - 1;
  });
  return (x) => {
    const k = Math.floor(x);
    const t = x - k;
    const fade = t ** 3 * (t * (6 * t - 15) + 10);
    return (1 - fade) * t * slopes[k] + fade * (t - 1) * slopes[k + 1];
  };
}

export function renderMountains() {
  const art = [rect(0, 0, size, size, "#e6e6e6")];
  const values = ["#c1c1c1", "#9e9e9e", "#787878", "#535353", "#202020"];
  for (const [layer, value] of values.entries()) {
    const noise = gradientNoise(0x4d544e + 129 * layer);
    const points = [];
    for (let x = 0; x <= size; x += 4) {
      const u = x / size;
      const ridge = 180 + 100 * layer + 88 * Math.sin(3.2 * u + layer * 0.5);
      const roughness =
        154 * noise(1.27 + 5 * u) +
        72 * noise(11 * u + 5.6) +
        33 * noise(29 * u + 17.8);
      points.push(`${x},${(ridge + roughness).toFixed(1)}`);
    }
    art.push(
      `<polygon points="${points.join(" ")} ${size},${size} 0,${size}" fill="${value}"/>`,
    );
  }
  return inkPrint(art.join(""), 0x4d544e);
}

export function renderWaves() {
  const art = [rect(0, 0, size, size, "#dedede")];
  // Sample equally spaced phases of a periodic wave as a family of ink lines.
  for (let phase = 0; phase < 19; phase++) {
    const points = [];
    for (let x = 0; x <= size; x += 5) {
      const t = (x / size) * Math.PI * 2;
      const y =
        104 +
        phase * 33 +
        109 * Math.sin(t + phase * 0.23) +
        28 * Math.cos(2 * t - phase * 0.14);
      points.push(`${x},${y.toFixed(1)}`);
    }
    art.push(
      `<polyline points="${points.join(" ")}" fill="none" stroke="${phase % 4 === 0 ? "#242424" : "#535353"}" stroke-width="${phase % 4 === 0 ? 12 : 3}"/>`,
    );
  }
  return inkPrint(art.join(""), 0x57415645);
}
