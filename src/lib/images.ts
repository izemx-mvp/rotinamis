/**
 * Image registry.
 *
 * Every folder is read with a single eager import.meta.glob, so dropping a file in
 * src/assets/<folder>/ is enough for it to appear on the site:
 *
 *   src/assets/products/<slug>.webp        main product photo
 *   src/assets/products/<slug>-2.webp ...  extra gallery shots, appended in order
 *   src/assets/projects/<slug>.webp (+ -2, -3 ...)
 *   src/assets/materials/<name>.webp       rotin, raphia, cannage, osier, lin
 *   src/assets/client/*.webp               workshop / client photos
 *
 * scripts/optimize-images.mjs writes a <name>@800.webp variant next to each file (used in
 * srcset) and records intrinsic sizes in src/assets/image-manifest.json. Both are optional:
 * a missing variant or size simply falls back to the full image and a 4:3 ratio.
 */
import manifest from "@/assets/image-manifest.json";

export type ImageMeta = { src: string; small?: string; width: number; height: number };

type Family = "mirror" | "lamp" | "chair" | "decor";

const productFiles = import.meta.glob<string>("@/assets/products/*.webp", {
  eager: true,
  import: "default",
});
const projectFiles = import.meta.glob<string>("@/assets/projects/*.webp", {
  eager: true,
  import: "default",
});
const materialFiles = import.meta.glob<string>("@/assets/materials/*.webp", {
  eager: true,
  import: "default",
});
const clientFiles = import.meta.glob<string>("@/assets/client/*.{webp,jpg,jpeg,png}", {
  eager: true,
  import: "default",
});
const rootFiles = import.meta.glob<string>("@/assets/*.webp", { eager: true, import: "default" });

const sizes = manifest as Record<string, { width: number; height: number }>;
const metaBySrc = new Map<string, ImageMeta>();

type Entry = { base: string; index: number; small: boolean; src: string; key: string };

const FILE_RE = /^(.+?)(?:-(\d+))?(@800)?\.(?:webp|jpe?g|png)$/i;

function parse(files: Record<string, string>, folder: string): Entry[] {
  return Object.entries(files).flatMap(([path, src]) => {
    const file = path.split("/").pop() ?? "";
    const match = FILE_RE.exec(file);
    if (!match) return [];
    const [, base = "", index, small] = match;
    return [
      {
        base,
        index: index ? Number(index) : 1,
        small: Boolean(small),
        src,
        key: folder === "." ? file.replace("@800", "") : `${folder}/${file.replace("@800", "")}`,
      },
    ];
  });
}

/** Groups files by base name → ordered list of main image URLs, and registers their meta. */
function group(files: Record<string, string>, folder: string) {
  const entries = parse(files, folder);
  const smallByKey = new Map(entries.filter((e) => e.small).map((e) => [e.key, e.src]));
  const groups = new Map<string, Entry[]>();
  for (const entry of entries) {
    if (entry.small) continue;
    const size = sizes[entry.key] ?? { width: 1200, height: 900 };
    const small = smallByKey.get(entry.key);
    metaBySrc.set(entry.src, { src: entry.src, ...(small ? { small } : {}), ...size });
    groups.set(entry.base, [...(groups.get(entry.base) ?? []), entry]);
  }
  const ordered = new Map<string, string[]>();
  for (const [base, list] of groups) {
    ordered.set(
      base,
      list.sort((a, b) => a.index - b.index).map((entry) => entry.src),
    );
  }
  return ordered;
}

const productImages = group(productFiles, "products");
const projectImages = group(projectFiles, "projects");
const materialImages = group(materialFiles, "materials");
const clientImages = group(clientFiles, "client");
const rootImages = group(rootFiles, ".");

function root(name: string) {
  return rootImages.get(name)?.[0] ?? "";
}

export const familyImages: Record<Family, string> = {
  mirror: root("product-mirror"),
  lamp: root("product-lamp"),
  chair: root("product-chair"),
  decor: root("product-decor"),
};

/** Home hero LCP image: hero-nuit when present, else hero-atelier. */
export const heroImage = root("hero-nuit") || root("hero-atelier");
export const atelierImage = root("hero-atelier") || heroImage;

export function getProductImages(slug: string, family: Family): string[] {
  return productImages.get(slug) ?? [familyImages[family]];
}

export function getProjectImages(slug: string, fallback: string): string[] {
  return projectImages.get(slug) ?? [fallback];
}

export function getMaterialImage(name: string): string | undefined {
  return materialImages.get(name.toLowerCase())?.[0];
}

/** Workshop / client photos, in file-name order. Empty until src/assets/client/ is filled. */
export function getClientImages(): string[] {
  return [...clientImages.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .flatMap(([, list]) => list);
}

export function getImageMeta(src: string): ImageMeta {
  return metaBySrc.get(src) ?? { src, width: 1200, height: 900 };
}

export function hasProductPhoto(slug: string) {
  return productImages.has(slug);
}
