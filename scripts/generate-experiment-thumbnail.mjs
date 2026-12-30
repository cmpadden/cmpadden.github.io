#!/usr/bin/env node

import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { basename, dirname, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { experimentLinks } from "../data/experiments.mjs";
import { renderConwayTrace } from "./thumbnail-recipes/conway-trace.mjs";
import {
  renderDarkroom,
  renderMountains,
  renderWaves,
} from "./thumbnail-recipes/optical-covers.mjs";
import { renderSpectrogramSweep } from "./thumbnail-recipes/spectrogram-sweep.mjs";
import {
  renderDotfileLinks,
  renderMatrixProduct,
  renderSequenceWalk,
  renderWindowSnap,
} from "./thumbnail-recipes/structural-covers.mjs";
import {
  renderChordIntervals,
  renderMetronome,
  renderMidiEvents,
  renderTabTracks,
} from "./thumbnail-recipes/timing-covers.mjs";
import { renderYamTiles } from "./thumbnail-recipes/yam-tiles.mjs";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const recipes = new Map([
  ["chord-intervals", renderChordIntervals],
  ["conway-trace", renderConwayTrace],
  ["darkroom", renderDarkroom],
  ["dotfile-links", renderDotfileLinks],
  ["matrix-product", renderMatrixProduct],
  ["metronome", renderMetronome],
  ["midi-events", renderMidiEvents],
  ["mountain-ridges", renderMountains],
  ["sequence-walk", renderSequenceWalk],
  ["spectrogram-sweep", renderSpectrogramSweep],
  ["tab-tracks", renderTabTracks],
  ["wave-phases", renderWaves],
  ["window-snap", renderWindowSnap],
  ["yam-tiles", renderYamTiles],
]);
const usage = `Usage: pnpm generate:experiment-thumbnail -- --experiment <title> [options]

By default, stage the cover and a comparison sheet in .cache/experiment-thumbnails/.

Options:
  --ai                Use the image model instead of a local recipe.
  --direction <text>  Additional art direction, with --ai only.
  --output <path>     Override the staged WebP path, not a published cover.
  --apply <path>      Publish a reviewed square WebP without regenerating it.
  --dry-run           Show the plan without writing files or making API calls.
  --help              Show this help message.

Available experiments:
${experimentLinks.map(({ title }) => `  - ${title}`).join("\n")}`;

function parseArgs(args) {
  const options = {};
  const flags = ["--ai", "--dry-run", "--help"];
  const values = ["--experiment", "--direction", "--output", "--apply"];

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--") continue;
    if (flags.includes(arg)) {
      options[arg.slice(2)] = true;
    } else if (values.includes(arg)) {
      const value = args[index + 1];
      if (!value || value.startsWith("--")) {
        throw new Error(`Missing value for ${arg}.\n\n${usage}`);
      }
      options[arg.slice(2)] = value;
      index += 1;
    } else {
      throw new Error(`Unknown argument: ${arg}\n\n${usage}`);
    }
  }
  return options;
}

function coverPath(experiment) {
  return resolve(projectRoot, `public${experiment.img}`);
}

function buildPrompt(experiment, direction) {
  const context = [
    `Experiment title: ${experiment.title}`,
    `Experiment description: ${experiment.description}`,
    experiment.thumbnailPrompt &&
      `Art direction: ${experiment.thumbnailPrompt}`,
    direction && `Additional direction: ${direction}`,
  ]
    .filter(Boolean)
    .join("\n");

  return `Create an abstract 1:1 cover for a creative web experiment. Pick a concrete behavior of the project and make the composition embody it through geometry, layering, rhythm, or texture. Base it on what the project does, not on a visual pun on its name. Use a high-contrast monochrome print treatment, with restrained grain, stippling, or halftone. Prioritize a strong silhouette with only a few large shapes: it should read at 64 px. Avoid words, letters, mascots, logos, UI mockups, screenshots, watermarks, and photorealistic stock imagery.

${context}`;
}

async function generateWithAI(prompt) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is required with --ai.");
  }

  const response = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_IMAGE_MODEL ?? "gpt-image-1",
      prompt,
      size: "1024x1024",
      quality: "medium",
      output_format: "webp",
      output_compression: 85,
    }),
  });

  if (!response.ok) {
    throw new Error(
      `OpenAI Images API request failed (${response.status}): ${await response.text()}`,
    );
  }

  const data = await response.json();
  const image = data.data?.[0]?.b64_json;
  if (!image) {
    throw new Error("OpenAI Images API response did not include image data.");
  }
  return Buffer.from(image, "base64");
}

async function writeAtomic(path, bytes) {
  await mkdir(dirname(path), { recursive: true });
  const temporary = resolve(dirname(path), `.${randomUUID()}.tmp`);
  try {
    await writeFile(temporary, bytes, { flag: "wx" });
    await rename(temporary, path);
  } finally {
    await rm(temporary, { force: true });
  }
}

async function validateCover(bytes) {
  const { format, width, height, pages } = await sharp(bytes).metadata();
  if (format !== "webp" || !width || width !== height || (pages ?? 1) !== 1) {
    throw new Error("A cover must be a square, non-animated WebP.");
  }
}

