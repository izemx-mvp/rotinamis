import { useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Building2,
  Check,
  Hand,
  Hotel,
  MessageCircle,
  Palette,
  Ruler,
  Store,
  Truck,
} from "lucide-react";

import {
  InstagramIcon,
  LeafEyebrow,
  LogoMark,
  Reveal,
  SectionHeading,
  WhatsAppIcon,
} from "@/components/site/brand";
import { CategoryTile, ProductCard, ProjectCard, TextLink } from "@/components/site/cards";
import { CtaBand } from "@/components/site/blocks";
import { SmartImage } from "@/components/site/smart-image";
import { Cannage3D, HeroLamp3D } from "@/components/three/lazy";
import { categories, site } from "@/config/site";
import { getFeaturedProducts, products } from "@/data/products";
import { projects } from "@/data/projects";
import { materialStories, processSteps as steps } from "@/data/content";
import heroPoster from "@/assets/hero-poster.webp";
import heroPosterMobile from "@/assets/hero-poster-mobile.webp";
import { getClientImages, getMaterialImage, heroImage } from "@/lib/images";
import { jsonLdScript, localBusinessJsonLd, pageHead } from "@/lib/seo";
import { buildWhatsAppLink } from "@/lib/whatsapp";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    ...pageHead({
      title: "Rotin Amis · Atelier de rotin, raphia et cannage à Salé",
      description:
        "Miroirs, luminaires, mobilier et vannerie en rotin, raphia et cannage, faits main dans notre atelier de Sidi Bouknadel, à Salé. Pièces de collection ou sur mesure, devis sur WhatsApp.",
      path: "/",
    }),
    scripts: [jsonLdScript(localBusinessJsonLd())],
  }),
  component: HomePage,
});

const heroTrust = [
  { icon: Hand, title: "100 % fait main", text: "dans notre atelier de Sidi Bouknadel" },
  { icon: Ruler, title: "Sur mesure", text: "dimensions, teintes et séries" },
  { icon: Truck, title: "Livraison", text: "partout au Maroc" },
  { icon: MessageCircle, title: "Devis gratuit", text: "réponse rapide sur WhatsApp" },
];

function HomeHero() {
  const heroRef = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);
  return (
    <section ref={heroRef} className="home-hero section-dark" data-3d={ready ? "ready" : undefined}>
      {/* Poster = a still frame of the 3D scene: shown instantly (LCP), then cross-fades into
          the live lamp. It stays as the hero image where 3D is off (reduced motion, low-end). */}
      <picture className="home-hero-photo">
        <source media="(max-width: 767px)" srcSet={heroPosterMobile} />
        <SmartImage
          src={heroPoster}
          alt="Suspension en rotin tressé allumée, projetant l'ombre de son tressage sur un mur bleu nuit"
          priority
          sizes="100vw"
        />
      </picture>
      <div className="home-hero-scrim" aria-hidden="true" />
      <HeroLamp3D heroRef={heroRef} onReady={() => setReady(true)} />
      <div className="container-site relative">
        <div className="home-hero-content">
          <LeafEyebrow inverse>Atelier de rotin · Sidi Bouknadel, Salé</LeafEyebrow>
          <h1>
            La lumière, <em>tressée à la main</em>
          </h1>
          <p className="home-hero-lead">
            Miroirs, luminaires, mobilier et vannerie en rotin, raphia et cannage, façonnés pièce
            par pièce dans notre atelier. En collection ou sur mesure, pour la maison comme pour les
            professionnels.
          </p>
          <div className="home-hero-actions">
            <Link to="/collections" className="btn btn-gold">
              Découvrir les collections <ArrowRight aria-hidden="true" />
            </Link>
            <a
              className="btn btn-ghost"
              href={buildWhatsAppLink("Bonjour Rotin Amis, je souhaite demander un devis.")}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon /> Demander un devis
            </a>
          </div>
        </div>
        <ul className="hero-trust" aria-label="Nos engagements">
          {heroTrust.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <Icon aria-hidden="true" />
              <span>
                <strong>{title}</strong>
                {text}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="hero-scroll-hint" aria-hidden="true">
        Défiler
        <span />
      </div>
    </section>
  );
}

