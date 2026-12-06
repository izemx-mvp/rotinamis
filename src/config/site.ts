export const site = {
  name: "Rotin Amis",
  address: "Route de Rabat, Sidi Bouknadel, Salé",
  phone: "06 00 74 21 89",
  secondPhone: "06 63 29 31 99",
  whatsapp: "212600742189",
  instagram: "@rotinamis",
  instagramUrl: "https://www.instagram.com/rotinamis/",
  coordinates: { lat: 34.124418, lng: -6.73794 },
};

export const categories = [
  { slug: "miroirs", title: "Miroirs", eyebrow: "Reflets tressés", imageKey: "mirror" },
  { slug: "luminaires", title: "Luminaires", eyebrow: "Lumière naturelle", imageKey: "lamp" },
  { slug: "mobilier", title: "Mobilier", eyebrow: "Assises & tables", imageKey: "chair" },
  { slug: "decoration-murale", title: "Décoration murale", eyebrow: "Matières à voir", imageKey: "decor" },
  { slug: "vannerie-rangement", title: "Vannerie & rangement", eyebrow: "Le geste du panier", imageKey: "decor" },
] as const;

export const materials = ["Rotin", "Raphia", "Cannage", "Osier", "Lin"] as const;

export const colors = [
  { name: "Naturel", className: "swatch-natural" },
  { name: "Crème", className: "swatch-cream" },
  { name: "Vert sauge", className: "swatch-sage" },
  { name: "Terracotta", className: "swatch-clay" },
  { name: "Noir", className: "swatch-ink" },
] as const;

export const mapsUrl = `https://www.google.com/maps?q=${site.coordinates.lat},${site.coordinates.lng}&output=embed`;