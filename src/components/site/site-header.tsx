import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Link, useMatches, useRouterState } from "@tanstack/react-router";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, ChevronDown, Menu, ShoppingBag, X } from "lucide-react";

import { Logo, WhatsAppIcon, InstagramIcon } from "@/components/site/brand";
import { SmartImage } from "@/components/site/smart-image";
import { getCategoryImage } from "@/components/site/cards";
import { categories, navigation, site } from "@/config/site";
import { useSelection } from "@/context/selection-context";
import { buildWhatsAppLink } from "@/lib/whatsapp";

declare module "@tanstack/react-router" {
  interface StaticDataRouteOption {
    /** The page starts on a light background: the header is solid from the top. */
    lightTop?: boolean;
  }
}

export const quoteLink = buildWhatsAppLink("Bonjour Rotin Amis, je souhaite demander un devis.");

function useScrolledPast(threshold: number) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
  return past;
}

function SelectionButton() {
  const { count, setIsOpen } = useSelection();
  return (
    <button
      type="button"
      className="header-icon-btn"
      onClick={() => setIsOpen(true)}
      aria-label={
        count ? `Ma sélection, ${count} pièce${count > 1 ? "s" : ""}` : "Ma sélection, vide"
      }
      title="Ma sélection"
    >
      <ShoppingBag size={19} aria-hidden="true" />
      {count > 0 && (
        <span key={count} className="selection-badge" data-bump="true" aria-hidden="true">
          {count}
        </span>
      )}
    </button>
  );
}

function MegaMenu({ onNavigate, id }: { onNavigate: () => void; id: string }) {
  return (
    <div className="mega-menu" id={id}>
      <div className="container-site mega-menu-grid">
        <div className="mega-menu-intro">
          <p className="leaf-eyebrow leaf-eyebrow-inverse">Collections</p>
          <h2>
            Fait main, <em>pièce par pièce</em>
          </h2>
          <p>Miroirs, luminaires, mobilier et vannerie, tressés à l'atelier de Sidi Bouknadel.</p>
          <Link to="/collections" className="text-link text-link-inverse" onClick={onNavigate}>
            Toute la collection <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        {categories.map((category) => (
          <Link
            key={category.slug}
            to="/collections/$category"
            params={{ category: category.slug }}
            className="mega-menu-item"
            onClick={onNavigate}
          >
            <span className="frame-arch">
              <SmartImage src={getCategoryImage(category.slug)} alt="" sizes="200px" />
            </span>
            <span className="mega-menu-item-eyebrow">{category.eyebrow}</span>
            <span className="mega-menu-item-title">{category.title}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function SiteHeader({
  menuOpen,
  onMenuOpenChange,
}: {
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
}) {
  const scrolled = useScrolledPast(80);
  const lightTop = useMatches({
    select: (matches) => matches.some((match) => match.staticData?.lightTop),
  });
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [megaOpen, setMegaOpen] = useState(false);
  const megaId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);

  const closeMega = useCallback(() => setMegaOpen(false), []);

  // Close menus on navigation.
  useEffect(() => {
    setMegaOpen(false);
    onMenuOpenChange(false);
  }, [pathname, onMenuOpenChange]);

  // Escape / outside click for the mega menu.
  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMegaOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setMegaOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [megaOpen]);

  const openWithHover = () => {
    window.clearTimeout(closeTimer.current);
    if (window.matchMedia("(hover: hover)").matches) setMegaOpen(true);
  };
  const closeWithHover = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMegaOpen(false), 180);
  };

  const solid = scrolled || lightTop || megaOpen;

  return (
    <header className="site-header" data-solid={solid}>
      <div className="container-site site-header-inner">
        <Link to="/" aria-label="Rotin Amis, retour à l'accueil" className="shrink-0">
          <Logo inverse />
        </Link>

        <nav aria-label="Navigation principale" className="site-nav">
          {navigation.map((item) =>
            item.to === "/collections" ? (
              <div
                key={item.to}
                ref={wrapperRef}
                onMouseEnter={openWithHover}
                onMouseLeave={closeWithHover}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget as Node | null))
                    setMegaOpen(false);
                }}
              >
                <button
                  ref={triggerRef}
                  type="button"
                  className="nav-link"
                  aria-expanded={megaOpen}
                  aria-controls={megaId}
                  data-status={pathname.startsWith("/collections") ? "active" : undefined}
                  onClick={() => setMegaOpen((open) => !open)}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowDown") {
                      event.preventDefault();
                      setMegaOpen(true);
                      window.requestAnimationFrame(() =>
                        document.getElementById(megaId)?.querySelector<HTMLElement>("a")?.focus(),
                      );
                    }
                  }}
                >
                  {item.label}
                  <ChevronDown size={15} aria-hidden="true" />
                </button>
                {megaOpen && <MegaMenu id={megaId} onNavigate={closeMega} />}
              </div>
            ) : (
              <Link
                key={item.to}
                to={item.to}
                className="nav-link"
                activeOptions={{ exact: item.to === "/" }}
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="header-actions">
          <SelectionButton />
          <a
            className="btn btn-gold btn-sm header-cta"
            href={quoteLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon />
            Demander un devis
          </a>
          <Dialog.Root open={menuOpen} onOpenChange={onMenuOpenChange}>
            <Dialog.Trigger className="header-icon-btn menu-toggle" aria-label="Ouvrir le menu">
              <Menu size={20} aria-hidden="true" />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Content className="mobile-menu" aria-describedby={undefined}>
                <div className="mobile-menu-top">
                  <Dialog.Title className="sr-only">Menu</Dialog.Title>
                  <Link to="/" onClick={() => onMenuOpenChange(false)} aria-label="Accueil">
                    <Logo inverse />
                  </Link>
                  <Dialog.Close className="header-icon-btn" aria-label="Fermer le menu">
                    <X size={20} aria-hidden="true" />
                  </Dialog.Close>
                </div>
                <nav className="mobile-menu-nav" aria-label="Navigation mobile">
                  {navigation.map((item) => (
                    <div key={item.to}>
                      <Link
                        to={item.to}
                        className="mobile-menu-link"
                        activeOptions={{ exact: item.to === "/" }}
                        onClick={() => onMenuOpenChange(false)}
                      >
                        {item.label}
                        <ArrowRight size={22} aria-hidden="true" />
                      </Link>
                      {item.to === "/collections" && (
                        <div className="mobile-menu-sub">
                          {categories.map((category) => (
                            <Link
                              key={category.slug}
                              to="/collections/$category"
                              params={{ category: category.slug }}
                              onClick={() => onMenuOpenChange(false)}
                            >
                              {category.title}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </nav>
                <div className="mobile-menu-footer">
                  <a
                    className="btn btn-gold btn-block"
                    href={quoteLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <WhatsAppIcon />
                    Demander un devis sur WhatsApp
                  </a>
                  <p>
                    {site.address}
                    <br />
                    <a href={site.phoneHref} className="text-link text-link-inverse">
                      {site.phone}
                    </a>
                  </p>
                  <a
                    href={site.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link text-link-inverse"
                  >
                    <InstagramIcon className="h-4 w-4" /> {site.instagram}
                  </a>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
