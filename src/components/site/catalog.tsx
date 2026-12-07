import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { categories, colors, materials } from "@/config/site";
import type { Product } from "@/data/products";

export type CatalogFilters = {
  q?: string | undefined;
  subcategory?: string | undefined;
  material?: string | undefined;
  color?: string | undefined;
  sort?: "featured" | "name" | undefined;
};

export function filterProducts(items: Product[], filters: CatalogFilters) {
  const query = filters.q?.trim().toLocaleLowerCase("fr") ?? "";
  const matching = items.filter((product) => {
    const matchesText = !query || `${product.name} ${product.category} ${product.description}`.toLocaleLowerCase("fr").includes(query);
    const matchesSubcategory = !filters.subcategory || product.subcategory === filters.subcategory;
    const matchesMaterial = !filters.material || product.materials.includes(filters.material);
    const matchesColor = !filters.color || product.colors.includes(filters.color);
    return matchesText && matchesSubcategory && matchesMaterial && matchesColor;
  });
  if (filters.sort === "name") return matching.sort((a, b) => a.name.localeCompare(b.name, "fr"));
  return matching.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
}

export function ProductFilters({
  items,
  filters,
  onChange,
  showCategories = false,
}: {
  items: Product[];
  filters: CatalogFilters;
  onChange: (patch: Partial<CatalogFilters>) => void;
  showCategories?: boolean;
}) {
  const subcategories = Array.from(new Set(items.map((product) => product.subcategory))).sort((a, b) => a.localeCompare(b, "fr"));

  return (
    <div className="catalog-tools">
      {showCategories && (
        <div className="catalog-category-links" aria-label="Filtrer par collection">
          {categories.map((category) => (
            <a key={category.slug} href={`/collections/${category.slug}`} className="category-chip">
              {category.title}
            </a>
          ))}
        </div>
      )}
      <div className="catalog-filter-row">
        <label className="catalog-search">
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">Rechercher un modèle</span>
          <input
            type="search"
            value={filters.q ?? ""}
            onChange={(event) => onChange({ q: event.target.value || undefined })}
            placeholder="Rechercher un modèle"
          />
        </label>
        <label className="catalog-select-wrap">
          <span className="sr-only">Sous-catégorie</span>
          <select value={filters.subcategory ?? ""} onChange={(event) => onChange({ subcategory: event.target.value || undefined })}>
            <option value="">Toutes les formes</option>
            {subcategories.map((subcategory) => <option value={subcategory} key={subcategory}>{subcategory}</option>)}
          </select>
        </label>
        <label className="catalog-select-wrap">
          <span className="sr-only">Matière</span>
          <select value={filters.material ?? ""} onChange={(event) => onChange({ material: event.target.value || undefined })}>
            <option value="">Toutes les matières</option>
            {materials.map((material) => <option value={material} key={material}>{material}</option>)}
          </select>
        </label>
        <label className="catalog-select-wrap">
          <span className="sr-only">Tonalité</span>
          <select value={filters.color ?? ""} onChange={(event) => onChange({ color: event.target.value || undefined })}>
            <option value="">Toutes les teintes</option>
            {colors.map((color) => <option value={color.name} key={color.name}>{color.name}</option>)}
          </select>
        </label>
        <label className="catalog-select-wrap catalog-sort">
          <span className="sr-only">Trier les modèles</span>
          <select value={filters.sort ?? "featured"} onChange={(event) => onChange({ sort: event.target.value === "name" ? "name" : "featured" })}>
            <option value="featured">À découvrir</option>
            <option value="name">Nom, A à Z</option>
          </select>
        </label>
      </div>
      {(filters.q || filters.subcategory || filters.material || filters.color) && (
        <Button type="button" variant="link" className="clear-filters" onClick={() => onChange({ q: undefined, subcategory: undefined, material: undefined, color: undefined })}>
          Effacer les filtres
        </Button>
      )}
    </div>
  );
}