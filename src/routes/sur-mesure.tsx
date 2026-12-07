import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Building2, Check, Home, Hotel, Layers, Palette, Ruler, Store, Sun } from "lucide-react";

import { LeafEyebrow, Reveal, SectionHeading, WhatsAppIcon } from "@/components/site/brand";
import { CtaBand, PageHero } from "@/components/site/blocks";
import { ProjectCard } from "@/components/site/cards";
import { ChoiceField, SelectField, TextAreaField, TextField } from "@/components/site/form-fields";
import { SmartImage } from "@/components/site/smart-image";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { processSteps, projectKinds, timelines } from "@/data/content";
import { projects } from "@/data/projects";
import { getClientImages, getMaterialImage } from "@/lib/images";
import { pageHead } from "@/lib/seo";
import { buildFormMessage, buildWhatsAppLink } from "@/lib/whatsapp";

export const Route = createFileRoute("/sur-mesure")({
  head: () =>
    pageHead({
      title: "Sur-mesure & Pros : luminaires, miroirs et mobilier en rotin à vos dimensions",
      description:
        "Hôtels, riads, restaurants, architectes et particuliers : l'atelier Rotin Amis adapte ses modèles ou crée vos pièces en rotin, raphia et cannage, à l'unité ou en série.",
      path: "/sur-mesure",
      image: projects[0]?.image,
    }),
  component: SurMesurePage,
});

const audiences = [
  {
    icon: Home,
    title: "Particuliers",
    text: "Une suspension à la bonne hauteur, un miroir à la bonne taille, une teinte assortie à votre intérieur.",
  },
  {
    icon: Building2,
    title: "Architectes & décorateurs",
    text: "Des pièces dessinées pour vos projets, avec échanges sur plans, échantillons de teintes et délais annoncés.",
  },
  {
    icon: Hotel,
    title: "Hôtels, riads & maisons d'hôtes",
    text: "Des séries homogènes pour les chambres, les patios et les espaces communs, pensées pour durer.",
  },
  {
    icon: Store,
    title: "Restaurants, cafés & boutiques",
    text: "Luminaires, assises et décor qui donnent une identité au lieu, du comptoir à la terrasse couverte.",
  },
];

const adaptations = [
  {
    icon: Ruler,
    title: "Dimensions",
    text: "Du petit format au très grand, ajusté à votre plafond, votre mur ou votre comptoir.",
  },
  {
    icon: Palette,
    title: "Teintes",
    text: "Naturel, miel, crème, noir, moutarde, orange, rouge ou vert.",
  },
  {
    icon: Layers,
    title: "Tressage",
    text: "Plus serré pour tamiser, plus ajouré pour dessiner des ombres.",
  },
  {
    icon: Sun,
    title: "Usage",
    text: "Pièces pour l'intérieur ou l'extérieur abrité, selon l'emplacement.",
  },
];

const faq = [
  {
    q: "Faut-il un plan ou un dessin précis ?",
    a: "Non. Une photo d'inspiration, quelques mesures et une idée de la teinte suffisent pour commencer. Nous vous faisons ensuite une proposition.",
  },
  {
    q: "Pouvez-vous réaliser une série pour un établissement ?",
    a: "Oui, c'est une grande partie de notre travail : suspensions, tabourets ou miroirs en série, dans une même teinte et un même tressage.",
  },
  {
    q: "Comment se passe le devis ?",
    a: "Après échange sur WhatsApp ou à l'atelier, nous vous envoyons un devis détaillé avec le délai de fabrication. Rien n'est lancé sans votre accord.",
  },
  {
    q: "Peut-on venir voir les matières ?",
    a: "Bien sûr. L'atelier est à Sidi Bouknadel : prévenez-nous de votre passage pour voir les fibres, les teintes et les pièces en cours.",
  },
];

const PROFILES = ["Particulier", "Professionnel"] as const;

