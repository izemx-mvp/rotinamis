import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowRight, Instagram, Menu, Minus, Plus, Trash2, X } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useSelection } from "@/context/selection-context";
import { site, categories } from "@/config/site";
import { products } from "@/data/products";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { Logo } from "@/components/site/brand";

const navigation = [
  { label: "Accueil", to: "/" as const },
  { label: "Sur-mesure & Pros", to: "/sur-mesure" as const },
  { label: "Réalisations", to: "/realisations" as const },
  { label: "L'Atelier", to: "/atelier" as const },
  { label: "Contact", to: "/contact" as const },
];

function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { count, setIsOpen } = useSelection();

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 24);
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  return (
    <header className={`site-header${scrolled ? " site-header-scrolled" : ""}`}>
      <div className="header-inner">
        <Link to="/" className="header-brand" aria-label="Rotin Amis, accueil"><Logo /></Link>
        <nav className="desktop-nav" aria-label="Navigation principale">
          <Link to="/">Accueil</Link>
          <details className="nav-collections">
            <summary>Collections <ArrowDownRight size={13} aria-hidden="true" /></summary>
            <div className="collections-menu">
              <Link to="/collections" className="collections-menu-all">Toutes les collections <ArrowRight size={15} /></Link>
              {categories.map((category) => (
                <Link to="/collections/$category" params={{ category: category.slug }} key={category.slug}>
                  <span>{category.title}</span><ArrowRight size={14} />
                </Link>
              ))}
            </div>
          </details>
          {navigation.slice(1).map((item) => <Link to={item.to} key={item.to}>{item.label}</Link>)}
        </nav>
        <div className="header-actions">
          <Button type="button" variant="ghost" size="icon" className="selection-trigger" aria-label={`Ouvrir ma sélection, ${count} article${count > 1 ? "s" : ""}`} title="Ma sélection" onClick={() => setIsOpen(true)}>
            <span className="selection-trigger-icon" aria-hidden="true"><LogoMarkSmall /><span className="selection-count">{count}</span></span>
          </Button>
          <Button asChild className="header-quote"><Link to="/sur-mesure">Demander un devis <ArrowRight size={15} /></Link></Button>
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button type="button" variant="outline" size="icon" className="mobile-menu-trigger" aria-label="Ouvrir le menu"><Menu size={21} /></Button>
            </SheetTrigger>
            <SheetContent side="right" className="mobile-menu-sheet">
              <SheetHeader className="mobile-menu-head">
                <SheetTitle><Logo /></SheetTitle>
                <SheetDescription className="sr-only">Navigation Rotin Amis</SheetDescription>
              </SheetHeader>
              <nav className="mobile-nav" aria-label="Navigation mobile">
                <Link to="/" onClick={() => setMobileOpen(false)}>Accueil</Link>
                <Link to="/collections" onClick={() => setMobileOpen(false)}>Collections</Link>
                {categories.map((category) => <Link className="mobile-nav-sub" to="/collections/$category" params={{ category: category.slug }} key={category.slug} onClick={() => setMobileOpen(false)}>{category.title}</Link>)}
                {navigation.slice(1).map((item) => <Link to={item.to} key={item.to} onClick={() => setMobileOpen(false)}>{item.label}</Link>)}
                <Button asChild className="mobile-quote"><Link to="/sur-mesure" onClick={() => setMobileOpen(false)}>Demander un devis <ArrowRight size={16} /></Link></Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <SelectionDrawer />
    </header>
  );
}

function LogoMarkSmall() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 15a9 9 0 1 1 13 3" /><path d="M12 17c-2-2-4-4-4-7 2 1 3 2 4 4 1-2 2-3 4-4 0 3-2 5-4 7Zm0 0c-2-1-4-2-5-4 2 0 4 1 5 4Zm0 0c2-1 4-2 5-4-2 0-4 1-5 4Z" /><circle cx="19" cy="18" r=".65" fill="currentColor" /><circle cx="21" cy="16" r=".65" fill="currentColor" /></svg>;
}

