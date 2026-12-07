import type { CategorySlug } from "@/config/site";
import { getProductImages } from "@/lib/images";

export type ProductUsage = "Intérieur" | "Intérieur & extérieur abrité";
export type ProductFamily = "mirror" | "lamp" | "chair" | "decor";

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  categorySlug: CategorySlug;
  subcategory: string;
  materials: string[];
  colors: string[];
  /** Main image (= images[0]). Kept for existing components. */
  image: string;
  /** First = main photo, then gallery shots (<slug>-2.webp, <slug>-3.webp…). */
  images: string[];
  description: string;
  format: string;
  featured?: boolean;
  dimensions: string;
  finish: string;
  usage: ProductUsage;
  leadTime: string;
  customizable: boolean;
  relatedIds?: string[];
  family: ProductFamily;
};

type Seed = Omit<
  Product,
  "id" | "slug" | "image" | "images" | "relatedIds" | "category" | "family"
> & {
  related?: string[];
};

const categoryMeta: Record<CategorySlug, { category: string; family: ProductFamily }> = {
  miroirs: { category: "Miroirs", family: "mirror" },
  luminaires: { category: "Luminaires", family: "lamp" },
  mobilier: { category: "Mobilier", family: "chair" },
  "decoration-murale": { category: "Décoration murale", family: "decor" },
  "vannerie-rangement": { category: "Vannerie & rangement", family: "decor" },
};

const LEAD_SHORT = "2 à 3 semaines selon la teinte et la quantité";
const LEAD_MEDIUM = "3 à 4 semaines selon les dimensions et la quantité";
const LEAD_LONG = "4 à 6 semaines selon le modèle et la quantité";

