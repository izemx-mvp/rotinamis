import mirrorImage from "@/assets/product-mirror.webp";
import lampImage from "@/assets/product-lamp.webp";
import chairImage from "@/assets/product-chair.webp";
import decorImage from "@/assets/product-decor.webp";

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  categorySlug: string;
  subcategory: string;
  materials: string[];
  colors: string[];
  image: string;
  description: string;
  format: string;
  featured?: boolean;
};

// CONTENU EXEMPLE À REMPLACER
const productSeeds: Omit<Product, "id" | "slug">[] = [
  { name: "Miroir soleil", category: "Miroirs", categorySlug: "miroirs", subcategory: "Miroirs soleil", materials: ["Rotin"], colors: ["Naturel", "Crème"], image: mirrorImage, description: "Un cercle de lumière façonné brin après brin, pour habiller un mur avec douceur.", format: "Pièce murale", featured: true },
  { name: "Miroir arche", category: "Miroirs", categorySlug: "miroirs", subcategory: "Miroirs arche", materials: ["Rotin", "Cannage"], colors: ["Naturel", "Noir"], image: mirrorImage, description: "Une silhouette arquée, travaillée dans un tressage régulier et aérien.", format: "Pièce murale" },
  { name: "Miroir rosace", category: "Miroirs", categorySlug: "miroirs", subcategory: "Miroirs ronds", materials: ["Rotin"], colors: ["Naturel", "Terracotta"], image: mirrorImage, description: "Des fibres rayonnantes dessinent une rosace délicate autour du miroir.", format: "Pièce murale" },
  { name: "Miroir double tressage", category: "Miroirs", categorySlug: "miroirs", subcategory: "Miroirs ronds", materials: ["Rotin", "Raphia"], colors: ["Naturel", "Crème"], image: mirrorImage, description: "Deux rythmes de tressage se répondent dans une composition circulaire.", format: "Pièce murale" },
  { name: "Miroir ligne douce", category: "Miroirs", categorySlug: "miroirs", subcategory: "Miroirs arche", materials: ["Rotin"], colors: ["Naturel", "Vert sauge"], image: mirrorImage, description: "Une forme organique et légère, à imaginer dans la teinte de votre intérieur.", format: "Pièce murale" },
  { name: "Miroir cannage", category: "Miroirs", categorySlug: "miroirs", subcategory: "Miroirs cannage", materials: ["Cannage", "Rotin"], colors: ["Naturel", "Noir"], image: mirrorImage, description: "Le dessin graphique du cannage encadre un miroir aux lignes sobres.", format: "Pièce murale" },
  { name: "Suspension Nacre", category: "Luminaires", categorySlug: "luminaires", subcategory: "Suspensions", materials: ["Rotin"], colors: ["Naturel", "Crème"], image: lampImage, description: "Un tressage ajouré qui laisse la lumière dessiner ses ombres sur les murs.", format: "Suspension", featured: true },
  { name: "Suspension Dôme", category: "Luminaires", categorySlug: "luminaires", subcategory: "Suspensions", materials: ["Rotin", "Raphia"], colors: ["Naturel", "Terracotta"], image: lampImage, description: "Une forme ronde et enveloppante, façonnée à la main en fibres naturelles.", format: "Suspension" },
  { name: "Suspension Cloche", category: "Luminaires", categorySlug: "luminaires", subcategory: "Suspensions", materials: ["Rotin"], colors: ["Naturel", "Noir"], image: lampImage, description: "Une silhouette ample aux lignes pures, pensée pour la lumière du quotidien.", format: "Suspension" },
  { name: "Suspension panier", category: "Luminaires", categorySlug: "luminaires", subcategory: "Suspensions", materials: ["Osier", "Rotin"], colors: ["Naturel", "Vert sauge"], image: lampImage, description: "Le geste de la vannerie rencontre une lumière douce et diffuse.", format: "Suspension" },
  { name: "Lampe à poser Tressée", category: "Luminaires", categorySlug: "luminaires", subcategory: "Lampes à poser", materials: ["Rotin", "Lin"], colors: ["Naturel", "Crème"], image: lampImage, description: "Une présence chaleureuse sur une console, une table de chevet ou un bureau.", format: "Lampe à poser" },
  { name: "Lampadaire Canopée", category: "Luminaires", categorySlug: "luminaires", subcategory: "Lampadaires", materials: ["Rotin"], colors: ["Naturel", "Noir"], image: lampImage, description: "Une lumière qui prend de la hauteur et apporte du relief à la pièce.", format: "Lampadaire" },
  { name: "Abat-jour cannage", category: "Luminaires", categorySlug: "luminaires", subcategory: "Abat-jour", materials: ["Cannage", "Lin"], colors: ["Naturel", "Crème", "Terracotta"], image: lampImage, description: "Le cannage et le tissu se rencontrent dans un abat-jour léger.", format: "Abat-jour" },
  { name: "Fauteuil Lisière", category: "Mobilier", categorySlug: "mobilier", subcategory: "Fauteuils", materials: ["Rotin", "Lin"], colors: ["Naturel", "Crème"], image: chairImage, description: "Une assise enveloppante où le tressage rencontre un coussin en tissu.", format: "Assise", featured: true },
  { name: "Fauteuil cannage", category: "Mobilier", categorySlug: "mobilier", subcategory: "Fauteuils", materials: ["Cannage", "Rotin"], colors: ["Naturel", "Noir"], image: chairImage, description: "Un jeu de transparence et de courbes pour une assise de caractère.", format: "Assise" },
  { name: "Tabouret de comptoir", category: "Mobilier", categorySlug: "mobilier", subcategory: "Tabourets", materials: ["Rotin"], colors: ["Naturel", "Noir"], image: chairImage, description: "Un tabouret tressé, imaginé pour les comptoirs et les tables hautes.", format: "Assise" },
  { name: "Chaise tressée", category: "Mobilier", categorySlug: "mobilier", subcategory: "Chaises", materials: ["Rotin", "Lin"], colors: ["Naturel", "Vert sauge"], image: chairImage, description: "Une chaise légère qui associe une structure en rotin et un tissage précis.", format: "Assise" },
  { name: "Table d'appoint Ronde", category: "Mobilier", categorySlug: "mobilier", subcategory: "Tables d'appoint", materials: ["Rotin"], colors: ["Naturel", "Terracotta"], image: chairImage, description: "Une petite table aux détails tressés, pensée pour accompagner un fauteuil.", format: "Table" },
  { name: "Banc tressé", category: "Mobilier", categorySlug: "mobilier", subcategory: "Bancs", materials: ["Rotin", "Lin"], colors: ["Naturel", "Crème"], image: chairImage, description: "Une assise généreuse qui laisse apparaître le dessin des fibres.", format: "Assise" },
  { name: "Console en rotin", category: "Mobilier", categorySlug: "mobilier", subcategory: "Tables d'appoint", materials: ["Rotin", "Cannage"], colors: ["Naturel", "Noir"], image: chairImage, description: "Des lignes fines et un tressage discret pour l'entrée ou le séjour.", format: "Console" },
  { name: "Composition murale Éclosion", category: "Décoration murale", categorySlug: "decoration-murale", subcategory: "Compositions", materials: ["Raphia", "Rotin"], colors: ["Naturel", "Crème"], image: decorImage, description: "Une composition de fibres et de reliefs pensée comme un tableau vivant.", format: "Composition murale", featured: true },
  { name: "Disque de raphia", category: "Décoration murale", categorySlug: "decoration-murale", subcategory: "Disques tressés", materials: ["Raphia"], colors: ["Naturel", "Terracotta"], image: decorImage, description: "Un cercle de raphia travaillé à la main, à laisser seul ou à composer.", format: "Pièce murale" },
  { name: "Éventail mural", category: "Décoration murale", categorySlug: "decoration-murale", subcategory: "Éventails", materials: ["Raphia", "Osier"], colors: ["Naturel", "Vert sauge"], image: decorImage, description: "Des fibres déployées en éventail pour apporter mouvement et texture.", format: "Pièce murale" },
  { name: "Soleil en fibres", category: "Décoration murale", categorySlug: "decoration-murale", subcategory: "Disques tressés", materials: ["Rotin", "Raphia"], colors: ["Naturel", "Noir"], image: decorImage, description: "Un décor mural rond composé de brins souples et de lignes rayonnantes.", format: "Pièce murale" },
  { name: "Tressage mural Ligne", category: "Décoration murale", categorySlug: "decoration-murale", subcategory: "Compositions", materials: ["Rotin", "Osier"], colors: ["Naturel", "Crème"], image: decorImage, description: "Une pièce graphique où les matières naturelles dessinent un rythme.", format: "Composition murale" },
  { name: "Rosace de raphia", category: "Décoration murale", categorySlug: "decoration-murale", subcategory: "Rosaces", materials: ["Raphia"], colors: ["Naturel", "Terracotta", "Crème"], image: decorImage, description: "Une rosace de raphia dont chaque fibre garde sa singularité.", format: "Pièce murale" },
  { name: "Corbeille à anses", category: "Vannerie & rangement", categorySlug: "vannerie-rangement", subcategory: "Corbeilles", materials: ["Osier", "Raphia"], colors: ["Naturel", "Crème"], image: decorImage, description: "Une corbeille du quotidien tressée dans des fibres naturelles.", format: "Vannerie" },
  { name: "Panier haut", category: "Vannerie & rangement", categorySlug: "vannerie-rangement", subcategory: "Paniers", materials: ["Osier", "Rotin"], colors: ["Naturel", "Vert sauge"], image: decorImage, description: "Un panier élancé pour ranger plaids, magazines ou objets du quotidien.", format: "Vannerie" },
  { name: "Panier mural", category: "Vannerie & rangement", categorySlug: "vannerie-rangement", subcategory: "Paniers muraux", materials: ["Raphia", "Osier"], colors: ["Naturel", "Terracotta"], image: decorImage, description: "Un panier pensé pour le mur, entre rangement léger et décor tressé.", format: "Vannerie" },
  { name: "Panier de récolte", category: "Vannerie & rangement", categorySlug: "vannerie-rangement", subcategory: "Paniers", materials: ["Osier"], colors: ["Naturel", "Noir"], image: decorImage, description: "Une forme ouverte et pratique, réalisée dans l'esprit de la vannerie.", format: "Vannerie" },
  { name: "Corbeille ronde", category: "Vannerie & rangement", categorySlug: "vannerie-rangement", subcategory: "Corbeilles", materials: ["Raphia", "Rotin"], colors: ["Naturel", "Crème", "Terracotta"], image: decorImage, description: "Une corbeille circulaire aux bords souples et au tressage régulier.", format: "Vannerie" },
  { name: "Set de paniers tressés", category: "Vannerie & rangement", categorySlug: "vannerie-rangement", subcategory: "Paniers", materials: ["Osier", "Raphia"], colors: ["Naturel", "Crème"], image: decorImage, description: "Des paniers de rangement à imaginer dans différentes dimensions.", format: "Vannerie" },
];

export const products: Product[] = productSeeds.map((product, index) => {
  const slug = product.name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return { ...product, id: `rotin-${index + 1}`, slug };
});

export function getProduct(categorySlug: string, slug: string) {
  return products.find((product) => product.categorySlug === categorySlug && product.slug === slug);
}