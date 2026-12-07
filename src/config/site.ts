export const site = {
  name: "Rotin Amis",
  tagline: "Atelier de rotin, raphia et cannage à Salé",
  address: "Route de Rabat, Sidi Bouknadel, Salé",
  street: "Route de Rabat",
  locality: "Sidi Bouknadel",
  region: "Salé",
  country: "MA",
  phone: "06 00 74 21 89",
  phoneHref: "tel:+212600742189",
  secondPhone: "06 63 29 31 99",
  secondPhoneHref: "tel:+212663293199",
  whatsapp: "212600742189",
  instagram: "@rotinamis",
  instagramUrl: "https://www.instagram.com/rotinamis/",
  coordinates: { lat: 34.124418, lng: -6.73794 },
  /**
   * Public origin used for canonical URLs, og:image and the sitemap when the request origin is
   * not available. Set VITE_SITE_URL (e.g. https://www.example.ma) once the domain is known.
   */
  url: (import.meta.env["VITE_SITE_URL"] as string | undefined)?.replace(/\/$/, "") ?? "",
};

export const categories = [
  {
    slug: "miroirs",
    title: "Miroirs",
    eyebrow: "Reflets tressés",
    description:
      "Soleils de rotin, anneaux de raphia colorés, arches et cannages : des miroirs façonnés à la main qui habillent un mur autant qu'ils l'éclairent.",
    imageKey: "mirror",
    cover: "miroir-anneau-raphia",
  },
  {
    slug: "luminaires",
    title: "Luminaires",
    eyebrow: "Lumière naturelle",
    description:
      "Suspensions, lampadaires et lampes à poser : le tressage filtre la lumière et dessine sur les murs des ombres douces et mouvantes.",
    imageKey: "lamp",
    cover: "suspension-nacre",
  },
  {
    slug: "mobilier",
    title: "Mobilier",
    eyebrow: "Assises & tables",
    description:
      "Fauteuils, tabourets, chaises, bancs et consoles : des structures en rotin solides, habillées de cannage ou de tressage serré.",
    imageKey: "chair",
    cover: "fauteuil-cocon",
  },
  {
    slug: "decoration-murale",
    title: "Décoration murale",
    eyebrow: "Matières à voir",
    description:
      "Disques, rosaces, éventails et compositions : des pièces murales en raphia et en rotin qui apportent relief et chaleur.",
    imageKey: "decor",
    cover: "disque-de-raphia",
  },
  {
    slug: "vannerie-rangement",
    title: "Vannerie & rangement",
    eyebrow: "Le geste du panier",
    description:
      "Paniers, corbeilles et rangements tressés en osier, rotin et raphia, pour ranger joliment au quotidien.",
    imageKey: "decor",
    cover: "set-de-paniers-tresses",
  },
] as const;

export type Category = (typeof categories)[number];
export type CategorySlug = Category["slug"];

export function getCategory(slug: string): Category | undefined {
  return categories.find((category) => category.slug === slug);
}

export const materials = ["Rotin", "Raphia", "Cannage", "Osier", "Lin"] as const;
export type Material = (typeof materials)[number];

/** The real palette of the workshop. `hex` is used by the 3D lamp; `className` by CSS swatches. */
export const colors = [
  { name: "Naturel", className: "swatch-naturel", hex: "#C9A26A" },
  { name: "Miel", className: "swatch-miel", hex: "#B07D2E" },
  { name: "Crème", className: "swatch-creme", hex: "#E8DCC2" },
  { name: "Noir", className: "swatch-noir", hex: "#2B2622" },
  { name: "Moutarde", className: "swatch-moutarde", hex: "#D4A72C" },
  { name: "Orange", className: "swatch-orange", hex: "#E08A4F" },
  { name: "Rouge", className: "swatch-rouge", hex: "#B9473C" },
  { name: "Vert", className: "swatch-vert", hex: "#8C9A76" },
] as const;

export type ColorName = (typeof colors)[number]["name"];

export function getColor(name: string) {
  return colors.find((color) => color.name === name);
}

export const mapsUrl = `https://www.google.com/maps?q=${site.coordinates.lat},${site.coordinates.lng}&z=15&output=embed`;
export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${site.coordinates.lat},${site.coordinates.lng}`;

export const navigation = [
  { to: "/", label: "Accueil" },
  { to: "/collections", label: "Collections" },
  { to: "/sur-mesure", label: "Sur-mesure & Pros" },
  { to: "/realisations", label: "Réalisations" },
  { to: "/atelier", label: "L'Atelier" },
  { to: "/contact", label: "Contact" },
] as const;
