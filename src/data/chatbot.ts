import { site } from "@/config/site";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import type { FileRouteTypes } from "@/routeTree.gen";

/** A link shown under an answer: a page of the site, or an external URL (WhatsApp). */
export type ChatLink = { label: string } & (
  { to: FileRouteTypes["to"]; href?: never } | { href: string; to?: never }
);

export type ChatFaq = {
  id: string;
  /** Quick-reply chip, also shown as the visitor's message when clicked. */
  label: string;
  /**
   * Words matched against typed questions, lowercase and without accents. A keyword of five
   * letters or more also matches longer words ("delai" matches "delais"); shorter ones and
   * phrases ("sur mesure") must appear whole.
   */
  keywords: string[];
  answer: string;
  link?: ChatLink;
};

export const chatGreeting =
  "Bonjour et bienvenue chez Rotin Amis ! Choisissez un sujet ci-dessous ou posez-nous votre question.";

export const chatFallback = "Je transmets votre question à l'atelier";

export const chatFaq: ChatFaq[] = [
  {
    id: "collections",
    label: "Collections",
    keywords: [
      "collection",
      "catalogue",
      "produit",
      "modele",
      "piece",
      "miroir",
      "luminaire",
      "suspension",
      "lampe",
      "lampadaire",
      "mobilier",
      "fauteuil",
      "chaise",
      "tabouret",
      "table",
      "panier",
      "vannerie",
      "decoration",
    ],
    answer:
      "Miroirs, luminaires, mobilier, décoration murale et vannerie : toutes nos pièces sont tressées à la main dans notre atelier. Parcourez les collections et ajoutez vos coups de cœur à « Ma sélection ».",
    link: { label: "Voir les collections", to: "/collections" },
  },
  {
    id: "sur-mesure",
    label: "Sur mesure",
    keywords: [
      "sur mesure",
      "mesure",
      "personnalis",
      "dimension",
      "taille",
      "couleur",
      "teinte",
      "adapter",
      "croquis",
      "projet",
    ],
    answer:
      "Une taille, une teinte ou une forme qui n'existe pas encore ? Nous adaptons nos modèles ou créons votre pièce à partir d'une photo, d'un croquis ou de quelques mesures.",
    link: { label: "Décrire mon projet", to: "/sur-mesure" },
  },
  {
    id: "professionnels",
    label: "Professionnels",
    keywords: [
      "pro",
      "pros",
      "professionnel",
      "restaurant",
      "hotel",
      "riad",
      "cafe",
      "bar",
      "boutique",
      "architecte",
      "decorateur",
      "chantier",
      "quantite",
      "serie",
      "gros",
    ],
    answer:
      "Restaurants, hôtels, riads, boutiques, architectes : nous fabriquons à l'unité comme en série pour vos projets. Décrivez-nous le lieu et les quantités, nous revenons vers vous avec une proposition.",
    link: { label: "Projet professionnel", to: "/sur-mesure" },
  },
  {
    id: "prix",
    label: "Prix & devis",
    keywords: [
      "prix",
      "tarif",
      "cout",
      "coute",
      "combien",
      "devis",
      "budget",
      "cher",
      "paiement",
      "payer",
    ],
    answer:
      "Nous n'affichons pas de prix : chaque pièce est faite à la main et son prix dépend des dimensions, de la teinte et de la quantité. Envoyez-nous votre demande sur WhatsApp, le devis est gratuit.",
    link: {
      label: "Demander un devis",
      href: buildWhatsAppLink("Bonjour Rotin Amis, je souhaite demander un devis."),
    },
  },
  {
    id: "delais",
    label: "Délais & livraison",
    keywords: [
      "delai",
      "livraison",
      "livrer",
      "livrez",
      "expedition",
      "envoi",
      "envoyer",
      "quand",
      "temps",
      "fabrication",
      "commande",
      "commander",
    ],
    answer:
      "Chaque pièce est fabriquée à la commande : le délai dépend du modèle et de la quantité, et nous vous le confirmons avec le devis. Nous livrons partout au Maroc.",
  },
  {
    id: "atelier",
    label: "Visiter l'atelier",
    keywords: [
      "atelier",
      "visite",
      "visiter",
      "adresse",
      "venir",
      "passer",
      "itineraire",
      "ou etes",
      "ou se trouve",
      "plan",
      "situe",
      "trouver",
      "horaire",
      "ouvert",
      "sale",
      "bouknadel",
    ],
    answer: `Notre atelier se trouve ${site.address}. Prévenez-nous sur WhatsApp avant de passer, nous serons ravis de vous montrer le travail en cours.`,
    link: { label: "Découvrir l'atelier", to: "/atelier" },
  },
  {
    id: "whatsapp",
    label: "Parler à l'atelier",
    keywords: [
      "whatsapp",
      "parler",
      "contact",
      "contacter",
      "appel",
      "telephone",
      "numero",
      "joindre",
      "humain",
      "conseil",
    ],
    answer: `Écrivez-nous sur WhatsApp, c'est l'équipe de l'atelier qui vous répond. Vous pouvez aussi nous appeler au ${site.phone}.`,
    link: {
      label: "Ouvrir WhatsApp",
      href: buildWhatsAppLink("Bonjour Rotin Amis, j'ai une question."),
    },
  },
];
