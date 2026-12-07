import { useCallback } from "react";
import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";

import { CtaBand, PageHero } from "@/components/site/blocks";
import { CatalogView } from "@/components/site/catalog-view";
import { getCategoryImage } from "@/components/site/cards";
import {
  filtersToSearch,
  searchToFilters,
  validateCatalogSearch,
  type CatalogFilters,
} from "@/components/site/catalog";
import { getCategory } from "@/config/site";
import { products } from "@/data/products";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/collections/$category/")({
  validateSearch: validateCatalogSearch,
  loader: ({ params }) => {
    const category = getCategory(params.category);
    if (!category) throw notFound();
    return { category };
  },
  head: ({ loaderData, params }) => {
    const category = loaderData?.category;
    if (!category) return { meta: [{ title: "Collection introuvable · Rotin Amis" }] };
    return pageHead({
      title: `${category.title} en rotin, raphia et cannage`,
      description: `${category.description} Fait main à Salé, en collection ou sur mesure.`,
      path: `/collections/${params.category}`,
      image: getCategoryImage(category.slug),
    });
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { category } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/collections/$category/" });
  const items = products.filter((product) => product.categorySlug === category.slug);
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
        eyebrow={category.eyebrow}
        title={category.title}
        lead={category.description}
        image={getCategoryImage(category.slug)}
        detailImage={items.find((item) => item.image !== getCategoryImage(category.slug))?.image}
        imageAlt={`${category.title} Rotin Amis`}
        crumbs={[{ label: "Collections", to: "/collections" }, { label: category.title }]}
      />
      <CatalogView
        items={items}
        filters={filters}
        onChange={onChange}
        activeCategory={category.slug}
      />
      <CtaBand
        eyebrow="Sur mesure"
        title="Une autre taille, une autre teinte ?"
        accent="Demandez-nous"
        message={`Bonjour Rotin Amis, je cherche une pièce sur mesure (${category.title.toLowerCase()}).`}
      />
    </>
  );
}
