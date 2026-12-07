import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import { LogoMark } from "@/components/site/brand";
import { ProductCard } from "@/components/site/cards";
import {
  filterProducts,
  hasActiveFilters,
  ProductFilters,
  type CatalogFilters,
} from "@/components/site/catalog";
import type { Product } from "@/data/products";

export function CatalogView({
  items,
  filters,
  onChange,
  activeCategory,
}: {
  items: Product[];
  filters: CatalogFilters;
  onChange: (patch: Partial<CatalogFilters>) => void;
  activeCategory?: string;
}) {
  const reduceMotion = useReducedMotion();
  const results = filterProducts([...items], filters);
  return (
    <section className="section-tight" aria-label="Catalogue">
      <div className="container-site">
        <ProductFilters
          items={items}
          filters={filters}
          onChange={onChange}
          activeCategory={activeCategory}
        />
        <div className="catalog-meta mb-6">
          <p aria-live="polite">
            {results.length} pièce{results.length > 1 ? "s" : ""}
            {hasActiveFilters(filters) ? " correspondent à votre recherche" : ""}
          </p>
          <p>
            Aucun prix affiché : chaque pièce est chiffrée selon vos dimensions et votre teinte.
          </p>
        </div>
        {results.length === 0 ? (
          <div className="catalog-empty">
            <LogoMark />
            <h2>Aucune pièce ne correspond</h2>
            <p className="max-w-md text-muted-foreground">
              Essayez une autre matière ou une autre teinte… ou demandez-nous de la fabriquer :
              c'est notre métier.
            </p>
            <button
              type="button"
              className="btn btn-night"
              onClick={() =>
                onChange({
                  q: undefined,
                  subcategory: undefined,
                  material: undefined,
                  color: undefined,
                })
              }
            >
              Effacer les filtres
            </button>
          </div>
        ) : (
          <motion.div layout={!reduceMotion} className="product-grid">
            <AnimatePresence mode="popLayout" initial={false}>
              {results.map((product, index) => (
                <motion.div
                  key={product.id}
                  layout={!reduceMotion}
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ProductCard product={product} index={index} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
}
