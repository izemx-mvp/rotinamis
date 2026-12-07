import { useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Plus } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";

import { SmartImage } from "@/components/site/smart-image";
import { useSelection } from "@/context/selection-context";
import { categories, getColor } from "@/config/site";
import { getProductBySlug, type Product } from "@/data/products";
import type { Project } from "@/data/projects";
import { familyImages } from "@/lib/images";
import { notifyAdded } from "@/components/site/toasts";

/** Category image = the main photo of the category's representative product. */
export function getCategoryImage(slug: string) {
  const category = categories.find((item) => item.slug === slug);
  if (!category) return familyImages.decor;
  return getProductBySlug(category.cover)?.image ?? familyImages[category.imageKey];
}

export function CategoryTile({ slug, large = false }: { slug: string; large?: boolean }) {
  const category = categories.find((item) => item.slug === slug);
  if (!category) return null;
  return (
    <Link
      to="/collections/$category"
      params={{ category: category.slug }}
      className={`category-tile${large ? " category-tile-large" : ""}`}
    >
      <SmartImage
        src={getCategoryImage(category.slug)}
        alt=""
        sizes={
          large
            ? "(min-width: 1024px) 50vw, 100vw"
            : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
        }
      />
      <span className="category-tile-scrim" />
      <span className="category-tile-copy">
        <span className="category-tile-eyebrow">{category.eyebrow}</span>
        <span className="category-tile-title">{category.title}</span>
        <span className="category-tile-link">
          Découvrir <ArrowUpRight size={16} aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { addItem, setIsOpen } = useSelection();
  const reduceMotion = useReducedMotion();
  const [added, setAdded] = useState(false);
  const handleAdd = () => {
    addItem(product);
    notifyAdded(product.name, () => setIsOpen(true));
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };
  const second = product.images[1];
  return (
    <motion.article
      className="product-card"
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.55, delay: (index % 4) * 0.07 }}
    >
      <div className="product-card-image">
        <SmartImage
          src={product.image}
          alt={`${product.name}, ${product.category.toLowerCase()} artisanal en ${product.materials.join(" et ").toLowerCase()}`}
          sizes="(min-width: 1280px) 300px, (min-width: 640px) 33vw, 50vw"
        />
        {second && (
          <SmartImage
            src={second}
            alt=""
            aria-hidden="true"
            sizes="(min-width: 1280px) 300px, 33vw"
          />
        )}
        <span className="product-card-format">{product.format}</span>
      </div>
      <div className="product-card-info">
        <div>
          <p className="product-card-category">{product.subcategory}</p>
          <Link
            to="/collections/$category/$slug"
            params={{ category: product.categorySlug, slug: product.slug }}
            className="product-card-name"
          >
            {product.name}
          </Link>
          <div
            className="product-card-swatches"
            aria-label={`Teintes : ${product.colors.join(", ")}`}
          >
            {product.colors.map((name) => (
              <span
                key={name}
                className={`swatch-dot ${getColor(name)?.className ?? ""}`}
                title={name}
              />
            ))}
          </div>
        </div>
        <button
          type="button"
          aria-label={`Ajouter ${product.name} à ma sélection`}
          title="Ajouter à ma sélection"
          onClick={handleAdd}
          className="product-add-button"
          data-added={added}
        >
          {added ? <Check size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
        </button>
      </div>
    </motion.article>
  );
}

export function ProjectCard({
  project,
  index = 0,
  tall = false,
  className = "",
}: {
  project: Project;
  index?: number;
  tall?: boolean;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.article
      className={`project-card ${className}`}
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.6, delay: (index % 3) * 0.08 }}
    >
      <Link to="/realisations/$slug" params={{ slug: project.slug }} className="project-card-link">
        <span
          className="project-card-image"
          style={className ? undefined : { aspectRatio: tall ? "4 / 5" : "3 / 2" }}
        >
          <SmartImage
            src={project.image}
            alt=""
            sizes="(min-width: 1100px) 33vw, (min-width: 680px) 50vw, 100vw"
          />
        </span>
        <span className="project-card-info">
          <span className="project-card-category">
            {project.category} <span>·</span> {project.setting}
          </span>
          <span className="project-card-title">{project.title}</span>
          <span className="project-card-arrow" aria-hidden="true">
            <ArrowRight size={18} />
          </span>
        </span>
      </Link>
    </motion.article>
  );
}

export function TextLink({
  to,
  children,
}: {
  to: "/collections" | "/realisations" | "/sur-mesure" | "/atelier" | "/contact";
  children: string;
}) {
  return (
    <Link to={to} className="text-link">
      {children}
      <ArrowRight size={16} aria-hidden="true" />
    </Link>
  );
}
