import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";

import { LeafEyebrow, SectionHeading } from "@/components/site/brand";
import { CtaBand, PageHero } from "@/components/site/blocks";
import { ProductCard, ProjectCard } from "@/components/site/cards";
import { LightboxGallery } from "@/components/site/lightbox";
import { getProductBySlug } from "@/data/products";
import { getProject, projects } from "@/data/projects";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/realisations/$slug")({
  loader: ({ params }) => {
    const project = getProject(params.slug);
    if (!project) throw notFound();
    return { project };
  },
  head: ({ loaderData }) => {
    const project = loaderData?.project;
    if (!project) return { meta: [{ title: "Réalisation introuvable · Rotin Amis" }] };
    return pageHead({
      title: `${project.title} — ${project.category.toLowerCase()}`,
      description: project.summary,
      path: `/realisations/${project.slug}`,
      image: project.image,
      type: "article",
    });
  },
  component: ProjectPage,
});

function ProjectPage() {
  const { project } = Route.useLoaderData();
  const linked = project.products.flatMap((slug) => {
    const product = getProductBySlug(slug);
    return product ? [product] : [];
  });
  const index = projects.findIndex((item) => item.slug === project.slug);
  const next = projects[(index + 1) % projects.length];
  const others = projects.filter((item) => item.slug !== project.slug).slice(0, 3);

  return (
    <>
      <PageHero
        eyebrow={`${project.category} · ${project.setting}`}
        title={project.title}
        lead={project.summary}
        image={project.image}
        detailImage={project.images?.[1] ?? linked[0]?.image}
        imageAlt={project.title}
        crumbs={[{ label: "Réalisations", to: "/realisations" }, { label: project.title }]}
      />

      <section className="section">
        <div className="container-site grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div className="prose-rotin text-[1.08rem]">
            <LeafEyebrow>Le projet</LeafEyebrow>
            {project.story.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>
          <aside className="audience-card h-fit">
            <h2 className="mb-4 text-2xl text-night">Ce que nous avons réalisé</h2>
            <ul className="feature-list my-0">
              {project.pieces.map((piece) => (
                <li key={piece}>
                  <Check aria-hidden="true" />
                  {piece}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      <section className="section-tight">
        <div className="container-site">
          <SectionHeading eyebrow="En images" title="La galerie" accent="du projet" />
          <LightboxGallery
            label={project.title}
            images={[
              ...project.images.map((src, i) => ({ src, alt: `${project.title}, photo ${i + 1}` })),
              ...linked.map((product) => ({
                src: product.image,
                alt: `${product.name}, pièce utilisée dans ce projet`,
              })),
            ]}
          />
        </div>
      </section>

      {linked.length > 0 && (
        <section className="section section-linen">
          <div className="container-site">
            <SectionHeading
              eyebrow="Pièces utilisées"
              title="Retrouvez-les"
              accent="dans nos collections"
              description="Chaque modèle peut être adapté en taille et en teinte pour votre propre projet."
            />
            <div className="product-grid">
              {linked.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container-site">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
            <Link to="/realisations" className="text-link">
              <ArrowLeft size={16} aria-hidden="true" /> Toutes les réalisations
            </Link>
            {next && (
              <Link to="/realisations/$slug" params={{ slug: next.slug }} className="text-link">
                Projet suivant : {next.title} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}
          </div>
          <h2 className="display-3 mb-8 text-night">Autres réalisations</h2>
          <div className="grid gap-8 md:grid-cols-3">
            {others.map((item, i) => (
              <ProjectCard key={item.slug} project={item} index={i} />
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