function Marquee() {
  const words = [
    "Rotin",
    "Raphia",
    "Cannage",
    "Osier",
    "Fait main à Salé",
    "Sur mesure",
    "Pour les pros",
  ];
  const row = (hidden: boolean) => (
    <div className="marquee-item" aria-hidden={hidden || undefined}>
      {words.map((word) => (
        <span key={word} className="inline-flex items-center gap-[2.2rem]">
          {word}
          <LogoMark />
        </span>
      ))}
    </div>
  );
  return (
    <div className="marquee" role="presentation">
      <p className="sr-only">
        Rotin, raphia, cannage et osier, fait main à Salé, sur mesure et pour les professionnels.
      </p>
      <div className="marquee-track" aria-hidden="true">
        {row(true)}
        {row(true)}
      </div>
    </div>
  );
}

function CollectionsSection() {
  return (
    <section className="section">
      <div className="container-site">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="Les collections"
            title="Cinq familles,"
            accent="un même geste"
            description="Du miroir à la corbeille, chaque pièce naît des mêmes mains et des mêmes fibres naturelles."
          />
          <div className="mb-[clamp(2.2rem,4vw,3.5rem)]">
            <TextLink to="/collections">Voir toutes les pièces</TextLink>
          </div>
        </div>
        <div className="category-grid">
          {categories.map((category, index) => (
            <CategoryTile key={category.slug} slug={category.slug} large={index === 0} />
          ))}
        </div>
      </div>
    </section>
  );
}

