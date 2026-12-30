import { inkPrint, rect, size } from "./print.mjs";

export function renderTabTracks() {
  const art = [rect(0, 0, size, size, "#242424")];
  const trackY = (string) => 137 + string * 104;
  for (let string = 0; string < 6; string++) {
    art.push(rect(0, trackY(string), size, 5 + string, "#a7a7a7"));
  }

  // A tab has six straight string lines. Its printed fret marks interrupt
  // those lines, and marks stacked in one column are read together.
  const columns = [
    { x: 142, rows: [0, 2, 3, 5], ink: "#d0d0d0" },
    { x: 331, rows: [1], ink: "#888888" },
    { x: 504, rows: [1, 2, 4], ink: "#e2e2e2" },
    { x: 684, rows: [3, 5], ink: "#adadad" },
  ];
  for (const { x, rows, ink } of columns) {
    for (const string of rows) {
      const y = trackY(string);
      art.push(rect(x - 56, y - 32, 112, 70, "#242424"));
      art.push(rect(x - 38, y - 25, 76, 55, ink));
    }
  }
  return inkPrint(art.join(""), 0x544142);
}

export function renderMetronome() {
  const art = [rect(0, 0, size, size, "#e6e6e6")];
  const radius = 545;
  // Equal time steps of a pendulum, not equally spaced angles.
  for (let i = 0; i <= 8; i++) {
    const angle = 0.67 * Math.cos((Math.PI * i) / 8);
    const endX = 400 + Math.sin(angle) * radius;
    const endY = 711 - Math.cos(angle) * radius;
    const fill =
      i === 4
        ? "#242424"
        : ["#5d5d5d", "#858585", "#9c9c9c"][Math.abs(i - 4) % 3];
    art.push(
      `<path d="M400 711 L${endX.toFixed(1)} ${endY.toFixed(1)}" stroke="${fill}" stroke-width="${i === 4 ? 11 : 4}"/>`,
    );
    art.push(
      `<circle cx="${endX.toFixed(1)}" cy="${endY.toFixed(1)}" r="${i === 4 ? 25 : 12}" fill="${fill}"/>`,
    );
  }
  art.push('<circle cx="400" cy="711" r="32" fill="#212121"/>');
  return inkPrint(art.join(""), 0x4d4554);
}

export function renderChordIntervals() {
  const art = [rect(0, 0, size, size, "#e2e2e2")];
  const points = Array.from({ length: 12 }, (_, index) => {
    const angle = 2 * Math.PI * (index / 12 - 1 / 4);
    return [400 + 264 * Math.cos(angle), 400 + 264 * Math.sin(angle)];
  });
  // Pitch classes wrap around a chromatic ring; three classes form a triad.
  const chord = [0, 4, 7];
  art.push(
    '<circle cx="400" cy="400" r="264" stroke="#838383" stroke-width="3" fill="none"/>',
  );
  art.push(
    `<polygon points="${chord.map((pitch) => points[pitch].join(",")).join(" ")}" fill="#555" stroke="#282828" stroke-width="12"/>`,
  );
  for (const [index, [x, y]] of points.entries()) {
    const active = chord.includes(index);
    art.push(
      `<circle cx="${x}" cy="${y}" r="${active ? 32 : 13}" fill="${active ? "#242424" : "#a4a4a4"}"/>`,
    );
  }
  return inkPrint(art.join(""), 0x43485244);
}

export function renderMidiEvents() {
  const art = [rect(0, 0, size, size, "#272727")];
  // Synthetic note-on/off pairs: width is hold time and tone is velocity.
  const events = [
    [0.03, 0.24, 0, 0.95],
    [0.14, 0.29, 1, 0.65],
    [0.24, 0.36, 2, 0.77],
    [0.37, 0.56, 1, 0.9],
    [0.45, 0.61, 3, 0.6],
    [0.58, 0.82, 4, 0.83],
    [0.69, 0.78, 3, 0.64],
    [0.79, 0.96, 2, 0.96],
    [0.81, 0.99, 5, 0.7],
  ];
  for (const [on, off, lane, velocity] of events) {
    const x = 30 + on * 728;
    const y = 131 + lane * 104;
    const length = (off - on) * 728;
    const tone = Math.round(72 + velocity * 165);
    art.push(rect(x, y, length, 6, "#818181"));
    art.push(rect(x - 11, y - 11, 24, 28, `rgb(${tone},${tone},${tone})`));
    art.push(
      `<circle cx="${x + length}" cy="${y + 3}" r="10" fill="#282828" stroke="#a0a0a0" stroke-width="4"/>`,
    );
  }
  return inkPrint(art.join(""), 0x4d494449);
}
