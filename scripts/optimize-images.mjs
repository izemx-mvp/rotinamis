#!/usr/bin/env node
/**
 * Optimise every image under src/assets/.
 *
 *   node scripts/optimize-images.mjs          (or: npm run images)
 *
 * - JPEG/PNG files are converted to WebP next to the original (the original is left in place
 *   and is never bundled: the site only imports .webp files).
 * - WebP files wider than 1600 px or heavier than 400 kB are resized to max 1600 px and
 *   re-encoded at quality 78. Already-optimised files are left untouched, so the script is
 *   safe to run repeatedly.
 * - A <name>@800.webp variant is written for every image wider than 800 px (used in srcset).
 * - Intrinsic sizes are recorded in src/assets/image-manifest.json (explicit width/height).
 */
import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

// Work from in-memory buffers: on Windows sharp otherwise keeps the source file locked.
sharp.cache(false);
const load = async (file) => sharp(await readFile(file));

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assetsDir = path.join(root, "src", "assets");
const MAX = 1600;
const SMALL = 800;
const QUALITY = 78;
const MAX_BYTES = 400 * 1024;

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? walk(full) : [full];
    }),
  );
  return files.flat();
}

const kb = (bytes) => `${Math.round(bytes / 1024)} kB`;

async function main() {
  const all = await walk(assetsDir);
  const sources = all.filter(
    (file) => /\.(webp|jpe?g|png)$/i.test(file) && !/@800\.webp$/i.test(file),
  );
  const manifest = {};
  let saved = 0;

  // 1. Convert JPEG/PNG to WebP.
  for (const file of sources.filter((f) => /\.(jpe?g|png)$/i.test(f))) {
    const target = file.replace(/\.(jpe?g|png)$/i, ".webp");
    if (all.includes(target)) continue;
    await (
      await load(file)
    )
      .rotate()
      .resize({ width: MAX, height: MAX, fit: "inside", withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toFile(target);
    console.log(`converted  ${path.relative(root, file)} -> ${path.basename(target)}`);
    all.push(target);
  }

  const webps = all.filter((f) => /\.webp$/i.test(f) && !/@800\.webp$/i.test(f));

  for (const file of webps) {
    const rel = path.relative(assetsDir, file).split(path.sep).join("/");
    let info = await stat(file);
    let meta = await (await load(file)).metadata();

    // 2. Resize / recompress heavy images in place.
    if ((meta.width ?? 0) > MAX || (meta.height ?? 0) > MAX || info.size > MAX_BYTES) {
      const output = await (
        await load(file)
      )
        .resize({ width: MAX, height: MAX, fit: "inside", withoutEnlargement: true })
        .webp({ quality: QUALITY })
        .toBuffer();
      if (output.length < info.size) {
        await writeFile(file, output);
        saved += info.size - output.length;
        console.log(`optimised  ${rel}  ${kb(info.size)} -> ${kb(output.length)}`);
        info = await stat(file);
        meta = await sharp(output).metadata();
      }
    }

    // 3. 800 px variant.
    const smallFile = file.replace(/\.webp$/i, "@800.webp");
    if ((meta.width ?? 0) > SMALL) {
      let fresh = false;
      try {
        fresh = (await stat(smallFile)).mtimeMs >= info.mtimeMs;
      } catch {
        fresh = false;
      }
      if (!fresh) {
        await writeFile(
          smallFile,
          await (await load(file)).resize({ width: SMALL }).webp({ quality: QUALITY }).toBuffer(),
        );
        console.log(`variant    ${rel.replace(/\.webp$/, "@800.webp")}`);
      }
    }

    manifest[rel] = { width: meta.width, height: meta.height };
  }

  const sorted = Object.fromEntries(
    Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)),
  );
  await writeFile(
    path.join(assetsDir, "image-manifest.json"),
    `${JSON.stringify(sorted, null, 2)}\n`,
  );
  console.log(
    `\n${webps.length} images indexed in src/assets/image-manifest.json · ${kb(saved)} saved`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
