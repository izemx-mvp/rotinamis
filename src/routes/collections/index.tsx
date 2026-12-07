import { useCallback } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { CtaBand, PageHero } from "@/components/site/blocks";
import { CatalogView } from "@/components/site/catalog-view";
import {
  filtersToSearch,
  searchToFilters,
  validateCatalogSearch,
  type CatalogFilters,
} from "@/components/site/catalog";
import { products } from "@/data/products";
import { getProductBySlug } from "@/data/products";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/collections/")({
  validateSearch: validateCatalogSearch,
  head: () =>
    pageHead({
      title: "Collections : miroirs, luminaires, mobilier et vannerie en rotin",
      description:
        "Toutes les pièces de l'atelier Rotin Amis : miroirs, suspensions, fauteuils, tabourets, décoration murale et paniers en rotin, raphia, cannage et osier. Filtrez par matière et par teinte.",
      path: "/collections",
    }),
  component: CollectionsPage,
});

function CollectionsPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/collections/" });
  const filters = searchToFilters(search);
  const onChange = useCallback(
    (patch: Partial<CatalogFilters>) =>
      void navigate({
        search: (previous) => filtersToSearch({ ...searchToFilters(previous), ...patch }),
        replace: true,
        resetScroll: false,
      }),
    [navigate],
  );
  return (
    <>
      <PageHero
        eyebrow="Collections"
        title="Toutes nos pièces,"
        accent="faites main"
        lead="Miroirs, luminaires, mobilier, décoration murale et vannerie. Chaque modèle existe en plusieurs teintes et peut être adapté à vos dimensions."
        image={getProductBySlug("suspension-nacre")?.image}
        detailImage={getProductBySlug("miroir-anneau-raphia")?.image}
        imageAlt="Suspension Nacre en rotin tressé"
        crumbs={[{ label: "Collections" }]}
      />
      <CatalogView items={products} filters={filters} onChange={onChange} />
      <CtaBand
        eyebrow="Vous ne trouvez pas votre pièce ?"
        title="L'atelier la fabrique"
        accent="sur mesure"
        text="Une forme vue ailleurs, une dimension particulière, une couleur précise : décrivez-nous votre idée, nous vous proposons une pièce et un devis."
      />
    </>
  );
}
