import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { z } from "zod";

import { categories, colors, materials, type Material } from "@/config/site";
import type { Product } from "@/data/products";

export type CatalogFilters = {
  q?: string | undefined;
  subcategory?: string | undefined;
  material?: string | undefined;
  color?: string | undefined;
  sort?: "featured" | "name" | undefined;
};

/**
 * URL search params of the catalog (French keys):
 *   /collections?q=miroir&forme=Suspensions&matiere=Rotin&teinte=Naturel&tri=nom
 * Unknown or malformed values are dropped instead of throwing.
 */
const optionalText = z
  .string()
  .trim()
  .max(80)
  .optional()
  .catch(undefined)
  .transform((value) => (value ? value : undefined));

export const catalogSearchSchema = z.object({
  q: optionalText,
  forme: optionalText,
  matiere: z.enum(materials).optional().catch(undefined),
  teinte: z
    .enum(colors.map((color) => color.name) as [string, ...string[]])
    .optional()
    .catch(undefined),
  tri: z.enum(["nom"]).optional().catch(undefined),
});

/** All keys optional, so links to the catalog don't have to pass search params. */
export type CatalogSearch = {
  q?: string;
  forme?: string;
  matiere?: Material;
  teinte?: string;
  tri?: "nom";
};

export function validateCatalogSearch(raw: Record<string, unknown>): CatalogSearch {
  const parsed = catalogSearchSchema.parse(raw);
  // Keep the URL minimal: no undefined keys.
  return Object.fromEntries(
    Object.entries(parsed).filter(([, value]) => value !== undefined),
  ) as CatalogSearch;
}

export function searchToFilters(search: CatalogSearch): CatalogFilters {
  return {
    q: search.q,
    subcategory: search.forme,
    material: search.matiere,
    color: search.teinte,
    sort: search.tri === "nom" ? "name" : "featured",
  };
}

export function filtersToSearch(filters: CatalogFilters): CatalogSearch {
  const search: CatalogSearch = {};
  if (filters.q) search.q = filters.q;
  if (filters.subcategory) search.forme = filters.subcategory;
  if (filters.material) search.matiere = filters.material as Material;
  if (filters.color) search.teinte = filters.color;
  if (filters.sort === "name") search.tri = "nom";
  return search;
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLocaleLowerCase("fr");
}

export function filterProducts(items: Product[], filters: CatalogFilters) {
  const terms = normalize(filters.q?.trim() ?? "")
    .split(/\s+/)
    .filter(Boolean);
  const matching = items.filter((product) => {
    const haystack = normalize(
      `${product.name} ${product.category} ${product.subcategory} ${product.description} ${product.materials.join(" ")} ${product.colors.join(" ")}`,
    );
    const matchesText = terms.every((term) => haystack.includes(term));
    const matchesSubcategory = !filters.subcategory || product.subcategory === filters.subcategory;
    const matchesMaterial = !filters.material || product.materials.includes(filters.material);
    const matchesColor = !filters.color || product.colors.includes(filters.color);
    return matchesText && matchesSubcategory && matchesMaterial && matchesColor;
  });
  if (filters.sort === "name") return matching.sort((a, b) => a.name.localeCompare(b.name, "fr"));
  return matching.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
}

export function hasActiveFilters(filters: CatalogFilters) {
  return Boolean(filters.q || filters.subcategory || filters.material || filters.color);
}

export function ProductFilters({
  items,
  filters,
  onChange,
  activeCategory,
}: {
  items: Product[];
  filters: CatalogFilters;
  onChange: (patch: Partial<CatalogFilters>) => void;
  /** Category slug of the current page, or undefined on /collections. */
  activeCategory?: string | undefined;
}) {
  const subcategories = Array.from(new Set(items.map((product) => product.subcategory))).sort(
    (a, b) => a.localeCompare(b, "fr"),
  );
  const availableMaterials = materials.filter((material) =>
    items.some((p) => p.materials.includes(material)),
  );
  const availableColors = colors.filter((color) =>
    items.some((p) => p.colors.includes(color.name)),
  );

  // Debounced search field so the URL isn't rewritten on every keystroke.
  const [query, setQuery] = useState(filters.q ?? "");
  useEffect(() => setQuery(filters.q ?? ""), [filters.q]);
  useEffect(() => {
    if ((filters.q ?? "") === query) return;
    const timer = window.setTimeout(() => onChange({ q: query.trim() || undefined }), 280);
    return () => window.clearTimeout(timer);
  }, [query, filters.q, onChange]);

  const keepSearch = filtersToSearch({ ...filters, subcategory: undefined });

  return (
    <div className="catalog-tools">
      <nav className="catalog-category-links" aria-label="Collections">
        <Link
          to="/collections"
          search={keepSearch}
          className="category-chip"
          activeOptions={{ exact: true, includeSearch: false }}
        >
          Toutes les pièces
        </Link>
        {categories.map((category) => (
          <Link
            key={category.slug}
            to="/collections/$category"
            params={{ category: category.slug }}
            search={keepSearch}
            className="category-chip"
            activeOptions={{ includeSearch: false }}
          >
            {category.title}
          </Link>
        ))}
      </nav>

      <div className="catalog-filter-row">
        <label className="catalog-search">
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">Rechercher un modèle</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher un modèle, une matière…"
            enterKeyHint="search"
          />
        </label>
        {subcategories.length > 1 ? (
          <div className="chip-row" role="group" aria-label="Forme">
            {subcategories.map((subcategory) => {
              const active = filters.subcategory === subcategory;
              return (
                <button
                  key={subcategory}
                  type="button"
                  className="category-chip"
                  aria-pressed={active}
                  onClick={() => onChange({ subcategory: active ? undefined : subcategory })}
                >
                  {subcategory}
                </button>
              );
            })}
          </div>
        ) : (
          <span />
        )}
        <label className="catalog-select-wrap catalog-sort">
          <span className="sr-only">Trier les modèles</span>
          <select
            value={filters.sort ?? "featured"}
            onChange={(event) =>
              onChange({ sort: event.target.value === "name" ? "name" : "featured" })
            }
          >
            <option value="featured">À découvrir</option>
            <option value="name">Nom, A à Z</option>
          </select>
        </label>
      </div>

      <div className="catalog-facets">
        <span className="facet-label" id="facet-material">
          Matière
        </span>
        <div className="chip-row" role="group" aria-labelledby="facet-material">
          {availableMaterials.map((material) => {
            const active = filters.material === material;
            return (
              <button
                key={material}
                type="button"
                className="category-chip"
                aria-pressed={active}
                onClick={() => onChange({ material: active ? undefined : material })}
              >
                {material}
              </button>
            );
          })}
        </div>
        <span className="facet-label" id="facet-color">
          Teinte
        </span>
        <div className="swatch-list" role="group" aria-labelledby="facet-color">
          {availableColors.map((color) => {
            const active = filters.color === color.name;
            return (
              <button
                key={color.name}
                type="button"
                className={`swatch ${color.className}`}
                aria-pressed={active}
                title={color.name}
                onClick={() => onChange({ color: active ? undefined : color.name })}
              >
                <span className="sr-only">{color.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {hasActiveFilters(filters) && (
        <div>
          <button
            type="button"
            className="clear-filters inline-flex items-center gap-1"
            onClick={() => {
              setQuery("");
              onChange({
                q: undefined,
                subcategory: undefined,
                material: undefined,
                color: undefined,
              });
            }}
          >
            <X size={15} aria-hidden="true" /> Effacer les filtres
          </button>
        </div>
      )}
    </div>
  );
}
