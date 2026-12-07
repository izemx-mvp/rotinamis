import { useEffect, useState } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { Box, Clock, Hammer, Images, MessageCircle, Phone, Plus, Ruler, Truck } from "lucide-react";

import { LeafEyebrow, WhatsAppIcon } from "@/components/site/brand";
import { Breadcrumb } from "@/components/site/blocks";
import { RelatedCarousel } from "@/components/site/related-carousel";
import { SmartImage } from "@/components/site/smart-image";
import { notifyAdded } from "@/components/site/toasts";
import { ProductLamp3D, useCan3D } from "@/components/three/lazy";
import { getLampPreset } from "@/components/three/lamp-presets";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { colors, getCategory, getColor, site } from "@/config/site";
import { useSelection } from "@/context/selection-context";
import { getProduct, getRelatedProducts, type Product } from "@/data/products";
import { absoluteUrl, jsonLdScript, pageHead, productJsonLd } from "@/lib/seo";
import { buildProductInquiry } from "@/lib/whatsapp";

export const Route = createFileRoute("/collections/$category/$slug")({
  staticData: { lightTop: true },
  loader: ({ params }) => {
    const product = getProduct(params.category, params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    const product = loaderData?.product;
    if (!product) return { meta: [{ title: "Pièce introuvable · Rotin Amis" }] };
    const path = `/collections/${product.categorySlug}/${product.slug}`;
    const head = pageHead({
      title: `${product.name} — ${product.subcategory.toLowerCase()} en ${product.materials.join(" et ").toLowerCase()}`,
      description: `${product.description} ${product.dimensions}. Fait main à Salé, devis sur WhatsApp.`,
      path,
      image: product.image,
      type: "product",
    });
    return { ...head, scripts: [jsonLdScript(productJsonLd(product, path))] };
  },
  component: ProductPage,
});

function Gallery({ product, color }: { product: Product; color: string }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [mode, setMode] = useState<"photos" | "3d">("photos");
  const preset = getLampPreset(product.slug);
  const can3D = useCan3D();
  const current = product.images[index] ?? product.image;
  const show3D = Boolean(preset && can3D);

  return (
    <div>
      <div
        className={`gallery-main${mode === "3d" ? " gallery-main-3d" : ""}`}
        data-zoom={zoom && mode === "photos"}
      >
        {show3D && (
          <div className="view-toggle" role="group" aria-label="Mode d'affichage">
            <button
              type="button"
              aria-pressed={mode === "photos"}
              onClick={() => setMode("photos")}
            >
              <Images size={15} aria-hidden="true" /> Photos
            </button>
            <button type="button" aria-pressed={mode === "3d"} onClick={() => setMode("3d")}>
              <Box size={15} aria-hidden="true" /> Voir en 3D
            </button>
          </div>
        )}
        {mode === "3d" && preset ? (
          <ProductLamp3D preset={preset} color={getColor(color)?.hex ?? "#C9A26A"} />
        ) : (
          <div
            className="h-full w-full"
            onPointerEnter={(event) => event.pointerType === "mouse" && setZoom(true)}
            onPointerLeave={() => setZoom(false)}
            onPointerMove={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              event.currentTarget.style.setProperty(
                "--zoom-x",
                `${((event.clientX - rect.left) / rect.width) * 100}%`,
              );
              event.currentTarget.style.setProperty(
                "--zoom-y",
                `${((event.clientY - rect.top) / rect.height) * 100}%`,
              );
            }}
          >
            <SmartImage
              src={current}
              alt={`${product.name}, vue ${index + 1} sur ${product.images.length}`}
              priority={index === 0}
              sizes="(min-width: 1000px) 55vw, 100vw"
            />
          </div>
        )}
      </div>
      {product.images.length > 1 && (
        <div className="gallery-thumbs" role="group" aria-label="Choisir une photo">
          {product.images.map((image, i) => (
            <button
              key={image}
              type="button"
              className="gallery-thumb"
              aria-pressed={mode === "photos" && i === index}
              aria-label={`Photo ${i + 1}`}
              onClick={() => {
                setMode("photos");
                setIndex(i);
              }}
            >
              <SmartImage src={image} alt="" sizes="80px" />
            </button>
          ))}
        </div>
      )}
      {show3D && (
        <p className="mt-3 text-sm text-muted-foreground">
          Le modèle 3D est une interprétation du tressage : faites-le tourner, il prend la teinte
          choisie.
        </p>
      )}
    </div>
  );
}