function SignatureSection() {
  const featured = getFeaturedProducts().slice(0, 8);
  return (
    <section className="section section-linen">
      <div className="container-site">
        <SectionHeading
          eyebrow="Pièces signatures"
          title="Celles qu'on nous demande"
          accent="le plus souvent"
          description="Ajoutez vos coups de cœur à votre sélection, puis envoyez-la à l'atelier pour un devis sur WhatsApp."
        />
        <div className="product-grid">
          {featured.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
        <div className="mt-12 text-center">
          <Link to="/collections" className="btn btn-night">
            Explorer les {products.length} pièces <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function MatieresSection() {
  const hostRef = useRef<HTMLElement>(null);
  return (
    <section ref={hostRef} className="section section-dark matieres-section">
      <Cannage3D hostRef={hostRef} />
      <div className="container-site">
        <SectionHeading
          inverse
          center
          eyebrow="Matières"
          title="Quatre fibres,"
          accent="mille gestes"
          description="Nous travaillons des fibres naturelles, choisies pour leur souplesse, leur tenue et la lumière qu'elles laissent passer."
        />
        <div className="material-grid">
          {materialStories.map((material, index) => {
            const image = getMaterialImage(material.name);
            return (
              <Reveal key={material.name} delay={index * 0.08}>
                <div className="material-card">
                  {image && (
                    <div className="frame-circle">
                      <SmartImage
                        src={image}
                        alt={`Gros plan sur la fibre : ${material.name.toLowerCase()}`}
                        sizes="208px"
                      />
                    </div>
                  )}
                  <h3>{material.name}</h3>
                  <p>{material.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
        <div className="mt-12 text-center">
          <TextLink to="/atelier">Découvrir l'atelier</TextLink>
        </div>
      </div>
    </section>
  );
}

function ProsSection() {
  const image = projects[0]?.image ?? heroImage;
  const audiences = [
    { icon: Hotel, label: "Hôtels, riads et maisons d'hôtes" },
    { icon: Building2, label: "Architectes et décorateurs d'intérieur" },
    { icon: Store, label: "Restaurants, cafés et boutiques" },
  ];
  return (
    <section className="section">
      <div className="container-site split">
        <Reveal>
          <div
            className="frame-arch frame-outline mx-auto max-w-md"
            style={{ aspectRatio: "4 / 5" }}
          >
            <SmartImage
              src={image}
              alt="Suspensions en rotin réalisées pour un restaurant"
              sizes="(min-width: 960px) 28rem, 90vw"
            />
          </div>
        </Reveal>
        <div>
          <SectionHeading
            eyebrow="Sur-mesure & Pros"
            title="Votre pièce,"
            accent="à vos dimensions"
            description="Une teinte précise, une taille hors norme, une série pour tout un restaurant : l'atelier adapte ses modèles ou crée la pièce qui manque à votre projet."
          />
          <ul className="feature-list">
            <li>
              <Ruler aria-hidden="true" />
              <span>Dimensions, formes et densité de tressage ajustées à votre espace.</span>
            </li>
            <li>
              <Palette aria-hidden="true" />
              <span>
                Huit teintes d'atelier, du naturel au noir, en passant par la moutarde et le vert.
              </span>
            </li>
            <li>
              <Check aria-hidden="true" />
              <span>
                Séries homogènes pour l'hôtellerie et la restauration, avec un délai annoncé.
              </span>
            </li>
          </ul>
          <div className="mb-8 flex flex-wrap gap-2">
            {audiences.map(({ icon: Icon, label }) => (
              <span key={label} className="badge-soft">
                <Icon size={14} aria-hidden="true" /> {label}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/sur-mesure" className="btn btn-night">
              Démarrer un projet <ArrowRight aria-hidden="true" />
            </Link>
            <Link to="/realisations" className="btn btn-outline">
              Voir les réalisations
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProjectsSection() {
  return (
    <section className="section section-linen">
      <div className="container-site">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="Réalisations"
            title="Ils ont fait entrer"
            accent="le rotin chez eux"
            description="Restaurants, riads, boutiques, salons et maisons : quelques projets menés avec l'atelier."
          />
          <div className="mb-[clamp(2.2rem,4vw,3.5rem)]">
            <TextLink to="/realisations">Toutes les réalisations</TextLink>
          </div>
        </div>
        <div className="projects-editorial">
          {projects.slice(0, 3).map((project, index) => (
            <ProjectCard
              key={project.slug}
              project={project}
              index={index}
              className={index === 0 ? "project-feature" : "project-side"}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function ProcessSection() {
  const teamImage = getClientImages()[0];
  return (
    <section className="section">
      <div className="container-site">
        <SectionHeading
          eyebrow="Le geste de l'atelier"
          title="De votre idée"
          accent="à la pièce finie"
          description="Un échange simple, un devis clair, puis le temps du travail à la main."
        />
        <ol className="timeline">
          {steps.map((step, index) => (
            <li key={step.title} className="timeline-step">
              <Reveal delay={index * 0.08}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
        <Reveal>
          <div className="atelier-band">
            {teamImage && (
              <SmartImage
                src={teamImage}
                alt="L'équipe de l'atelier Rotin Amis devant un mur de miroirs en raphia"
                sizes="(min-width: 1100px) 70rem, 100vw"
              />
            )}
            <div className="atelier-band-copy">
              <LeafEyebrow inverse>L'atelier, en vrai</LeafEyebrow>
              <p className="atelier-band-quote">
                « Chaque pièce passe par plusieurs mains avant de quitter l'atelier. »
              </p>
              <p className="atelier-band-text">
                L'atelier se trouve sur la {site.street}, à {site.locality}. Passez voir les
                pièces en cours et toucher les fibres : il suffit de nous prévenir.
              </p>
              <Link to="/atelier" className="btn btn-gold btn-sm">
                Visiter l'atelier <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function InstagramSection() {
  const client = getClientImages().map((src, index) => ({
    src,
    alt: `Photo de l'atelier Rotin Amis ${index + 1}`,
  }));
  const projectTiles = projects.map((project) => ({
    src: project.image,
    alt: `${project.title}, réalisation Rotin Amis`,
  }));
  const productTiles = getFeaturedProducts().map((product) => ({
    src: product.image,
    alt: product.name,
  }));
  // Real workshop photos first, then projects and products, interleaved for rhythm.
  const pool = [...client, ...projectTiles.slice(0, 2), ...productTiles];
  const seen = new Set<string>();
  const tiles = pool.filter((tile) => !seen.has(tile.src) && seen.add(tile.src)).slice(0, 6);
  return (
    <section className="section-tight">
      <div className="container-site">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <LeafEyebrow>Instagram</LeafEyebrow>
            <h2 className="display-2 text-night">
              Suivez l'atelier, <em className="text-honey-ink">{site.instagram}</em>
            </h2>
          </div>
          <a
            href={site.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline"
          >
            <InstagramIcon /> Nous suivre
          </a>
        </div>
        <div className="insta-grid">
          {tiles.map((tile) => (
            <a
              key={tile.src}
              href={site.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="insta-tile"
              aria-label={`${tile.alt} — voir sur Instagram`}
            >
              <SmartImage
                src={tile.src}
                alt=""
                sizes="(min-width: 1100px) 16vw, (min-width: 720px) 33vw, 50vw"
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function HomePage() {
  return (
    <>
      <HomeHero />
      <Marquee />
      <CollectionsSection />
      <SignatureSection />
      <MatieresSection />
      <ProsSection />
      <ProjectsSection />
      <ProcessSection />
      <InstagramSection />
      <CtaBand />
    </>
  );
}