const projectSchema = z.object({
  nom: z.string().trim().min(2, "Indiquez votre nom.").max(80, "80 caractères maximum."),
  profil: z.enum(PROFILES, { message: "Choisissez votre profil." }),
  societe: z.string().trim().max(120, "120 caractères maximum.").optional(),
  ville: z.string().trim().min(2, "Indiquez la ville du projet.").max(80, "80 caractères maximum."),
  typeProjet: z.enum(projectKinds, { message: "Choisissez un type de pièce." }),
  pieces: z
    .string()
    .trim()
    .min(5, "Décrivez en quelques mots les pièces souhaitées.")
    .max(800, "800 caractères maximum."),
  dimensions: z.string().trim().max(200, "200 caractères maximum.").optional(),
  teintes: z.string().trim().max(200, "200 caractères maximum.").optional(),
  delai: z.union([z.enum(timelines), z.literal("")]).optional(),
  message: z.string().trim().max(1000, "1000 caractères maximum.").optional(),
});

type ProjectForm = z.infer<typeof projectSchema>;

function formatProjectMessage(values: ProjectForm) {
  return buildFormMessage("voici ma demande de projet sur mesure :", [
    ["Nom", values.nom],
    ["Profil", values.profil],
    ["Société / établissement", values.societe],
    ["Ville", values.ville],
    ["Type de pièce", values.typeProjet],
    ["Pièces et quantités", values.pieces],
    ["Dimensions", values.dimensions],
    ["Teintes", values.teintes],
    ["Délai souhaité", values.delai],
    ["Message", values.message],
  ]);
}

function ProjectFormCard() {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProjectForm>({
    resolver: zodResolver(projectSchema),
    defaultValues: { profil: "Particulier" },
  });
  const profil = watch("profil");

  const onSubmit = (values: ProjectForm) => {
    window.open(buildWhatsAppLink(formatProjectMessage(values)), "_blank", "noopener,noreferrer");
    setSent(true);
  };

  return (
    <form className="form-card grid gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <ChoiceField
        legend="Vous êtes"
        options={PROFILES}
        registration={register("profil")}
        error={errors.profil}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Nom"
          required
          autoComplete="name"
          registration={register("nom")}
          error={errors.nom}
        />
        <TextField
          label="Ville du projet"
          required
          autoComplete="address-level2"
          registration={register("ville")}
          error={errors.ville}
        />
      </div>
      {profil === "Professionnel" && (
        <TextField
          label="Société ou établissement"
          autoComplete="organization"
          registration={register("societe")}
          error={errors.societe}
        />
      )}
      <SelectField
        label="Type de pièce"
        required
        options={projectKinds}
        registration={register("typeProjet")}
        error={errors.typeProjet}
      />
      <TextAreaField
        label="Pièces souhaitées et quantités"
        required
        rows={3}
        placeholder="Ex. : 6 suspensions pour un comptoir, un grand miroir pour l'entrée…"
        registration={register("pieces")}
        error={errors.pieces}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Dimensions"
          placeholder="Ex. : Ø 60 cm, hauteur sous plafond 3 m"
          registration={register("dimensions")}
          error={errors.dimensions}
        />
        <TextField
          label="Teintes"
          placeholder="Ex. : naturel, noir"
          registration={register("teintes")}
          error={errors.teintes}
        />
      </div>
      <SelectField
        label="Délai souhaité"
        options={timelines}
        registration={register("delai")}
        error={errors.delai}
      />
      <TextAreaField
        label="Autres précisions"
        rows={3}
        placeholder="Usage, ambiance, contraintes de pose…"
        registration={register("message")}
        error={errors.message}
      />
      <button type="submit" className="btn btn-night btn-block" disabled={isSubmitting}>
        <WhatsAppIcon /> Envoyer ma demande sur WhatsApp
      </button>
      <p className="text-center text-sm text-muted-foreground" aria-live="polite">
        {sent
          ? "WhatsApp s'est ouvert avec votre demande : il ne reste qu'à l'envoyer. Vous pouvez y joindre des photos."
          : "Le formulaire prépare un message WhatsApp : rien n'est envoyé ni enregistré ailleurs."}
      </p>
    </form>
  );
}