// CONTENU EXEMPLE À REMPLACER
// Order matters: ids are derived from the position (rotin-1, rotin-2…) and stored in visitors'
// "Ma sélection". Append new products at the end, never reorder.
const productSeeds: Seed[] = [
  // ── Miroirs ────────────────────────────────────────────────────────────────
  {
    name: "Miroir soleil",
    categorySlug: "miroirs",
    subcategory: "Miroirs soleil",
    materials: ["Rotin"],
    colors: ["Naturel", "Miel", "Crème"],
    description:
      "Un cercle de lumière façonné brin après brin, pour habiller un mur avec douceur. Les rayons de rotin sont posés un à un autour du miroir, puis ligaturés à la main.",
    format: "Pièce murale",
    featured: true,
    dimensions: "Ø 60 cm (miroir Ø 25 cm) · Ø 80 cm sur demande",
    finish: "Rotin naturel, cire incolore",
    usage: "Intérieur",
    leadTime: LEAD_SHORT,
    customizable: true,
    related: ["miroir-rosace", "miroir-anneau-raphia", "soleil-en-fibres"],
  },
  {
    name: "Miroir arche",
    categorySlug: "miroirs",
    subcategory: "Miroirs arche",
    materials: ["Rotin", "Cannage"],
    colors: ["Naturel", "Noir"],
    description:
      "Une silhouette arquée, travaillée dans un tressage régulier et aérien. Elle s'accroche au-dessus d'une console ou se pose au sol contre le mur.",
    format: "Pièce murale",
    dimensions: "H 90 × L 55 cm · grand format H 160 × L 70 cm sur demande",
    finish: "Rotin naturel ou teinté noir, vernis mat",
    usage: "Intérieur",
    leadTime: LEAD_MEDIUM,
    customizable: true,
    related: ["miroir-cannage", "miroir-ligne-douce", "console-en-rotin"],
  },
  {
    name: "Miroir rosace",
    categorySlug: "miroirs",
    subcategory: "Miroirs ronds",
    materials: ["Rotin"],
    colors: ["Naturel", "Orange"],
    description:
      "Des fibres rayonnantes dessinent une rosace délicate autour du miroir. Une pièce graphique qui se suffit à elle-même ou se compose avec d'autres formes.",
    format: "Pièce murale",
    dimensions: "Ø 55 cm (miroir Ø 22 cm)",
    finish: "Rotin naturel ou teinté, cire incolore",
    usage: "Intérieur",
    leadTime: LEAD_SHORT,
    customizable: true,
    related: ["miroir-soleil", "rosace-de-raphia", "miroir-double-tressage"],
  },
  {
    name: "Miroir double tressage",
    categorySlug: "miroirs",
    subcategory: "Miroirs ronds",
    materials: ["Rotin", "Raphia"],
    colors: ["Naturel", "Crème"],
    description:
      "Deux rythmes de tressage se répondent dans une composition circulaire : un anneau de rotin serré, puis une couronne de raphia plus souple.",
    format: "Pièce murale",
    dimensions: "Ø 70 cm (miroir Ø 30 cm)",
    finish: "Rotin et raphia naturels",
    usage: "Intérieur",
    leadTime: LEAD_SHORT,
    customizable: true,
    related: ["miroir-anneau-raphia", "miroir-rosace", "disque-de-raphia"],
  },
  {
    name: "Miroir ligne douce",
    categorySlug: "miroirs",
    subcategory: "Miroirs arche",
    materials: ["Rotin"],
    colors: ["Naturel", "Vert"],
    description:
      "Une forme organique et légère, à imaginer dans la teinte de votre intérieur. Son contour irrégulier adoucit les entrées et les salles d'eau.",
    format: "Pièce murale",
    dimensions: "H 75 × L 50 cm",
    finish: "Rotin naturel ou teinté, vernis mat",
    usage: "Intérieur",
    leadTime: LEAD_SHORT,
    customizable: true,
    related: ["miroir-arche", "miroir-cannage", "miroir-soleil"],
  },
  {
    name: "Miroir cannage",
    categorySlug: "miroirs",
    subcategory: "Miroirs cannage",
    materials: ["Cannage", "Rotin"],
    colors: ["Naturel", "Noir"],
    description:
      "Le dessin graphique du cannage encadre un miroir aux lignes sobres. Le motif octogonal est tissé à la main sur un cadre en rotin plein.",
    format: "Pièce murale",
    dimensions: "H 80 × L 50 cm",
    finish: "Cannage naturel, cadre rotin vernis mat",
    usage: "Intérieur",
    leadTime: LEAD_MEDIUM,
    customizable: true,
    related: ["miroir-arche", "miroir-ajoure-noir", "tabouret-cannage"],
  },
  // ── Luminaires ─────────────────────────────────────────────────────────────
  {
    name: "Suspension Nacre",
    categorySlug: "luminaires",
    subcategory: "Suspensions",
    materials: ["Rotin"],
    colors: ["Naturel", "Miel", "Crème"],
    description:
      "Un tressage ajouré qui laisse la lumière dessiner ses ombres sur les murs. Sa forme de globe convient aussi bien au-dessus d'une table que dans une entrée.",
    format: "Suspension",
    featured: true,
    dimensions: "Ø 45 × H 38 cm · Ø 60 cm sur demande",
    finish: "Rotin naturel, cire incolore · câble textile et douille E27 fournis",
    usage: "Intérieur",
    leadTime: LEAD_SHORT,
    customizable: true,
    related: ["suspension-dome", "suspension-geante-raphia", "suspension-panier"],
  },
  {
    name: "Suspension Dôme",
    categorySlug: "luminaires",
    subcategory: "Suspensions",
    materials: ["Rotin", "Raphia"],
    colors: ["Naturel", "Orange"],
    description:
      "Une forme ronde et enveloppante, façonnée à la main en fibres naturelles. Elle diffuse une lumière douce, idéale au-dessus d'un comptoir ou d'un îlot.",
    format: "Suspension",
    dimensions: "Ø 50 × H 30 cm",
    finish: "Rotin et raphia, finition naturelle · câble textile et douille E27 fournis",
    usage: "Intérieur",
    leadTime: LEAD_SHORT,
    customizable: true,
    related: ["suspension-cloche", "suspension-nacre", "lampe-a-poser-tressee"],
  },
  {
    name: "Suspension Cloche",
    categorySlug: "luminaires",
    subcategory: "Suspensions",
    materials: ["Rotin"],
    colors: ["Naturel", "Noir"],
    description:
      "Une silhouette ample aux lignes pures, pensée pour la lumière du quotidien. Posée en série, elle rythme une table d'hôtes ou un bar.",
    format: "Suspension",
    dimensions: "Ø 40 × H 35 cm",
    finish: "Rotin naturel ou teinté noir · câble textile et douille E27 fournis",
    usage: "Intérieur",
    leadTime: LEAD_SHORT,
    customizable: true,
    related: ["suspension-dome", "suspension-panier", "abat-jour-cannage"],
  },
  {
    name: "Suspension panier",
    categorySlug: "luminaires",
    subcategory: "Suspensions",
    materials: ["Osier", "Rotin"],
    colors: ["Naturel", "Vert"],
    description:
      "Le geste de la vannerie rencontre une lumière douce et diffuse. Une forme de panier retourné, légère et franche, pour les cuisines et les terrasses couvertes.",
    format: "Suspension",
    dimensions: "Ø 38 × H 28 cm",
    finish: "Osier et rotin naturels · câble textile et douille E27 fournis",
    usage: "Intérieur & extérieur abrité",
    leadTime: LEAD_SHORT,
    customizable: true,
    related: ["suspension-cloche", "suspension-nacre", "panier-de-recolte"],
  },
  {
    name: "Lampe à poser Tressée",
    categorySlug: "luminaires",
    subcategory: "Lampes à poser",
    materials: ["Rotin", "Lin"],
    colors: ["Naturel", "Crème"],
    description:
      "Une présence chaleureuse sur une console, une table de chevet ou un bureau. Le pied tressé porte un abat-jour en lin.",
    format: "Lampe à poser",
    dimensions: "H 48 cm · abat-jour Ø 30 cm",
    finish: "Rotin naturel, abat-jour en lin · interrupteur sur câble",
    usage: "Intérieur",
    leadTime: LEAD_SHORT,
    customizable: true,
    related: ["abat-jour-cannage", "lampadaire-canopee", "suspension-dome"],
  },
  {
    name: "Lampadaire Canopée",
    categorySlug: "luminaires",
    subcategory: "Lampadaires",
    materials: ["Rotin"],
    colors: ["Naturel", "Noir"],
    description:
      "Une lumière qui prend de la hauteur et apporte du relief à la pièce. L'abat-jour tressé surplombe un fût fin en rotin plein.",
    format: "Lampadaire",
    dimensions: "H 160 cm · abat-jour Ø 45 cm",
    finish: "Rotin naturel ou teinté noir · interrupteur au pied",
    usage: "Intérieur",
    leadTime: LEAD_MEDIUM,
    customizable: true,
    related: ["lampadaire-fuseau", "lampe-a-poser-tressee", "fauteuil-lisiere"],
  },
  {
    name: "Abat-jour cannage",
    featured: true,
    categorySlug: "luminaires",
    subcategory: "Abat-jour",
    materials: ["Cannage", "Lin"],
    colors: ["Naturel", "Crème", "Orange"],
    description:
      "Le cannage et le tissu se rencontrent dans un abat-jour léger, à monter sur un pied existant ou en suspension.",
    format: "Abat-jour",
    dimensions: "Ø 35 × H 25 cm · Ø 45 cm sur demande",
    finish: "Cannage naturel, doublure en lin",
    usage: "Intérieur",
    leadTime: LEAD_SHORT,
    customizable: true,
    related: ["lampe-a-poser-tressee", "suspension-cloche", "miroir-cannage"],
  },
  // ── Mobilier ───────────────────────────────────────────────────────────────
  {
    name: "Fauteuil Lisière",
    categorySlug: "mobilier",
    subcategory: "Fauteuils",
    materials: ["Rotin", "Lin"],
    colors: ["Naturel", "Crème"],
    description:
      "Une assise enveloppante où le tressage rencontre un coussin en tissu. Le dossier arrondi est cintré à la vapeur, puis habillé de rotin serré.",
    format: "Assise",
    featured: true,
    dimensions: "L 72 × P 70 × H 78 cm · assise H 42 cm",
    finish: "Rotin naturel, vernis mat · coussin en lin déhoussable",
    usage: "Intérieur & extérieur abrité",
    leadTime: LEAD_LONG,
    customizable: true,
    related: ["fauteuil-cocon", "fauteuil-cannage", "table-d-appoint-ronde"],
  },
  {
    name: "Fauteuil cannage",
    categorySlug: "mobilier",
    subcategory: "Fauteuils",
    materials: ["Cannage", "Rotin"],
    colors: ["Naturel", "Noir"],
    description:
      "Un jeu de transparence et de courbes pour une assise de caractère. Dossier et accoudoirs en cannage, structure en rotin plein.",
    format: "Assise",
    dimensions: "L 65 × P 62 × H 80 cm · assise H 44 cm",
    finish: "Cannage naturel, structure vernie mat",
    usage: "Intérieur",
    leadTime: LEAD_LONG,
    customizable: true,
    related: ["fauteuil-lisiere", "tabouret-cannage", "miroir-cannage"],
  },
  {
    name: "Tabouret de comptoir",
    categorySlug: "mobilier",
    subcategory: "Tabourets",
    materials: ["Rotin"],
    colors: ["Naturel", "Noir"],
    description:
      "Un tabouret tressé, imaginé pour les comptoirs et les tables hautes. Repose-pieds renforcé pour un usage quotidien en cuisine comme au bar.",
    format: "Assise",
    dimensions: "Ø assise 38 cm · H 65 cm (comptoir) ou 75 cm (bar)",
    finish: "Rotin naturel ou teinté noir, vernis mat",
    usage: "Intérieur & extérieur abrité",
    leadTime: LEAD_MEDIUM,
    customizable: true,
    related: ["tabouret-cannage", "suspension-cloche", "chaise-tressee"],
  },
  {
    name: "Chaise tressée",
    categorySlug: "mobilier",
    subcategory: "Chaises",
    materials: ["Rotin", "Lin"],
    colors: ["Naturel", "Vert"],
    description:
      "Une chaise légère qui associe une structure en rotin et un tissage précis. Elle se décline pour une table de famille comme pour une salle de restaurant.",
    format: "Assise",
    dimensions: "L 46 × P 52 × H 84 cm · assise H 46 cm",
    finish: "Rotin naturel ou teinté, vernis mat",
    usage: "Intérieur & extérieur abrité",
    leadTime: LEAD_MEDIUM,
    customizable: true,
    related: ["banc-tresse", "tabouret-de-comptoir", "console-en-rotin"],
  },
  {
    name: "Table d'appoint Ronde",
    categorySlug: "mobilier",
    subcategory: "Tables d'appoint",
    materials: ["Rotin"],
    colors: ["Naturel", "Orange"],
    description:
      "Une petite table aux détails tressés, pensée pour accompagner un fauteuil ou un canapé.",
    format: "Table",
    dimensions: "Ø 45 × H 50 cm",
    finish: "Rotin naturel, plateau verni mat",
    usage: "Intérieur & extérieur abrité",
    leadTime: LEAD_MEDIUM,
    customizable: true,
    related: ["fauteuil-lisiere", "fauteuil-cocon", "console-en-rotin"],
  },
  {
    name: "Banc tressé",
    categorySlug: "mobilier",
    subcategory: "Bancs",
    materials: ["Rotin", "Lin"],
    colors: ["Naturel", "Crème"],
    description:
      "Une assise généreuse qui laisse apparaître le dessin des fibres, pour une entrée, un bout de lit ou une table de terrasse.",
    format: "Assise",
    dimensions: "L 120 × P 38 × H 45 cm · autres longueurs sur demande",
    finish: "Rotin naturel, vernis mat",
    usage: "Intérieur & extérieur abrité",
    leadTime: LEAD_LONG,
    customizable: true,
    related: ["chaise-tressee", "console-en-rotin", "panier-haut"],
  },
  {
    name: "Console en rotin",
    categorySlug: "mobilier",
    subcategory: "Tables d'appoint",
    materials: ["Rotin", "Cannage"],
    colors: ["Naturel", "Noir"],
    description:
      "Des lignes fines et un tressage discret pour l'entrée ou le séjour. Le plateau inférieur en cannage accueille paniers et livres.",
    format: "Console",
    dimensions: "L 110 × P 35 × H 80 cm",
    finish: "Rotin naturel ou teinté noir, cannage naturel",
    usage: "Intérieur",
    leadTime: LEAD_LONG,
    customizable: true,
    related: ["miroir-arche", "lampe-a-poser-tressee", "banc-tresse"],
  },
  // ── Décoration murale ──────────────────────────────────────────────────────
  {
    name: "Composition murale Éclosion",
    categorySlug: "decoration-murale",
    subcategory: "Compositions",
    materials: ["Raphia", "Rotin"],
    colors: ["Naturel", "Crème"],
    description:
      "Une composition de fibres et de reliefs pensée comme un tableau vivant. Plusieurs pièces de tailles différentes s'assemblent au mur.",
    format: "Composition murale",
    featured: true,
    dimensions: "Ensemble d'environ 120 × 80 cm · composition adaptable à votre mur",
    finish: "Raphia et rotin naturels",
    usage: "Intérieur",
    leadTime: LEAD_MEDIUM,
    customizable: true,
    related: ["disque-de-raphia", "eventail-mural", "tressage-mural-ligne"],
  },
  {
    name: "Disque de raphia",
    categorySlug: "decoration-murale",
    subcategory: "Disques tressés",
    materials: ["Raphia"],
    colors: ["Naturel", "Orange", "Moutarde"],
    description:
      "Un cercle de raphia travaillé à la main, à laisser seul ou à composer en série de tailles et de teintes.",
    format: "Pièce murale",
    dimensions: "Ø 40, 60 ou 80 cm",
    finish: "Raphia naturel ou teint",
    usage: "Intérieur",
    leadTime: LEAD_SHORT,
    customizable: true,
    related: ["rosace-de-raphia", "soleil-en-fibres", "miroir-anneau-raphia"],
  },
  {
    name: "Éventail mural",
    categorySlug: "decoration-murale",
    subcategory: "Éventails",
    materials: ["Raphia", "Osier"],
    colors: ["Naturel", "Vert"],
    description:
      "Des fibres déployées en éventail pour apporter mouvement et texture au-dessus d'un lit ou d'un canapé.",
    format: "Pièce murale",
    dimensions: "L 70 × H 45 cm",
    finish: "Raphia et osier naturels ou teints",
    usage: "Intérieur",
    leadTime: LEAD_SHORT,
    customizable: true,
    related: ["composition-murale-eclosion", "disque-de-raphia", "panier-mural"],
  },
  {
    name: "Soleil en fibres",
    categorySlug: "decoration-murale",
    subcategory: "Disques tressés",
    materials: ["Rotin", "Raphia"],
    colors: ["Naturel", "Noir"],
    description:
      "Un décor mural rond composé de brins souples et de lignes rayonnantes, cousin sans miroir de notre miroir soleil.",
    format: "Pièce murale",
    dimensions: "Ø 60 cm",
    finish: "Rotin et raphia naturels ou teintés",
    usage: "Intérieur",
    leadTime: LEAD_SHORT,
    customizable: true,
    related: ["miroir-soleil", "disque-de-raphia", "rosace-de-raphia"],
  },
  {
    name: "Tressage mural Ligne",
    categorySlug: "decoration-murale",
    subcategory: "Compositions",
    materials: ["Rotin", "Osier"],
    colors: ["Naturel", "Crème"],
    description:
      "Une pièce graphique où les matières naturelles dessinent un rythme, à accrocher à l'horizontale ou à la verticale.",
    format: "Composition murale",
    dimensions: "L 100 × H 40 cm",
    finish: "Rotin et osier naturels",
    usage: "Intérieur",
    leadTime: LEAD_MEDIUM,
    customizable: true,
    related: ["composition-murale-eclosion", "eventail-mural", "miroir-arche"],
  },
  {
    name: "Rosace de raphia",
    categorySlug: "decoration-murale",
    subcategory: "Rosaces",
    materials: ["Raphia"],
    colors: ["Naturel", "Orange", "Crème"],
    description: "Une rosace de raphia dont chaque fibre garde sa singularité.",
    format: "Pièce murale",
    dimensions: "Ø 50 cm",
    finish: "Raphia naturel ou teint",
    usage: "Intérieur",
    leadTime: LEAD_SHORT,
    customizable: true,
    related: ["disque-de-raphia", "miroir-rosace", "soleil-en-fibres"],
  },
  // ── Vannerie & rangement ───────────────────────────────────────────────────
  {
    name: "Corbeille à anses",
    categorySlug: "vannerie-rangement",
    subcategory: "Corbeilles",
    materials: ["Osier", "Raphia"],
    colors: ["Naturel", "Crème"],
    description:
      "Une corbeille du quotidien tressée dans des fibres naturelles, avec deux anses solides pour la déplacer facilement.",
    format: "Vannerie",
    dimensions: "Ø 40 × H 30 cm",
    finish: "Osier et raphia naturels",
    usage: "Intérieur",
    leadTime: LEAD_SHORT,
    customizable: false,
    related: ["corbeille-ronde", "panier-haut", "set-de-paniers-tresses"],
  },
  {
    name: "Panier haut",
    categorySlug: "vannerie-rangement",
    subcategory: "Paniers",
    materials: ["Osier", "Rotin"],
    colors: ["Naturel", "Vert"],
    description: "Un panier élancé pour ranger plaids, magazines ou objets du quotidien.",
    format: "Vannerie",
    dimensions: "Ø 35 × H 55 cm",
    finish: "Osier et rotin naturels",
    usage: "Intérieur",
    leadTime: LEAD_SHORT,
    customizable: true,
    related: ["corbeille-a-anses", "set-de-paniers-tresses", "banc-tresse"],
  },
  {
    name: "Panier mural",
    categorySlug: "vannerie-rangement",
    subcategory: "Paniers muraux",
    materials: ["Raphia", "Osier"],
    colors: ["Naturel", "Orange"],
    description:
      "Un panier pensé pour le mur, entre rangement léger et décor tressé : clés, courrier, plantes séchées.",
    format: "Vannerie",
    dimensions: "L 35 × H 40 × P 15 cm",
    finish: "Raphia et osier naturels ou teints",
    usage: "Intérieur",
    leadTime: LEAD_SHORT,
    customizable: false,
    related: ["eventail-mural", "panier-de-recolte", "corbeille-ronde"],
  },
  {
    name: "Panier de récolte",
    categorySlug: "vannerie-rangement",
    subcategory: "Paniers",
    materials: ["Osier"],
    colors: ["Naturel", "Noir"],
    description:
      "Une forme ouverte et pratique, réalisée dans l'esprit de la vannerie traditionnelle, pour le marché, le jardin ou le pain.",
    format: "Vannerie",
    dimensions: "L 45 × l 30 × H 35 cm (anse comprise)",
    finish: "Osier naturel ou teinté",
    usage: "Intérieur & extérieur abrité",
    leadTime: LEAD_SHORT,
    customizable: false,
    related: ["panier-haut", "suspension-panier", "corbeille-a-anses"],
  },
  {
    name: "Corbeille ronde",
    categorySlug: "vannerie-rangement",
    subcategory: "Corbeilles",
    materials: ["Raphia", "Rotin"],
    colors: ["Naturel", "Crème", "Orange"],
    description: "Une corbeille circulaire aux bords souples et au tressage régulier.",
    format: "Vannerie",
    dimensions: "Ø 30 × H 15 cm · Ø 40 × H 20 cm",
    finish: "Raphia et rotin naturels ou teints",
    usage: "Intérieur",
    leadTime: LEAD_SHORT,
    customizable: false,
    related: ["corbeille-a-anses", "set-de-paniers-tresses", "disque-de-raphia"],
  },
  {
    name: "Set de paniers tressés",
    categorySlug: "vannerie-rangement",
    subcategory: "Paniers",
    materials: ["Osier", "Raphia"],
    colors: ["Naturel", "Crème"],
    description:
      "Des paniers de rangement à imaginer dans différentes dimensions, qui s'emboîtent les uns dans les autres.",
    format: "Vannerie",
    dimensions: "Set de 3 : Ø 25, 32 et 40 cm",
    finish: "Osier et raphia naturels",
    usage: "Intérieur",
    leadTime: LEAD_SHORT,
    customizable: true,
    related: ["panier-haut", "corbeille-ronde", "corbeille-a-anses"],
  },
  // ── Ajouts : pièces phares de l'atelier ────────────────────────────────────
  {
    name: "Miroir anneau raphia",
    categorySlug: "miroirs",
    subcategory: "Miroirs ronds",
    materials: ["Raphia"],
    colors: ["Moutarde", "Orange", "Rouge", "Vert", "Naturel"],
    description:
      "Un large anneau de raphia enroulé à la main autour d'un miroir rond. Seul ou en série de couleurs, il apporte une touche franche et joyeuse à un mur.",
    format: "Pièce murale",
    featured: true,
    dimensions: "Ø 50 cm (miroir Ø 25 cm) · Ø 70 cm sur demande",
    finish: "Raphia teint dans la masse, dos en bois",
    usage: "Intérieur",
    leadTime: LEAD_SHORT,
    customizable: true,
    related: ["disque-de-raphia", "miroir-double-tressage", "miroir-soleil"],
  },
  {
    name: "Miroir ajouré noir",
    categorySlug: "miroirs",
    subcategory: "Miroirs cannage",
    materials: ["Rotin", "Cannage"],
    colors: ["Noir"],
    description:
      "Un cadre tressé à jour et teinté noir, dont les motifs laissent passer la couleur du mur. Une pièce graphique, élégante dans un intérieur clair.",
    format: "Pièce murale",
    dimensions: "Ø 60 cm (miroir Ø 30 cm)",
    finish: "Rotin teinté noir, vernis mat",
    usage: "Intérieur",
    leadTime: LEAD_MEDIUM,
    customizable: true,
    related: ["miroir-cannage", "miroir-arche", "console-en-rotin"],
  },
  {
    name: "Suspension géante raphia",
    categorySlug: "luminaires",
    subcategory: "Suspensions",
    materials: ["Raphia", "Rotin"],
    colors: ["Naturel", "Miel"],
    description:
      "Une très grande suspension en raphia sur armature de rotin, pensée pour les hauteurs sous plafond généreuses : halls, restaurants, patios couverts.",
    format: "Suspension",
    featured: true,
    dimensions: "Ø 90 × H 60 cm · Ø 120 cm sur demande",
    finish: "Raphia naturel sur armature rotin · câble et douille E27 fournis",
    usage: "Intérieur",
    leadTime: LEAD_LONG,
    customizable: true,
    related: ["suspension-nacre", "suspension-dome", "lampadaire-fuseau"],
  },
  {
    name: "Lampadaire fuseau",
    categorySlug: "luminaires",
    subcategory: "Lampadaires",
    materials: ["Rotin"],
    colors: ["Naturel", "Miel"],
    description:
      "Une haute colonne tressée en forme de fuseau, qui diffuse une lumière douce sur toute sa hauteur. Elle se pose dans un angle et transforme la pièce le soir.",
    format: "Lampadaire",
    dimensions: "H 150 × Ø 35 cm",
    finish: "Rotin naturel, cire incolore · interrupteur au pied",
    usage: "Intérieur",
    leadTime: LEAD_MEDIUM,
    customizable: true,
    related: ["lampadaire-canopee", "suspension-geante-raphia", "fauteuil-cocon"],
  },
  {
    name: "Fauteuil cocon",
    categorySlug: "mobilier",
    subcategory: "Fauteuils",
    materials: ["Rotin", "Lin"],
    colors: ["Naturel", "Miel"],
    description:
      "Un fauteuil enveloppant en forme de cocon, tressé d'une seule pièce autour de l'assise. Le coussin en tissu en fait un vrai refuge de lecture.",
    format: "Assise",
    featured: true,
    dimensions: "L 85 × P 75 × H 95 cm · assise H 40 cm",
    finish: "Rotin naturel, vernis mat · coussin déhoussable",
    usage: "Intérieur & extérieur abrité",
    leadTime: LEAD_LONG,
    customizable: true,
    related: ["fauteuil-lisiere", "table-d-appoint-ronde", "lampadaire-fuseau"],
  },
  {
    name: "Tabouret cannage",
    categorySlug: "mobilier",
    subcategory: "Tabourets",
    materials: ["Cannage", "Rotin"],
    colors: ["Naturel", "Noir"],
    description:
      "Un tabouret de bar à l'assise cannée et aux pieds en bois, avec repose-pieds. Il habille un comptoir de cuisine ou un bar de restaurant.",
    format: "Assise",
    dimensions: "Assise 38 × 38 cm · H 65 cm (comptoir) ou 75 cm (bar)",
    finish: "Cannage naturel, pieds en bois vernis",
    usage: "Intérieur",
    leadTime: LEAD_MEDIUM,
    customizable: true,
    related: ["tabouret-de-comptoir", "fauteuil-cannage", "suspension-cloche"],
  },
];

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const built = productSeeds.map((seed, index) => {
  const { related, ...rest } = seed;
  const slug = slugify(seed.name);
  const { category, family } = categoryMeta[seed.categorySlug];
  const images = getProductImages(slug, family);
  return {
    product: {
      ...rest,
      id: `rotin-${index + 1}`,
      slug,
      category,
      family,
      images,
      image: images[0] ?? "",
    } satisfies Product,
    related: related ?? [],
  };
});

const idBySlug = new Map(built.map(({ product }) => [product.slug, product.id]));

export const products: Product[] = built.map(({ product, related }) => ({
  ...product,
  relatedIds: related.flatMap((slug) => {
    const id = idBySlug.get(slug);
    return id ? [id] : [];
  }),
}));

export function getProduct(categorySlug: string, slug: string) {
  return products.find((product) => product.categorySlug === categorySlug && product.slug === slug);
}

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function getProductById(id: string) {
  return products.find((product) => product.id === id);
}

/** Explicit relatedIds first, then same-category pieces, up to `limit`. */
export function getRelatedProducts(product: Product, limit = 6) {
  const explicit = (product.relatedIds ?? []).flatMap((id) => {
    const found = getProductById(id);
    return found ? [found] : [];
  });
  const sameCategory = products.filter(
    (item) =>
      item.categorySlug === product.categorySlug &&
      item.id !== product.id &&
      !explicit.some((related) => related.id === item.id),
  );
  return [...explicit, ...sameCategory].slice(0, limit);
}

export function getFeaturedProducts() {
  return products.filter((product) => product.featured);
}
