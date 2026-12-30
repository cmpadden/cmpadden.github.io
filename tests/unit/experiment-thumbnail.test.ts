import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import sharp from "sharp";
import { experimentLinks } from "../../data/experiments.mjs";

const run = (...args: string[]) =>
  spawnSync(
    process.execPath,
    ["scripts/generate-experiment-thumbnail.mjs", ...args],
    {
      encoding: "utf8",
      env: { ...process.env, OPENAI_API_KEY: "" },
    },
  );

const liveCover = "public/images/previews/yam.webp";

test("yam's recipe is repeatable and stages a comparison without publishing", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "experiment-thumbnail-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const stage = join(dir, "yam.webp");
  const published = readFileSync(liveCover);

  const result = run("--experiment", "yam", "--output", stage);
  assert.equal(result.status, 0, result.stderr);
  const first = readFileSync(stage);
  const repeated = run("--experiment", "yam", "--output", stage);
  assert.equal(repeated.status, 0, repeated.stderr);
  assert.ok(first.equals(readFileSync(stage)));
  assert.deepEqual(readFileSync(liveCover), published);
  const comparison = await sharp(join(dir, "yam.comparison.png")).metadata();
  assert.equal(comparison.format, "png");
  assert.ok(comparison.width! > comparison.height!);
});

test("AI is opt-in and its prompt is available offline", () => {
  const args = ["--experiment", "photos.colton.boo", "--dry-run"];
  const implicit = run(...args);
  assert.equal(implicit.status, 0, implicit.stderr);
  assert.match(implicit.stdout, /Source: recipe \(darkroom\)/);

  const explicit = run(
    ...args,
    "--ai",
    "--direction",
    "Emphasize the exposure bands",
  );
  assert.equal(explicit.status, 0, explicit.stderr);
  assert.match(explicit.stdout, /Source: AI/);
  assert.match(explicit.stdout, /Emphasize the exposure bands/);
});

test("every experiment, including hidden entries, has a local cover recipe", () => {
  for (const { title, thumbnailRecipe } of experimentLinks) {
    assert.ok(thumbnailRecipe, `${title} is missing a recipe`);
    const result = run("--experiment", title, "--dry-run");
    assert.equal(result.status, 0, result.stderr);
    assert.ok(result.stdout.includes(`Source: recipe (${thumbnailRecipe})`));
  }
});

test("staging cannot write directly to a live cover", () => {
  const result = run("--experiment", "yam", "--output", liveCover);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /then use --apply/);
});

test("apply rejects invalid covers before replacing the live image", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "experiment-thumbnail-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const invalid = join(dir, "not-square.webp");
  await sharp({
    create: { width: 24, height: 16, channels: 3, background: "white" },
  })
    .webp()
    .toFile(invalid);
  const published = readFileSync(liveCover);
  const result = run("--experiment", "yam", "--apply", invalid);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /square, non-animated WebP/);
  assert.deepEqual(readFileSync(liveCover), published);
});
