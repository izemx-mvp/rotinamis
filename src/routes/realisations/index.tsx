import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

import { CtaBand, PageHero } from "@/components/site/blocks";
import { ProjectCard } from "@/components/site/cards";
import { projects, projectTypes } from "@/data/projects";
import { pageHead } from "@/lib/seo";

const searchSchema = z.object({
  type: z.enum(projectTypes).optional().catch(undefined),
});

export const Route = createFileRoute("/realisations/")({
  validateSearch: (raw: Record<string, unknown>) => {
    const parsed = searchSchema.parse(raw);
    return parsed.type ? { type: parsed.type } : {};
  },
  head: () =>
    pageHead({
      title: "Réalisations : restaurants, riads, boutiques et maisons",
      description:
        "Suspensions de bar, tabourets cannés pour un riad, stand de salon, salon de villa, terrasse de café : découvrez des projets réalisés avec l'atelier Rotin Amis.",
      path: "/realisations",
      image: projects[0]?.image,
    }),
  component: RealisationsPage,
});

function RealisationsPage() {
  const { type } = Route.useSearch();
  const visible = type ? projects.filter((project) => project.category === type) : projects;
  const availableTypes = projectTypes.filter((item) =>
    projects.some((project) => project.category === item),
  );
  return (
    <>
      <PageHero
        eyebrow="Réalisations"
        title="Le rotin,"
        accent="chez nos clients"
        lead="Restaurants, maisons d'hôtes, boutiques, salons professionnels et maisons : quelques lieux où nos pièces ont trouvé leur place."
        image={projects[1]?.image}
        detailImage={projects[3]?.image}
        imageAlt="Cuisine d'un riad avec tabourets cannés"
        crumbs={[{ label: "Réalisations" }]}
      />
      <section className="section-tight">
        <div className="container-site">
          <nav className="chip-row mb-10" aria-label="Filtrer par type de lieu">
            <Link
              to="/realisations"
              search={{}}
              className="category-chip"
              activeOptions={{ exact: true, includeSearch: true }}
            >
              Tous les projets
            </Link>
            {availableTypes.map((item) => (
              <Link
                key={item}
                to="/realisations"
                search={{ type: item }}
                className="category-chip"
                activeOptions={{ exact: true, includeSearch: true }}
                resetScroll={false}
              >
                {item}
              </Link>
            ))}
          </nav>
          <div className="masonry">
            {visible.map((project, index) => (
              <ProjectCard
                key={project.slug}
                project={project}
                index={index}
                tall={index % 3 === 1}
              />
            ))}
          </div>
        </div>
      </section>
      <CtaBand
        eyebrow="Votre lieu, le prochain ?"
        title="Racontez-nous"
        accent="votre projet"
        message="Bonjour Rotin Amis, j'aimerais vous parler d'un projet pour mon établissement."
      />
    </>
  );
}
