import { createFileRoute } from "@tanstack/react-router";
import { CalendarCheck, Clock, MapPin, Navigation, Phone } from "lucide-react";

import { LeafEyebrow, Reveal, SectionHeading } from "@/components/site/brand";
import { CtaBand, PageHero } from "@/components/site/blocks";
import { SmartImage } from "@/components/site/smart-image";
import { directionsUrl, mapsUrl, site } from "@/config/site";
import { gestures, materialStories } from "@/data/content";
import { products } from "@/data/products";
import { atelierImage, getClientImages, getMaterialImage } from "@/lib/images";
import { pageHead } from "@/lib/seo";
import { buildWhatsAppLink } from "@/lib/whatsapp";

export const Route = createFileRoute("/atelier")({
  head: () =>
    pageHead({
      title: "L'Atelier : rotin, raphia et cannage faits main à Sidi Bouknadel",
      description:
        "Découvrez l'atelier Rotin Amis à Sidi Bouknadel, Salé : nos fibres, nos gestes, du cintrage au tressage. Prenez rendez-vous pour une visite.",
      path: "/atelier",
      image: atelierImage,
    }),
  component: AtelierPage,
});

function gestureImages() {
  // Gesture steps illustrate the fibres themselves; real workshop photos are used elsewhere.
  const fallback = [
    getMaterialImage("Rotin"),
    getMaterialImage("Osier"),
    products.find((p) => p.slug === "fauteuil-cocon")?.image,
    getMaterialImage("Cannage"),
    getMaterialImage("Raphia"),
  ];
  return gestures.map((_, index) => fallback[index] ?? atelierImage);
}

function AtelierPage() {
  const images = gestureImages();
  const appointment = buildWhatsAppLink(
    "Bonjour Rotin Amis, je souhaite prendre rendez-vous pour visiter l'atelier. Quels jours vous conviendraient ?",
  );
  const storyImage = getClientImages()[0] ?? atelierImage;
  return (
    <>
      <PageHero
        eyebrow="L'Atelier"
        title="Des mains,"
        accent="des fibres, du temps"
        lead={`Notre atelier se trouve sur la ${site.street}, à ${site.locality}. C'est ici que chaque pièce est cintrée, tressée et finie à la main.`}
        image={getClientImages()[1] ?? atelierImage}
        imageAlt="Suspensions, miroirs et assises en rotin Rotin Amis présentés sur un salon professionnel"
        detailImage={getMaterialImage("Cannage")}
        crumbs={[{ label: "L'Atelier" }]}
      >
        <a href={appointment} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
          <CalendarCheck aria-hidden="true" /> Prendre rendez-vous
        </a>
        <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
          <Navigation aria-hidden="true" /> Itinéraire
        </a>
      </PageHero>

      <section className="section">
        <div className="container-site split">
          <Reveal>
            <div className="frame-soft" style={{ aspectRatio: "4 / 3" }}>
              <SmartImage
                src={storyImage}
                alt="Pièces en rotin à l'atelier"
                sizes="(min-width: 960px) 45vw, 100vw"
              />
            </div>
          </Reveal>
          <div className="prose-rotin text-[1.06rem]">
            <SectionHeading
              eyebrow="Notre histoire"
              title="Un savoir-faire"
              accent="transmis par le geste"
            />
            <p>
              Rotin Amis, c'est un atelier de vannerie et de rotin installé à Sidi Bouknadel, entre
              Salé et Kénitra. Nous y fabriquons des miroirs, des luminaires, du mobilier et des
              pièces de décoration en fibres naturelles.
            </p>
            <p>
              Le métier s'apprend par la main : cintrer une tige sans la casser, tendre un cannage
              bien régulier, serrer un tressage pour qu'il tienne des années. Chaque pièce passe par
              plusieurs mains avant de quitter l'atelier.
            </p>
            <p>
              Nous travaillons pour des particuliers comme pour des hôtels, des restaurants, des
              boutiques et des architectes, en reprenant nos modèles ou en créant des pièces sur
              mesure.
            </p>
          </div>
        </div>
      </section>

      <section className="section section-linen">
        <div className="container-site">
          <SectionHeading
            eyebrow="Nos matières"
            title="Des fibres"
            accent="choisies une à une"
            description="Chacune a son caractère, sa souplesse et sa manière de filtrer la lumière."
            center
          />
          <div className="material-grid">
            {materialStories.map((material) => {
              const image = getMaterialImage(material.name);
              return (
                <div key={material.name} className="material-card">
                  {image && (
                    <div className="frame-circle">
                      <SmartImage
                        src={image}
                        alt={`Gros plan sur la fibre : ${material.name.toLowerCase()}`}
                        sizes="208px"
                      />
                    </div>
                  )}
                  <h3 className="text-night">{material.name}</h3>
                  <p className="text-muted-foreground">{material.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section-dark" aria-labelledby="gestes-title">
        <div className="container-site">
          <LeafEyebrow inverse>Les gestes</LeafEyebrow>
          <h2 id="gestes-title" className="display-2 mb-4">
            De la tige <em>à la pièce finie</em>
          </h2>
          <p className="lead mb-10">
            Faites défiler les étapes : cinq gestes qui reviennent dans chacune de nos pièces.
          </p>
        </div>
        <ol className="gestures" data-lenis-prevent aria-label="Étapes de fabrication" tabIndex={0}>
          {gestures.map((gesture, index) => (
            <li key={gesture.title} className="gesture-card">
              <div className="frame-arch">
                <SmartImage src={images[index] ?? atelierImage} alt="" sizes="22rem" />
              </div>
              <span className="gesture-index">{String(index + 1).padStart(2, "0")}</span>
              <h3>{gesture.title}</h3>
              <p>{gesture.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section" aria-labelledby="visite-title">
        <div className="container-site split">
          <div>
            <LeafEyebrow>Nous rendre visite</LeafEyebrow>
            <h2 id="visite-title" className="display-2 text-night">
              Passez nous voir <em className="text-honey-ink">à l'atelier</em>
            </h2>
            <p className="lead mt-5">
              Voir les fibres, toucher les tressages, choisir une teinte : la visite est le meilleur
              moyen de préparer votre projet. Prévenez-nous de votre passage pour que nous soyons
              disponibles.
            </p>
            <ul className="feature-list">
              <li>
                <MapPin aria-hidden="true" /> {site.address}
              </li>
              <li>
                <Phone aria-hidden="true" />
                <span>
                  <a className="text-link" href={site.phoneHref}>
                    {site.phone}
                  </a>{" "}
                  ·{" "}
                  <a className="text-link" href={site.secondPhoneHref}>
                    {site.secondPhone}
                  </a>
                </span>
              </li>
              <li>
                <Clock aria-hidden="true" /> Visites sur rendez-vous, à convenir par téléphone ou
                WhatsApp.
              </li>
            </ul>
            <div className="flex flex-wrap gap-3">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-night"
              >
                <Navigation aria-hidden="true" /> Itinéraire
              </a>
              <a
                href={appointment}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline"
              >
                <CalendarCheck aria-hidden="true" /> Prendre rendez-vous
              </a>
            </div>
          </div>
          <div className="map-frame">
            <iframe
              src={mapsUrl}
              title={`Plan d'accès à l'atelier Rotin Amis, ${site.address}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