function SelectionDrawer() {
  const { items, count, note, setNote, isOpen, setIsOpen, updateQuantity, removeItem } = useSelection();
  const selectionMessage = [
    "Bonjour Rotin Amis, voici ma sélection :",
    ...items.map((item) => {
      const product = products.find((entry) => entry.id === item.productId);
      return product ? `• ${product.name} — ${item.quantity} pièce${item.quantity > 1 ? "s" : ""}, teinte ${item.color}` : "";
    }).filter(Boolean),
    note.trim() ? `\nPrécisions : ${note.trim()}` : "",
  ].filter(Boolean).join("\n");

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent side="right" className="selection-sheet">
        <SheetHeader className="selection-sheet-head">
          <div className="selection-sheet-titleline"><SheetTitle>Ma sélection <span>{count.toString().padStart(2, "0")}</span></SheetTitle></div>
          <SheetDescription>Les modèles retenus pour votre demande.</SheetDescription>
        </SheetHeader>
        {items.length === 0 ? (
          <div className="selection-empty"><LogoMarkSmall /><p>Votre sélection est encore vide.</p><Link to="/collections" onClick={() => setIsOpen(false)}>Parcourir les collections <ArrowRight size={15} /></Link></div>
        ) : (
          <>
            <div className="selection-items">
              {items.map((item) => {
                const product = products.find((entry) => entry.id === item.productId);
                if (!product) return null;
                return (
                  <article className="selection-item" key={`${item.productId}-${item.color}`}>
                    <Link to="/collections/$category/$slug" params={{ category: product.categorySlug, slug: product.slug }} className="selection-item-image" onClick={() => setIsOpen(false)}><img src={product.image} alt="" /></Link>
                    <div className="selection-item-copy">
                      <Link to="/collections/$category/$slug" params={{ category: product.categorySlug, slug: product.slug }} onClick={() => setIsOpen(false)}>{product.name}</Link>
                      <span>{item.color} · {product.format}</span>
                      <div className="selection-item-controls">
                        <Button type="button" variant="outline" size="icon" aria-label={`Retirer une pièce de ${product.name}`} onClick={() => updateQuantity(item.productId, item.color, item.quantity - 1)}><Minus size={14} /></Button>
                        <span>{item.quantity}</span>
                        <Button type="button" variant="outline" size="icon" aria-label={`Ajouter une pièce de ${product.name}`} onClick={() => updateQuantity(item.productId, item.color, item.quantity + 1)}><Plus size={14} /></Button>
                        <Button type="button" variant="ghost" size="icon" className="selection-remove" aria-label={`Supprimer ${product.name}`} onClick={() => removeItem(item.productId, item.color)}><Trash2 size={15} /></Button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            <label className="selection-note-label" htmlFor="selection-note">Une précision pour l'atelier ?</label>
            <textarea id="selection-note" className="selection-note" value={note} onChange={(event) => setNote(event.target.value)} rows={3} placeholder="Dimensions, ambiance, quantité…" />
            <Button asChild className="selection-send"><a href={buildWhatsAppLink(selectionMessage)} target="_blank" rel="noreferrer" onClick={() => setIsOpen(false)}>Envoyer ma demande sur WhatsApp <ArrowRight size={16} /></a></Button>
            <p className="selection-footnote">La demande s'ouvrira dans WhatsApp. Aucun achat n'est réalisé sur ce site.</p>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand-col">
          <Link to="/" className="footer-brand"><Logo inverse /></Link>
          <p>Fibres naturelles, gestes patients et créations tressées à Sidi Bouknadel.</p>
          <a className="footer-instagram" href={site.instagramUrl} target="_blank" rel="noreferrer"><Instagram size={16} /> {site.instagram}</a>
        </div>
        <div className="footer-col"><h2>Découvrir</h2><Link to="/collections">Les collections</Link><Link to="/sur-mesure">Sur-mesure & pros</Link><Link to="/realisations">Réalisations</Link><Link to="/atelier">L'atelier</Link></div>
        <div className="footer-col"><h2>Nous joindre</h2><a href={`tel:${site.phone.replaceAll(" ", "")}`}>{site.phone}</a><a href={`tel:${site.secondPhone.replaceAll(" ", "")}`}>{site.secondPhone}</a><a href={buildWhatsAppLink("Bonjour Rotin Amis, je souhaite échanger avec l'atelier.")} target="_blank" rel="noreferrer">Écrire sur WhatsApp</a><a href={`https://www.google.com/maps/search/?api=1&query=${site.coordinates.lat},${site.coordinates.lng}`} target="_blank" rel="noreferrer">{site.address}</a></div>
        <div className="footer-cta"><p>Une idée prend forme ?</p><Link to="/contact">Parlons-en <ArrowRight size={17} /></Link></div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} Rotin Amis</span><Link to="/mentions-legales">Mentions légales</Link><span>Fait main à Sidi Bouknadel</span></div>
    </footer>
  );
}

export function SiteLayout({ children }: { children: React.ReactNode }) {
  return <><SiteHeader /><main>{children}</main><SiteFooter /><a className="floating-whatsapp" href={buildWhatsAppLink("Bonjour Rotin Amis, je souhaite en savoir plus sur vos créations.")} target="_blank" rel="noreferrer" aria-label="Contacter Rotin Amis sur WhatsApp"><span>WhatsApp</span><ArrowRight size={17} /></a></>;
}