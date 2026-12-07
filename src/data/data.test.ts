import { describe, expect, it } from "vitest";

import { categories, colors } from "@/config/site";
import { getRelatedProducts, products } from "@/data/products";
import { projects } from "@/data/projects";
import { buildSitemapXml, sitemapPaths } from "@/lib/sitemap";

const palette = new Set<string>(colors.map((color) => color.name));

describe("products", () => {
  it("has at least 38 products with unique ids and slugs", () => {
    expect(products.length).toBeGreaterThanOrEqual(38);
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
    expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
  });

  it("keeps the original ids stable (stored in visitors' selections)", () => {
    expect(products[0]?.id).toBe("rotin-1");
    expect(products[0]?.slug).toBe("miroir-soleil");
    expect(products.find((p) => p.slug === "set-de-paniers-tresses")?.id).toBe("rotin-32");
  });

  it("includes the six workshop pieces with the required slugs", () => {
    const slugs = products.map((p) => p.slug);
    for (const slug of [
      "miroir-anneau-raphia",
      "miroir-ajoure-noir",
      "suspension-geante-raphia",
      "lampadaire-fuseau",
      "fauteuil-cocon",
      "tabouret-cannage",
    ]) {
      expect(slugs).toContain(slug);
    }
    expect(products.find((p) => p.slug === "miroir-anneau-raphia")?.colors).toEqual([
      "Moutarde",
      "Orange",
      "Rouge",
      "Vert",
      "Naturel",
    ]);
  });

  it("fills every new field with usable values and no prices", () => {
    for (const product of products) {
      expect(product.images.length).toBeGreaterThan(0);
      expect(product.image).toBe(product.images[0]);
      expect(product.dimensions.length).toBeGreaterThan(3);
      expect(product.finish.length).toBeGreaterThan(3);
      expect(["Intérieur", "Intérieur & extérieur abrité"]).toContain(product.usage);
      expect(product.leadTime.length).toBeGreaterThan(3);
      expect(typeof product.customizable).toBe("boolean");
      expect(product).not.toHaveProperty("price");
      expect(categories.map((c) => c.slug)).toContain(product.categorySlug);
    }
  });

  it("only uses the workshop palette (no Terracotta / Vert sauge left)", () => {
    for (const product of products) {
      for (const color of product.colors) expect(palette.has(color)).toBe(true);
    }
  });

  it("resolves related products to existing pieces, never itself", () => {
    for (const product of products) {
      const ids = new Set(products.map((p) => p.id));
      for (const id of product.relatedIds ?? []) expect(ids.has(id)).toBe(true);
      expect(getRelatedProducts(product).some((p) => p.id === product.id)).toBe(false);
    }
  });

  it("picks up gallery shots named <slug>-2.webp in order", () => {
    const anneau = products.find((p) => p.slug === "miroir-anneau-raphia");
    expect(anneau?.images.length).toBeGreaterThanOrEqual(3);
  });
});

describe("projects", () => {
  it("uses exactly the six project slugs", () => {
    expect(projects.map((p) => p.slug)).toEqual([
      "restaurant-bar-suspensions",
      "cuisine-riad-tabourets",
      "showroom-boutique",
      "stand-salon-professionnel",
      "villa-salon",
      "cafe-terrasse",
    ]);
  });

  it("links only to existing products", () => {
    const slugs = new Set(products.map((p) => p.slug));
    for (const project of projects) {
      expect(project.images.length).toBeGreaterThan(0);
      for (const slug of project.products) expect(slugs.has(slug)).toBe(true);
    }
  });
});

describe("sitemap", () => {
  it("lists static pages, categories, every product and every project", () => {
    const paths = sitemapPaths();
    expect(paths).toContain("/");
    expect(paths).toContain("/collections/luminaires");
    expect(paths).toContain("/collections/mobilier/tabouret-cannage");
    expect(paths).toContain("/realisations/villa-salon");
    expect(paths.length).toBe(7 + categories.length + products.length + projects.length);
    const xml = buildSitemapXml("https://example.ma/");
    expect(xml).toContain("<loc>https://example.ma/collections/miroirs</loc>");
    expect(xml).not.toContain("example.ma//");
  });
});
