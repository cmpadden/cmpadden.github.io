import { printRaster, size } from "./print.mjs";

const windowSize = 192;
const bins = 72;
const frames = 112;
const hop = 24;
const tau = 2 * Math.PI;

function spectrum() {
  const samples = new Float64Array((frames - 1) * hop + windowSize);
  let rising = 0;
  let falling = 0;
  for (let i = 0; i < samples.length; i++) {
    const t = i / (samples.length - 1);
    rising += (tau * (7 + 16 * t)) / windowSize;
    falling += (tau * (63 - 29 * t)) / windowSize;
    const gate = Math.sin(Math.PI * t) ** 0.7;
    const pulse = 0.55 + 0.45 * Math.sin(Math.PI * t * 7) ** 2;
    samples[i] =
      gate *
      (pulse *
        (Math.sin(rising) +
          0.47 * Math.sin(2 * rising) +
          0.28 * Math.sin(3 * rising)) +
        0.55 * Math.sin(falling) * Math.sin(Math.PI * t * 2) ** 2);
  }

  const kernels = Array.from({ length: bins }, (_, k) =>
    Array.from({ length: windowSize }, (_, i) => {
      const hann = (1 - Math.cos((tau * i) / (windowSize - 1))) / 2;
      const angle = (tau * k * i) / windowSize;
      return [hann * Math.cos(angle), hann * Math.sin(angle)];
    }),
  );
  return Array.from({ length: frames }, (_, t) =>
    kernels.map((kernel) => {
      let real = 0;
      let imaginary = 0;
      for (let i = 0; i < windowSize; i++) {
        const [cos, sin] = kernel[i];
        const sample = samples[t * hop + i];
        real += sample * cos;
        imaginary += sample * sin;
      }
      return Math.hypot(real, imaginary) / windowSize;
    }),
  );
}

export function renderSpectrogramSweep() {
  // Use the visualizer's orientation (frequency across, new time at bottom)
  // on a fixed test signal rather than sampling a microphone.
  const history = spectrum();
  const ink = Buffer.alloc(size * size);
  for (let y = 0; y < size; y++) {
    const frame = history[Math.floor((y * frames) / size)];
    for (let x = 0; x < size; x++) {
      const bin = Math.floor((x * bins) / size);
      const glow = (frame[bin - 1] ?? 0) + (frame[bin + 1] ?? 0);
      const level = Math.min(1, 3.2 * Math.sqrt(frame[bin] + glow * 0.22));
      ink[y * size + x] = Math.round(21 + level * (y % 7 === 0 ? 180 : 222));
    }
  }
  return printRaster(ink, 0x53504543);
}
