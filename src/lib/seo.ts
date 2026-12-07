import { site } from "@/config/site";
import type { Product } from "@/data/products";

type HeadOptions = {
  title: string;
  description: string;
  /** Path of the page, e.g. "/collections". Used for og:url / canonical when site.url is set. */
  path: string;
  image?: string | undefined;
  type?: "website" | "article" | "product";
};

export function absoluteUrl(path: string) {
  if (/^https?:\/\//.test(path)) return path;
  return site.url ? `${site.url}${path.startsWith("/") ? path : `/${path}`}` : path;
}

/** Per-route head(): French title, description and Open Graph tags. */
export function pageHead({ title, description, path, image, type = "website" }: HeadOptions) {
  const fullTitle = title.includes("Rotin Amis") ? title : `${title} · Rotin Amis`;
  const meta: Array<Record<string, string>> = [
    { title: fullTitle },
    { name: "description", content: description },
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:type", content: type === "product" ? "product" : type },
    { property: "og:locale", content: "fr_MA" },
    { property: "og:site_name", content: site.name },
    { name: "twitter:title", content: fullTitle },
    { name: "twitter:description", content: description },
  ];
  if (site.url) meta.push({ property: "og:url", content: absoluteUrl(path) });
  if (image) {
    meta.push({ property: "og:image", content: absoluteUrl(image) });
    meta.push({ name: "twitter:image", content: absoluteUrl(image) });
  }
  const links = site.url ? [{ rel: "canonical", href: absoluteUrl(path) }] : [];
  return { meta, links };
}

export function jsonLdScript(data: unknown) {
  return { type: "application/ld+json", children: JSON.stringify(data) };
}

export function localBusinessJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    name: site.name,
    description:
      "Atelier artisanal de rotin, raphia, cannage et osier : miroirs, luminaires, mobilier et vannerie faits main, en série ou sur mesure.",
    ...(site.url ? { url: site.url, "@id": `${site.url}/#atelier` } : {}),
    telephone: "+212600742189",
    address: {
      "@type": "PostalAddress",
      streetAddress: site.street,
      addressLocality: site.locality,
      addressRegion: site.region,
      addressCountry: site.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: site.coordinates.lat,
      longitude: site.coordinates.lng,
    },
    sameAs: [site.instagramUrl],
  };
}

/** Product JSON-LD — deliberately without price or offers. */
export function productJsonLd(product: Product, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((image) => absoluteUrl(image)),
    category: `${product.category} > ${product.subcategory}`,
    material: product.materials.join(", "),
    color: product.colors.join(", "),
    brand: { "@type": "Brand", name: site.name },
    ...(site.url ? { url: absoluteUrl(path) } : {}),
  };
}
