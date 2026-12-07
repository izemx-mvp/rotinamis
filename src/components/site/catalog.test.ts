import { describe, expect, it } from "vitest";

import {
  filterProducts,
  filtersToSearch,
  searchToFilters,
  validateCatalogSearch,
} from "@/components/site/catalog";
import { products } from "@/data/products";

/** Simulates what the router does: raw query string -> validateSearch -> filters. */
function filtersFromUrl(query: string) {
  const raw = Object.fromEntries(new URLSearchParams(query));
  return searchToFilters(validateCatalogSearch(raw));
}

describe("catalog URL params", () => {
  it("parses French search params into filters", () => {
    expect(
      filtersFromUrl("q=miroir&forme=Miroirs+ronds&matiere=Raphia&teinte=Moutarde&tri=nom"),
    ).toEqual({
      q: "miroir",
      subcategory: "Miroirs ronds",
      material: "Raphia",
      color: "Moutarde",
      sort: "name",
    });
  });

  it("drops unknown materials, colours and sort values instead of failing", () => {
    const search = validateCatalogSearch({
      matiere: "Plastique",
      teinte: "Fuchsia",
      tri: "prix",
      q: "",
    });
    expect(search).toEqual({});
  });

  it("round-trips filters to the URL without empty keys", () => {
    const search = filtersToSearch({ material: "Cannage", color: "Noir", sort: "featured" });
    expect(search).toEqual({ matiere: "Cannage", teinte: "Noir" });
    expect(searchToFilters(validateCatalogSearch(search))).toMatchObject({
      material: "Cannage",
      color: "Noir",
    });
  });
});

describe("filterProducts", () => {
  it("returns everything, featured first, without filters", () => {
    const result = filterProducts([...products], filtersFromUrl(""));
    expect(result).toHaveLength(products.length);
    const firstNonFeatured = result.findIndex((product) => !product.featured);
    expect(result.slice(firstNonFeatured).some((product) => product.featured)).toBe(false);
  });

  it("filters by material and colour from the URL", () => {
    const result = filterProducts([...products], filtersFromUrl("matiere=Raphia&teinte=Moutarde"));
    expect(result.length).toBeGreaterThan(0);
    for (const product of result) {
      expect(product.materials).toContain("Raphia");
      expect(product.colors).toContain("Moutarde");
    }
    expect(result.map((product) => product.slug)).toContain("miroir-anneau-raphia");
  });

  it("filters by subcategory (forme)", () => {
    const result = filterProducts([...products], filtersFromUrl("forme=Suspensions"));
    expect(result.map((product) => product.slug).sort()).toEqual(
      [
        "suspension-cloche",
        "suspension-dome",
        "suspension-geante-raphia",
        "suspension-nacre",
        "suspension-panier",
      ].sort(),
    );
  });

  it("searches text without accents or case and requires every word", () => {
    const accentless = filterProducts([...products], filtersFromUrl("q=GEANTE"));
    expect(accentless.map((product) => product.slug)).toEqual(["suspension-geante-raphia"]);
    const twoWords = filterProducts([...products], filtersFromUrl("q=miroir+noir"));
    // Every word must appear somewhere (name, description, colours…): "noir" matches the colour.
    expect(twoWords.every((p) => p.colors.includes("Noir") || /noir/i.test(p.name))).toBe(true);
    expect(twoWords.map((p) => p.slug)).toContain("miroir-ajoure-noir");
  });

  it("sorts by name with tri=nom", () => {
    const result = filterProducts([...products], filtersFromUrl("tri=nom"));
    const names = result.map((product) => product.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "fr")));
  });

  it("returns an empty list when nothing matches", () => {
    expect(filterProducts([...products], filtersFromUrl("q=introuvable"))).toEqual([]);
  });
});
