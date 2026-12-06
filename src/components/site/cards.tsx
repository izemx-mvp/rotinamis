import { useState } from "react";
import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { useSelection } from "@/context/selection-context";
import { categories } from "@/config/site";
import type { Product } from "@/data/products";
import type { Project } from "@/data/projects";

const categoryImages: Record<string, string> = {
  mirror: "/src/assets/product-mirror.webp",
  lamp: "/src/assets/product-lamp.webp",
  chair: "/src/assets/product-chair.webp",
  decor: "/src/assets/product-decor.webp",
};

export function CategoryTile({ slug, large = false }: { slug: string; large?: boolean }) {
  const category = categories.find((item) => item.slug === slug);
  if (!category) return null;
  return (
    <Link
      to="/collections/$category"
      params={{ category: category.slug }}
      className={`category-tile${large ? " category-tile-large" : ""}`}
    >
      <img src={categoryImages[category.imageKey]} alt="" loading="lazy" />
      <span className="category-tile-scrim" />
      <span className="category-tile-copy">
        <span className="category-tile-eyebrow">{category.eyebrow}</span>
        <span className="category-tile-title">{category.title}</span>
        <span className="category-tile-link">Découvrir <ArrowUpRight size={16} /></span>
      </span>
    </Link>
  );
}

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { addItem, setIsOpen } = useSelection();
  const [added, setAdded] = useState(false);
  const handleAdd = () => {
    addItem(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1300);
  };
  return (
    <motion.article
      className="product-card"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.55, delay: (index % 4) * 0.07 }}
    >
      <Link to="/collections/$category/$slug" params={{ category: product.categorySlug, slug: product.slug }} className="product-card-image">
        <img src={product.image} alt={product.name} loading="lazy" />
        <span className="product-card-format">{product.format}</span>
      </Link>
      <div className="product-card-info">
        <div>
          <p className="product-card-category">{product.category}</p>
          <Link to="/collections/$category/$slug" params={{ category: product.categorySlug, slug: product.slug }} className="product-card-name">{product.name}</Link>
        </div>
        <Button type="button" variant="outline" size="icon" aria-label={`Ajouter ${product.name} à ma sélection`} title="Ajouter à ma sélection" onClick={handleAdd} className="product-add-button">
          {added ? <span className="added-check" aria-hidden="true">✓</span> : <Plus size={18} />}
        </Button>
      </div>
      {added && <button className="product-added-note" onClick={() => setIsOpen(true)}>Ajouté · Voir ma sélection</button>}
    </motion.article>
  );
}

export function ProjectCard({ project, index = 0 }: { project: Project; index?: number }) {
  return (
    <motion.article className="project-card" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.6, delay: (index % 3) * 0.08 }}>
      <Link to="/realisations/$slug" params={{ slug: project.slug }} className="project-card-link">
        <span className="project-card-image"><img src={project.image} alt="" loading="lazy" /></span>
        <span className="project-card-info">
          <span className="project-card-category">{project.category} <span>·</span> {project.setting}</span>
          <span className="project-card-title">{project.title}</span>
          <span className="project-card-arrow"><ArrowRight size={18} /></span>
        </span>
      </Link>
    </motion.article>
  );
}

export function TextLink({ to, children }: { to: "/collections" | "/realisations" | "/sur-mesure" | "/atelier" | "/contact"; children: string }) {
  return <Link to={to} className="text-link">{children}<ArrowRight size={16} /></Link>;
}