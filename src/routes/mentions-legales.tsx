import { createFileRoute, Link } from "@tanstack/react-router";

import { PageHero } from "@/components/site/blocks";
import { site } from "@/config/site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/mentions-legales")({
  head: () =>
    pageHead({
      title: "Mentions légales",
      description:
        "Mentions légales et informations sur les données personnelles du site Rotin Amis.",
      path: "/mentions-legales",
    }),
  component: LegalPage,
});

function LegalPage() {
  return (
    <>
      <PageHero
        eyebrow="Informations"
        title="Mentions"
        accent="légales"
        lead="Qui édite ce site, comment il fonctionne et ce qu'il fait (ou ne fait pas) de vos données."
        crumbs={[{ label: "Mentions légales" }]}
      />
      <section className="section">
        <div className="container-site prose-rotin max-w-3xl text-[1.02rem]">
          <h2>Éditeur du site</h2>
          <p>
            Rotin Amis — atelier de rotin, raphia, cannage et vannerie
            <br />
            {site.address}, Maroc
            <br />
            Téléphone : <a href={site.phoneHref}>{site.phone}</a> ·{" "}
            <a href={site.secondPhoneHref}>{site.secondPhone}</a>
          </p>

          <h2>Contenus et propriété intellectuelle</h2>
          <p>
            Les textes, photographies, visuels et le logo présents sur ce site sont la propriété de
            Rotin Amis ou utilisés avec autorisation. Toute reproduction, même partielle, nécessite
            notre accord préalable.
          </p>
          <p>
            Les pièces présentées sont fabriquées à la main : les fibres naturelles présentent des
            variations de teinte et de texture, et les photographies peuvent légèrement différer de
            la pièce livrée. Aucun prix n'est affiché : chaque pièce fait l'objet d'un devis.
          </p>

          <h2>Données personnelles</h2>
          <p>Ce site ne collecte ni n'enregistre de données personnelles sur un serveur :</p>
          <ul>
            <li>
              les formulaires (sur-mesure, contact) et « Ma sélection » préparent un message qui
              s'ouvre dans WhatsApp ; rien n'est transmis tant que vous n'envoyez pas vous-même ce
              message ;
            </li>
            <li>
              « Ma sélection » est conservée uniquement dans votre navigateur (stockage local) pour
              que vous la retrouviez lors de votre prochaine visite ; vous pouvez la vider à tout
              moment ;
            </li>
            <li>aucun compte, aucun paiement et aucun outil de publicité ne sont utilisés.</li>
          </ul>
          <p>
            Les échanges sur WhatsApp sont soumis aux conditions de ce service. Pour toute question
            sur vos données, contactez-nous au <a href={site.phoneHref}>{site.phone}</a>.
          </p>

          <h2>Services tiers</h2>
          <ul>
            <li>Google Maps : le plan d'accès est une carte intégrée fournie par Google.</li>
            <li>
              Google Fonts : les polices de caractères sont chargées depuis les serveurs de Google.
            </li>
            <li>
              WhatsApp et Instagram : les liens ouvrent ces services, soumis à leurs propres
              conditions.
            </li>
          </ul>

          <h2>Cookies</h2>
          <p>Ce site n'utilise pas de cookies de mesure d'audience ni de publicité.</p>

          <p className="mt-10">
            <Link to="/contact">Nous contacter</Link>
          </p>
        </div>
      </section>
    </>
  );
}
