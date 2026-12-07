import { atelierImage, getProjectImages } from "@/lib/images";

export const projectTypes = [
  "Restauration",
  "Maison d'hôtes",
  "Commerce",
  "Événementiel",
  "Résidentiel",
] as const;

export type ProjectType = (typeof projectTypes)[number];

export type Project = {
  slug: string;
  title: string;
  category: ProjectType;
  setting: string;
  summary: string;
  story: string[];
  pieces: string[];
  /** Main image (= images[0]). */
  image: string;
  /** First = cover, then <slug>-2.webp, <slug>-3.webp… */
  images: string[];
  /** Product slugs used in the project. */
  products: string[];
};

type Seed = Omit<Project, "image" | "images">;

// CONTENU EXEMPLE À REMPLACER
const projectSeeds: Seed[] = [
  {
    slug: "restaurant-bar-suspensions",
    title: "Un bar sous les tambours tressés",
    category: "Restauration",
    setting: "Suspensions sur mesure",
    summary:
      "Une série de suspensions en forme de tambour, mêlant cannage et tissu, rythme le comptoir d'un restaurant.",
    story: [
      "Le lieu avait besoin d'une lumière chaleureuse au-dessus du bar, sans perdre la lecture des volumes. Nous avons dessiné une suspension en forme de tambour : une armature en rotin, une bande de cannage et un tissu tendu qui adoucit la lumière.",
      "Les suspensions ont été réalisées en série, dans une même teinte, pour qu'elles se lisent comme une seule ligne au-dessus du comptoir. Les hauteurs de câble ont été ajustées sur place.",
    ],
    pieces: [
      "Suspensions tambour cannage et tissu",
      "Teinte naturelle",
      "Câbles ajustés à la pose",
    ],
    products: ["suspension-cloche", "suspension-dome", "tabouret-cannage"],
  },
  {
    slug: "cuisine-riad-tabourets",
    title: "La cuisine d'un riad",
    category: "Maison d'hôtes",
    setting: "Tabourets et suspensions",
    summary:
      "Des tabourets cannés et des suspensions aux tons terre cuite réchauffent la cuisine ouverte d'un riad.",
    story: [
      "Dans cette cuisine ouverte sur le patio, les hôtes prennent leur petit-déjeuner au comptoir. Il fallait des assises confortables, faciles à déplacer et assez robustes pour un usage quotidien.",
      "Nous avons proposé nos tabourets à assise cannée, accompagnés de suspensions teintées dans des tons terre cuite qui répondent aux matières et aux couleurs du riad.",
    ],
    pieces: [
      "Tabourets de bar à assise cannée",
      "Suspensions teintées orange",
      "Hauteur d'assise adaptée au comptoir",
    ],
    products: ["tabouret-cannage", "tabouret-de-comptoir", "suspension-panier"],
  },
  {
    slug: "showroom-boutique",
    title: "Une boutique habillée de fibres",
    category: "Commerce",
    setting: "Mobilier et décor",
    summary:
      "Miroirs, paniers et luminaires composent l'univers d'une boutique de décoration, du mur à la vitrine.",
    story: [
      "Pour cette boutique, l'idée était de créer un décor qui serve aussi de présentoir. Les miroirs et les pièces murales structurent les murs, tandis que les paniers accueillent les produits.",
      "Les pièces ont été choisies dans nos collections puis déclinées dans des tailles adaptées aux étagères et à la vitrine.",
    ],
    pieces: ["Miroirs et pièces murales", "Paniers de présentation", "Suspensions de vitrine"],
    products: ["miroir-anneau-raphia", "set-de-paniers-tresses", "suspension-nacre"],
  },
  {
    slug: "stand-salon-professionnel",
    title: "Un stand de salon professionnel",
    category: "Événementiel",
    setting: "Scénographie tressée",
    summary:
      "Un stand de salon pensé comme un intérieur : suspensions, assises et pièces murales pour accueillir les visiteurs.",
    story: [
      "Sur un salon, un stand doit se remarquer de loin et donner envie d'entrer. Nous avons composé un espace chaleureux avec de grandes suspensions, des assises et une composition murale en fond de stand.",
      "Les pièces ont été préparées pour être montées et démontées rapidement, puis réutilisées après l'événement.",
    ],
    pieces: [
      "Grandes suspensions en raphia",
      "Fauteuils et tables d'appoint",
      "Composition murale",
    ],
    products: ["suspension-geante-raphia", "fauteuil-cocon", "composition-murale-eclosion"],
  },
  {
    slug: "villa-salon",
    title: "Le salon d'une villa",
    category: "Résidentiel",
    setting: "Assises et lumière",
    summary:
      "Fauteuils, lampadaire et miroir accompagnent un salon lumineux, dans des teintes naturelles et miel.",
    story: [
      "Les propriétaires souhaitaient un salon calme, où les matières naturelles dialoguent avec un mobilier contemporain. Nous avons sélectionné des pièces aux lignes rondes et des teintes chaudes.",
      "Le lampadaire fuseau éclaire l'angle de lecture le soir, tandis que le miroir soleil agrandit visuellement la pièce.",
    ],
    pieces: ["Fauteuils cocon", "Lampadaire fuseau", "Miroir soleil"],
    products: ["fauteuil-cocon", "lampadaire-fuseau", "miroir-soleil"],
  },
  {
    slug: "cafe-terrasse",
    title: "Une terrasse de café",
    category: "Restauration",
    setting: "Assises pour l'extérieur abrité",
    summary:
      "Chaises tressées et suspensions en panier pour une terrasse couverte, conviviale du matin au soir.",
    story: [
      "Une terrasse couverte demande des pièces légères, faciles à empiler et à entretenir. Nous avons retenu des chaises tressées et des suspensions en forme de panier, adaptées à l'extérieur abrité.",
      "Les teintes ont été choisies pour rester harmonieuses avec le mobilier existant et les plantes de la terrasse.",
    ],
    pieces: ["Chaises tressées", "Suspensions panier", "Tables d'appoint"],
    products: ["chaise-tressee", "suspension-panier", "table-d-appoint-ronde"],
  },
];

export const projects: Project[] = projectSeeds.map((seed) => {
  const images = getProjectImages(seed.slug, atelierImage);
  return { ...seed, images, image: images[0] ?? atelierImage };
});

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