const xmlEscape = (text) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

async function comparisonSheet(experiment, candidate) {
  const indexed = experimentLinks.map((entry, index) => ({ entry, index }));
  const selected = experimentLinks.indexOf(experiment);
  const neighbors = indexed
    .filter(({ entry }) => entry !== experiment && !entry.hidden && entry.img)
    .sort((a, b) => Math.abs(a.index - selected) - Math.abs(b.index - selected))
    .slice(0, 4);
  const entries = [...neighbors, { entry: experiment, index: selected }].sort(
    (a, b) => a.index - b.index,
  );
  const tiles = [];
  for (const { entry } of entries) {
    const isCurrent = entry === experiment;
    const current = await readFile(coverPath(entry)).catch((error) => {
      if (error.code !== "ENOENT") throw error;
      return null;
    });
    if (current) {
      tiles.push({
        label: isCurrent ? `${entry.title} / current` : entry.title,
        image: current,
      });
    }
    if (isCurrent)
      tiles.push({ label: `${entry.title} / candidate`, image: candidate });
  }

  const gap = 12;
  const tileSize = 192;
  const layers = [];
  for (const [index, { label, image }] of tiles.entries()) {
    const left = gap + index * (tileSize + gap);
    const caption = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${tileSize}" height="24"><text x="0" y="16" fill="#e5e5e5" font-family="sans-serif" font-size="13">${xmlEscape(label)}</text></svg>`,
    );
    const cover = await sharp(image)
      .rotate()
      .resize(tileSize, tileSize)
      .grayscale()
      .png()
      .toBuffer();
    const thumbnail = await sharp(cover).resize(64, 64).png().toBuffer();
    layers.push(
      { input: caption, left, top: gap },
      { input: cover, left, top: gap + 24 },
      { input: thumbnail, left, top: gap + 24 + tileSize + gap },
    );
  }

  return sharp({
    create: {
      width: gap + tiles.length * (tileSize + gap),
      height: gap * 3 + 24 + tileSize + 64,
      channels: 3,
      background: "#202020",
    },
  })
    .composite(layers)
    .png()
    .toBuffer();
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log(usage);
    return;
  }

  const name = options.experiment?.trim().toLowerCase();
  if (!name) throw new Error(`--experiment is required.\n\n${usage}`);
  const experiment = experimentLinks.find(
    ({ title }) => title.toLowerCase() === name,
  );
  if (!experiment)
    throw new Error(`Unknown experiment: ${options.experiment}\n\n${usage}`);
  if (
    !experiment.img?.startsWith("/images/previews/") ||
    extname(experiment.img) !== ".webp"
  ) {
    throw new Error(
      `${experiment.title} must define a WebP cover under /images/previews/.`,
    );
  }

  const liveCover = coverPath(experiment);
  if (options.apply) {
    if (options.ai || options.direction || options.output) {
      throw new Error(
        "--apply cannot be combined with --ai, --direction, or --output.",
      );
    }
    const source = resolve(projectRoot, options.apply);
    if (options["dry-run"]) {
      console.log(`Publish: ${source}\nLive cover: ${liveCover}`);
      return;
    }
    const image = await readFile(source);
    await validateCover(image);
    await writeAtomic(liveCover, image);
    console.log(`Published ${liveCover}`);
    return;
  }

  if (options.direction && !options.ai)
    throw new Error("--direction requires --ai.");
  const render = recipes.get(experiment.thumbnailRecipe);
  if (!options.ai && !render) {
    throw new Error(
      experiment.thumbnailRecipe
        ? `Unknown recipe: ${experiment.thumbnailRecipe}`
        : `${experiment.title} has no local recipe. Use --ai to generate with the image model.`,
    );
  }

  const stage = resolve(
    projectRoot,
    options.output ?? `.cache/experiment-thumbnails/${basename(liveCover)}`,
  );
  if (extname(stage) !== ".webp")
    throw new Error("The staged output path must end in .webp.");
  if (
    experimentLinks.some((entry) => entry.img && stage === coverPath(entry))
  ) {
    throw new Error(
      "--output cannot overwrite a live cover. Stage the cover, then use --apply.",
    );
  }
  const sheet = `${stage.slice(0, -5)}.comparison.png`;
  const prompt = options.ai
    ? buildPrompt(experiment, options.direction)
    : undefined;
  if (options["dry-run"]) {
    console.log(
      `Source: ${options.ai ? "AI" : `recipe (${experiment.thumbnailRecipe})`}\nStaged cover: ${stage}\nComparison: ${sheet}\nLive cover: ${liveCover}`,
    );
    if (prompt) console.log(`\nPrompt:\n${prompt}`);
    return;
  }

  const candidate = prompt ? await generateWithAI(prompt) : await render();
  await validateCover(candidate);
  await writeAtomic(sheet, await comparisonSheet(experiment, candidate));
  await writeAtomic(stage, candidate);
  console.log(
    `Staged cover: ${stage}\nReview: ${sheet}\nUse --apply <path> to publish the reviewed WebP.`,
  );
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
