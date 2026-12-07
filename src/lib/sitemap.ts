import { categories } from "@/config/site";
import { products } from "@/data/products";
import { projects } from "@/data/projects";

export const staticPaths = [
  "/",
  "/collections",
  "/sur-mesure",
  "/realisations",
  "/atelier",
  "/contact",
  "/mentions-legales",
] as const;

/** Every public path of the site: static pages, categories, products and projects. */
export function sitemapPaths(): string[] {
  return [
    ...staticPaths,
    ...categories.map((category) => `/collections/${category.slug}`),
    ...products.map((product) => `/collections/${product.categorySlug}/${product.slug}`),
    ...projects.map((project) => `/realisations/${project.slug}`),
  ];
}

const escapeXml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function buildSitemapXml(origin: string) {
  const base = origin.replace(/\/$/, "");
  const urls = sitemapPaths().map((path) => {
    const priority = path === "/" ? "1.0" : path.split("/").length <= 2 ? "0.8" : "0.6";
    return `  <url><loc>${escapeXml(`${base}${path}`)}</loc><priority>${priority}</priority></url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}
