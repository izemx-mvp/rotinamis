import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Phone } from "lucide-react";

import { ArcDivider, LeafEyebrow, LogoMark, WhatsAppIcon } from "@/components/site/brand";
import { SmartImage } from "@/components/site/smart-image";
import { site } from "@/config/site";
import { buildWhatsAppLink } from "@/lib/whatsapp";

export type Crumb = { label: string; to?: string; params?: Record<string, string> };

export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Fil d'Ariane">
      <ol className="breadcrumb">
        <li>
          <Link to="/">Accueil</Link>
        </li>
        {items.map((item, index) => (
          <li key={item.label} className="inline-flex items-center gap-1.5">
            <ChevronRight size={14} aria-hidden="true" className="opacity-60" />
            {item.to && index < items.length - 1 ? (
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              <Link to={item.to as any} params={item.params as any}>
                {item.label}
              </Link>
            ) : (
              <span aria-current="page">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Dark hero used at the top of inner pages (single H1). */
export function PageHero({
  eyebrow,
  title,
  accent,
  lead,
  image,
  imageAlt = "",
  detailImage,
  crumbs,
  children,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  lead: string;
  image?: string | undefined;
  imageAlt?: string;
  /** Optional small circular detail image overlapping the arch. */
  detailImage?: string | undefined;
  crumbs?: Crumb[];
  children?: ReactNode;
}) {
  return (
    <section className="page-hero section-dark">
      <div className="container-site page-hero-grid">
        <div>
          {crumbs && <Breadcrumb items={crumbs} />}
          <LeafEyebrow inverse>{eyebrow}</LeafEyebrow>
          <h1>
            {title}
            {accent && (
              <>
                {" "}
                <em>{accent}</em>
              </>
            )}
          </h1>
          <ArcDivider className="mt-6" />
          <p className="lead mt-6">{lead}</p>
          {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
        </div>
        {image && (
          <div className="page-hero-media hidden md:block">
            <svg className="page-hero-orbit" viewBox="0 0 400 400" fill="none" aria-hidden="true">
              <path
                d="M200 12a188 188 0 1 1-163 94"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
              />
              <circle cx="27" cy="124" r="3" fill="currentColor" />
              <circle cx="20" cy="142" r="3" fill="currentColor" />
              <circle cx="15" cy="160" r="3" fill="currentColor" />
            </svg>
            <div className="frame-arch frame-outline page-hero-arch">
              <SmartImage
                src={image}
                alt={imageAlt}
                priority
                sizes="(min-width: 960px) 26rem, 50vw"
              />
            </div>
            {detailImage && (
              <div className="page-hero-detail frame-circle">
                <SmartImage src={detailImage} alt="" sizes="10rem" />
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/** Closing call-to-action band (dark). */
export function CtaBand({
  eyebrow = "Un projet en tête ?",
  title = "Parlons de votre",
  accent = "pièce sur mesure",
  text = "Envoyez-nous une photo, une dimension ou une simple idée : l'atelier vous répond sur WhatsApp avec des propositions de formes, de teintes et de délais.",
  message = "Bonjour Rotin Amis, j'aimerais vous parler d'un projet.",
}: {
  eyebrow?: string;
  title?: string;
  accent?: string;
  text?: string;
  message?: string;
}) {
  return (
    <section className="section section-dark cta-band">
      <LogoMark className="lotus-watermark" />
      <div className="container-site">
        <LeafEyebrow inverse>{eyebrow}</LeafEyebrow>
        <h2>
          {title} <em>{accent}</em>
        </h2>
        <p className="lead mx-auto mt-5">{text}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <a
            className="btn btn-gold"
            href={buildWhatsAppLink(message)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon /> Demander un devis
          </a>
          <a className="btn btn-ghost" href={site.phoneHref}>
            <Phone aria-hidden="true" /> Appeler l'atelier
          </a>
        </div>
      </div>
    </section>
  );
}
