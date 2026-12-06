import heroImage from "@/assets/hero-atelier.webp";
import lampImage from "@/assets/product-lamp.webp";
import mirrorImage from "@/assets/product-mirror.webp";
import chairImage from "@/assets/product-chair.webp";
import decorImage from "@/assets/product-decor.webp";

export type Project = {
  slug: string;
  title: string;
  category: string;
  setting: string;
  summary: string;
  image: string;
  products: string[];
};

// CONTENU EXEMPLE À REMPLACER
export const projects: Project[] = [
  { slug: "patio-de-lumiere", title: "Un patio de lumière", category: "Hôtellerie", setting: "Lumières tressées", summary: "Des suspensions en rotin composent une lumière douce au-dessus d'un espace de partage.", image: heroImage, products: ["suspension-nacre", "miroir-soleil"] },
  { slug: "matiere-en-suspension", title: "La matière en suspension", category: "Restauration", setting: "Suspensions sur mesure", summary: "Une série de luminaires tressés accompagne les lignes d'un lieu de réception.", image: lampImage, products: ["suspension-dome", "suspension-cloche"] },
  { slug: "reflets-naturels", title: "Reflets naturels", category: "Maison", setting: "Miroirs muraux", summary: "Des miroirs aux fibres rayonnantes apportent relief et lumière à un intérieur.", image: mirrorImage, products: ["miroir-soleil", "miroir-arche"] },
  { slug: "assises-tressees", title: "Assises tressées", category: "Architecture intérieure", setting: "Mobilier en rotin", summary: "Des assises pensées autour du geste du tressage et du confort d'usage.", image: chairImage, products: ["fauteuil-lisiere", "tabouret-de-comptoir"] },
  { slug: "mur-de-fibres", title: "Un mur de fibres", category: "Maison", setting: "Composition murale", summary: "Une composition en raphia et rotin crée un point de matière dans la pièce.", image: decorImage, products: ["composition-murale-eclosion", "disque-de-raphia"] },
  { slug: "accueil-tresse", title: "Un accueil tressé", category: "Hôtellerie", setting: "Décor & rangement", summary: "Des éléments de vannerie accompagnent un accueil imaginé autour des matières naturelles.", image: heroImage, products: ["corbeille-a-anses", "panier-haut"] },
];