function ProductPage() {
  const { product } = Route.useLoaderData();
  const category = getCategory(product.categorySlug);
  const { addItem, setIsOpen } = useSelection();
  const [color, setColor] = useState(product.colors[0] ?? "Naturel");
  const path = `/collections/${product.categorySlug}/${product.slug}`;
  const [pageUrl, setPageUrl] = useState(absoluteUrl(path));
  useEffect(() => {
    setPageUrl(`${window.location.origin}${path}`);
    setColor(product.colors[0] ?? "Naturel");
  }, [path, product.colors]);

  const related = getRelatedProducts(product, 8);
  const productColors = colors.filter((item) => product.colors.includes(item.name));

  return (
    <>
      <section className="container-site product-layout pb-16">
        <div>
          <Breadcrumb
            items={[
              { label: "Collections", to: "/collections" },
              {
                label: category?.title ?? product.category,
                to: "/collections/$category",
                params: { category: product.categorySlug },
              },
              { label: product.name },
            ]}
          />
          <Gallery key={product.id} product={product} color={color} />
        </div>

        <div className="product-info">
          <LeafEyebrow>
            {product.category} · {product.subcategory}
          </LeafEyebrow>
          <h1>{product.name}</h1>
          <p className="lead mt-4">{product.description}</p>

          <div className="mt-7">
            <p className="field-label mb-2" id="teinte-label">
              Teinte : <span className="font-normal text-muted-foreground">{color}</span>
            </p>
            <div className="swatch-list" role="radiogroup" aria-labelledby="teinte-label">
              {productColors.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  role="radio"
                  aria-checked={color === item.name}
                  className={`swatch ${item.className}`}
                  title={item.name}
                  onClick={() => setColor(item.name)}
                >
                  <span className="sr-only">{item.name}</span>
                </button>
              ))}
            </div>
          </div>

          <dl className="spec-list mt-7">
            <dt>Matières</dt>
            <dd>{product.materials.join(", ")}</dd>
            <dt>Dimensions</dt>
            <dd>{product.dimensions}</dd>
            <dt>Finition</dt>
            <dd>{product.finish}</dd>
            <dt>Usage</dt>
            <dd>{product.usage}</dd>
            <dt>Délai</dt>
            <dd>{product.leadTime}</dd>
            <dt>Sur mesure</dt>
            <dd>
              {product.customizable
                ? "Oui, dimensions et teintes adaptables"
                : "Modèle proposé tel quel"}
            </dd>
          </dl>

          <div className="mt-7 grid gap-3">
            <a
              className="btn btn-night btn-block"
              href={buildProductInquiry(product.name, color, pageUrl)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon /> Demander un devis sur WhatsApp
            </a>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  addItem(product, color);
                  notifyAdded(product.name, () => setIsOpen(true), color);
                }}
              >
                <Plus aria-hidden="true" /> Ajouter à ma sélection
              </button>
              <a className="btn btn-outline" href={site.phoneHref}>
                <Phone aria-hidden="true" /> Appeler l'atelier
              </a>
            </div>
          </div>

          <div className="reassurance mt-7">
            <div className="reassurance-item">
              <Hammer aria-hidden="true" /> Fait main à Sidi Bouknadel
            </div>
            <div className="reassurance-item">
              <Ruler aria-hidden="true" />{" "}
              {product.customizable ? "Adaptable sur mesure" : "Modèle d'atelier"}
            </div>
            <div className="reassurance-item">
              <MessageCircle aria-hidden="true" /> Devis gratuit sur WhatsApp
            </div>
            <div className="reassurance-item">
              <Truck aria-hidden="true" /> Retrait ou livraison à convenir
            </div>
          </div>

          <Accordion
            type="single"
            collapsible
            className="rotin-accordion mt-6"
            defaultValue="details"
          >
            <AccordionItem value="details">
              <AccordionTrigger>Détails & matières</AccordionTrigger>
              <AccordionContent>
                Cette pièce est réalisée à la main en {product.materials.join(" et ").toLowerCase()}
                , dans notre atelier. Les fibres naturelles présentent de légères variations de
                teinte et de texture : elles font le caractère de chaque pièce. Teintes disponibles
                : {product.colors.join(", ")}.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="sur-mesure">
              <AccordionTrigger>Dimensions & sur-mesure</AccordionTrigger>
              <AccordionContent>
                Dimensions de référence : {product.dimensions}.{" "}
                {product.customizable
                  ? "Nous pouvons adapter la taille, la teinte ou la densité du tressage, à l'unité comme en série pour un projet professionnel. Indiquez vos contraintes dans votre demande."
                  : "Ce modèle est proposé dans ses dimensions d'atelier ; écrivez-nous si vous cherchez une variante."}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="entretien">
              <AccordionTrigger>Entretien</AccordionTrigger>
              <AccordionContent>
                Dépoussiérez avec un pinceau souple ou un aspirateur à faible puissance. Essuyez si
                besoin avec un chiffon à peine humide, puis laissez sécher à l'air. Évitez
                l'exposition prolongée au soleil direct et à la pluie
                {product.usage === "Intérieur" ? " : cette pièce est pensée pour l'intérieur" : ""}.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="livraison">
              <AccordionTrigger>Délais, retrait & livraison</AccordionTrigger>
              <AccordionContent>
                <span className="inline-flex items-center gap-2">
                  <Clock size={15} aria-hidden="true" /> {product.leadTime}.
                </span>{" "}
                Les pièces sont à retirer à l'atelier ({site.address}) ou livrées selon une solution
                que nous organisons ensemble au moment du devis.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section section-linen" aria-labelledby="related-title">
          <div className="container-site">
            <LeafEyebrow>À composer avec</LeafEyebrow>
            <h2 id="related-title" className="display-2 mb-2 text-night">
              Pièces <em className="text-honey-ink">associées</em>
            </h2>
            <RelatedCarousel items={related} label="Pièces associées" />
          </div>
        </section>
      )}
    </>
  );
}
