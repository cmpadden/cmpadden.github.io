---
name: generate-experiment-thumbnail
description: Stages a WebP cover and a comparison sheet for an experiment, using its deterministic recipe or an explicitly requested image model. Use when an experiment needs a new or refreshed cover image.
compatibility: Uses the project's Node.js version and Sharp. Only AI mode requires OPENAI_API_KEY.
---

# Generate an experiment thumbnail

Experiment metadata in `data/experiments.mjs` defines the title, description, live image path, optional `thumbnailRecipe`, and optional `thumbnailPrompt` for AI art direction.

1. Start with a concrete behavior of the project, not its name. Decide what the shapes do to express that behavior. For yam, sheets are windows and the tiles on each sheet are panes. Keep shapes bold enough for 64 px and use monochrome print texture to fit the other covers. Avoid literal UI, logos, mascots, and readable text.
2. Prefer a local recipe when the composition can be specified with geometry or data. Put the renderer in `scripts/thumbnail-recipes/`, register it in `scripts/generate-experiment-thumbnail.mjs`, and set `thumbnailRecipe` in the metadata. Use fixed inputs and seed any noise. Generate the candidate without touching the live image:

   ```bash
   pnpm generate:experiment-thumbnail -- --experiment yam
   ```

   Use `--ai` to opt into the image model; `--direction` adds one-off art direction in that mode. The model defaults to `gpt-image-1` unless `OPENAI_IMAGE_MODEL` is set:

   ```bash
   OPENAI_API_KEY=... pnpm generate:experiment-thumbnail -- \
     --experiment photos.colton.boo --ai \
     --direction "Use a softly edged off-white form and coarse monochrome dithering"
   ```

3. Open the printed `.comparison.png` path and review the cover at 192 px and 64 px alongside its neighbors and current cover. By default the WebP and sheet are staged in `.cache/experiment-thumbnails/`. Use `--output <path.webp>` to stage them elsewhere, or `--dry-run` to print the plan and any prompt without writing files or calling the model.
4. Apply the exact reviewed WebP only after approval, then rebuild responsive images:

   ```bash
   pnpm generate:experiment-thumbnail -- --experiment yam \
     --apply .cache/experiment-thumbnails/yam.webp
   node scripts/generate-responsive-images.mjs
   ```