function SurMesurePage() {
  const proImage = getClientImages()[1] ?? projects[1]?.image;
  return (
    <>
      <PageHero
        eyebrow="Sur-mesure & Pros"
        title="Vos pièces,"
        accent="à votre mesure"
        lead="Une dimension hors norme, une teinte précise, une série pour tout un établissement : l'atelier adapte ses modèles ou crée la pièce qui manque à votre projet."
        image={projects[0]?.image}
        detailImage={getMaterialImage("Cannage")}
        imageAlt="Suspensions tressées au-dessus du bar d'un restaurant"
        crumbs={[{ label: "Sur-mesure & Pros" }]}
      >
        <a href="#projet" className="btn btn-gold">
          Décrire mon projet
        </a>
        <Link to="/realisations" className="btn btn-ghost">
          Voir les réalisations
        </Link>
      </PageHero>

      <section className="section">
        <div className="container-site">
          <SectionHeading
            eyebrow="Pour qui"
            title="Pour la maison"
            accent="comme pour les pros"
            description="Nous travaillons aussi bien pour une seule pièce que pour l'aménagement complet d'un lieu."
          />
          <div className="audience-grid">
            {audiences.map(({ icon: Icon, title, text }, index) => (
              <Reveal key={title} delay={index * 0.06}>
                <article className="audience-card h-full">
                  <Icon aria-hidden="true" />
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-linen">
        <div className="container-site split">
          <div>
            <SectionHeading
              eyebrow="Ce que nous adaptons"
              title="Partir d'un modèle,"
              accent="ou d'une feuille blanche"
            />
            <div className="grid gap-6 sm:grid-cols-2">
              {adaptations.map(({ icon: Icon, title, text }) => (
                <div key={title}>
                  <Icon className="mb-3 h-6 w-6 text-honey-ink" aria-hidden="true" />
                  <h3 className="mb-1 text-2xl text-night">{title}</h3>
                  <p className="text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
          </div>
          {proImage && (
            <Reveal>
              <div
                className="frame-arch frame-outline mx-auto max-w-md"
                style={{ aspectRatio: "4 / 5" }}
              >
                <SmartImage
                  src={proImage}
                  alt="Tabourets cannés et suspensions dans la cuisine d'un riad"
                  sizes="(min-width: 960px) 28rem, 90vw"
                />
              </div>
            </Reveal>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container-site">
          <SectionHeading
            eyebrow="Comment ça se passe"
            title="Quatre étapes,"
            accent="sans surprise"
          />
          <ol className="timeline">
            {processSteps.map((step) => (
              <li key={step.title} className="timeline-step">
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="projet" className="section section-linen scroll-mt-24">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <SectionHeading
              eyebrow="Votre projet"
              title="Décrivez-nous"
              accent="votre idée"
              description="Remplissez ce formulaire : il prépare un message WhatsApp clair pour l'atelier. Vous pourrez y ajouter des photos avant de l'envoyer."
            />
            <ul className="feature-list">
              <li>
                <Check aria-hidden="true" />
                Réponse de l'atelier sur WhatsApp, avec des questions si besoin.
              </li>
              <li>
                <Check aria-hidden="true" />
                Devis détaillé et délai annoncé avant tout lancement.
              </li>
              <li>
                <Check aria-hidden="true" />
                Aucune donnée enregistrée sur ce site.
              </li>
            </ul>
            <LeafEyebrow>Questions fréquentes</LeafEyebrow>
            <Accordion type="single" collapsible className="rotin-accordion">
              {faq.map((item) => (
                <AccordionItem key={item.q} value={item.q}>
                  <AccordionTrigger>{item.q}</AccordionTrigger>
                  <AccordionContent>{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
          <ProjectFormCard />
        </div>
      </section>

      <section className="section">
        <div className="container-site">
          <SectionHeading
            eyebrow="Ils nous ont confié leur projet"
            title="Quelques"
            accent="réalisations"
          />
          <div className="grid gap-8 md:grid-cols-3">
            {projects.slice(0, 3).map((project, index) => (
              <ProjectCard key={project.slug} project={project} index={index} />
            ))}
          </div>
        </div>
      </section>

      <CtaBand eyebrow="Plutôt de vive voix ?" title="Appelez ou écrivez" accent="à l'atelier" />
    </>
  );
}
