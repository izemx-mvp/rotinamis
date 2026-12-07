import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { MapPin, Navigation, Phone } from "lucide-react";

import { InstagramIcon, LeafEyebrow, WhatsAppIcon } from "@/components/site/brand";
import { PageHero } from "@/components/site/blocks";
import { SelectField, TextAreaField, TextField } from "@/components/site/form-fields";
import { directionsUrl, mapsUrl, site } from "@/config/site";
import { getProductBySlug } from "@/data/products";
import { getClientImages } from "@/lib/images";
import { jsonLdScript, localBusinessJsonLd, pageHead } from "@/lib/seo";
import { buildFormMessage, buildWhatsAppLink } from "@/lib/whatsapp";

export const Route = createFileRoute("/contact")({
  head: () => ({
    ...pageHead({
      title: "Contact : WhatsApp, téléphone et adresse de l'atelier",
      description: `Contactez l'atelier Rotin Amis sur WhatsApp ou par téléphone (${site.phone}). ${site.address}. Devis et rendez-vous.`,
      path: "/contact",
    }),
    scripts: [jsonLdScript(localBusinessJsonLd())],
  }),
  component: ContactPage,
});

const SUBJECTS = [
  "Demande de devis",
  "Projet sur mesure",
  "Projet professionnel",
  "Visite de l'atelier",
  "Autre question",
] as const;

const contactSchema = z.object({
  nom: z.string().trim().min(2, "Indiquez votre nom.").max(80, "80 caractères maximum."),
  telephone: z
    .string()
    .trim()
    .max(25, "Numéro trop long.")
    .regex(/^[+\d\s().-]*$/, "Utilisez uniquement des chiffres, espaces et le signe +.")
    .optional(),
  sujet: z.enum(SUBJECTS, { message: "Choisissez un sujet." }),
  message: z
    .string()
    .trim()
    .min(10, "Votre message est un peu court.")
    .max(1500, "1500 caractères maximum."),
});

type ContactForm = z.infer<typeof contactSchema>;

function ContactFormCard() {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactForm>({ resolver: zodResolver(contactSchema) });

  const onSubmit = (values: ContactForm) => {
    const message = buildFormMessage(`${values.sujet.toLowerCase()} :`, [
      ["Nom", values.nom],
      ["Téléphone", values.telephone],
      ["Message", values.message],
    ]);
    window.open(buildWhatsAppLink(message), "_blank", "noopener,noreferrer");
    setSent(true);
  };

  return (
    <form className="form-card grid gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <h2 className="display-3 text-night">Écrire à l'atelier</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Nom"
          required
          autoComplete="name"
          registration={register("nom")}
          error={errors.nom}
        />
        <TextField
          label="Téléphone"
          type="tel"
          autoComplete="tel"
          registration={register("telephone")}
          error={errors.telephone}
        />
      </div>
      <SelectField
        label="Sujet"
        required
        options={SUBJECTS}
        registration={register("sujet")}
        error={errors.sujet}
      />
      <TextAreaField
        label="Message"
        required
        rows={5}
        placeholder="Votre question, la pièce qui vous intéresse, vos dimensions…"
        registration={register("message")}
        error={errors.message}
      />
      <button type="submit" className="btn btn-night btn-block">
        <WhatsAppIcon /> Envoyer sur WhatsApp
      </button>
      <p className="text-center text-sm text-muted-foreground" aria-live="polite">
        {sent
          ? "WhatsApp s'est ouvert avec votre message : il ne reste qu'à l'envoyer."
          : "Votre message s'ouvre dans WhatsApp : rien n'est envoyé ni enregistré sur ce site."}
      </p>
    </form>
  );
}

function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Parlons de"
        accent="votre projet"
        lead="Le plus simple est de nous écrire sur WhatsApp, avec une photo si vous en avez une. Vous pouvez aussi nous appeler ou passer à l'atelier sur rendez-vous."
        image={getProductBySlug("miroir-anneau-raphia")?.image}
        detailImage={getClientImages()[0]}
        imageAlt="Miroirs anneaux en raphia de couleur"
        crumbs={[{ label: "Contact" }]}
      />

      <section className="section-tight">
        <div className="container-site contact-cards">
          <a
            className="contact-card"
            href={buildWhatsAppLink("Bonjour Rotin Amis, j'ai une question.")}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon />
            <span className="contact-card-label">WhatsApp</span>
            <span className="contact-card-value">{site.phone}</span>
            <span className="text-sm text-muted-foreground">Le moyen le plus rapide</span>
          </a>
          <a className="contact-card" href={site.phoneHref}>
            <Phone aria-hidden="true" />
            <span className="contact-card-label">Téléphone</span>
            <span className="contact-card-value">{site.phone}</span>
            <span className="text-sm text-muted-foreground">ou {site.secondPhone}</span>
          </a>
          <a
            className="contact-card"
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MapPin aria-hidden="true" />
            <span className="contact-card-label">Atelier</span>
            <span className="contact-card-value">{site.locality}</span>
            <span className="text-sm text-muted-foreground">{site.address}</span>
          </a>
          <a
            className="contact-card"
            href={site.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <InstagramIcon />
            <span className="contact-card-label">Instagram</span>
            <span className="contact-card-value">{site.instagram}</span>
            <span className="text-sm text-muted-foreground">Les pièces du moment</span>
          </a>
        </div>
      </section>

      <section className="section section-linen">
        <div className="container-site grid gap-10 lg:grid-cols-2">
          <ContactFormCard />
          <div className="grid content-start gap-6">
            <div>
              <LeafEyebrow>Plan d'accès</LeafEyebrow>
              <h2 className="display-3 text-night">
                {site.locality}, <em className="text-honey-ink">{site.region}</em>
              </h2>
              <p className="mt-3 text-muted-foreground">
                {site.address}. Visites sur rendez-vous : prévenez-nous de votre passage.
              </p>
            </div>
            <div className="map-frame">
              <iframe
                src={mapsUrl}
                title={`Plan d'accès à l'atelier Rotin Amis, ${site.address}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-night w-fit"
            >
              <Navigation aria-hidden="true" /> Itinéraire
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
