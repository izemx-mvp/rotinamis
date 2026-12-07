import { Link } from "@tanstack/react-router";
import { MapPin, Phone } from "lucide-react";

import { InstagramIcon, LogoFull, WhatsAppIcon } from "@/components/site/brand";
import { categories, directionsUrl, site } from "@/config/site";
import { buildWhatsAppLink } from "@/lib/whatsapp";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container-site">
        <div className="footer-grid">
          <div>
            <Link to="/" aria-label="Rotin Amis, retour à l'accueil" className="footer-logo">
              <LogoFull />
            </Link>
            <p className="mt-5 max-w-xs text-[0.95rem]">
              Atelier de rotin, raphia, cannage et osier à Sidi Bouknadel. Miroirs, luminaires,
              mobilier et vannerie faits main, en série ou sur mesure.
            </p>
            <a
              className="btn btn-gold btn-sm mt-6"
              href={buildWhatsAppLink("Bonjour Rotin Amis, j'aimerais vous parler d'un projet.")}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon /> Écrire sur WhatsApp
            </a>
          </div>
          <div>
            <h2 className="footer-title">Collections</h2>
            <ul className="footer-links">
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link to="/collections/$category" params={{ category: category.slug }}>
                    {category.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="footer-title">L'atelier</h2>
            <ul className="footer-links">
              <li>
                <Link to="/sur-mesure">Sur-mesure & Pros</Link>
              </li>
              <li>
                <Link to="/realisations">Réalisations</Link>
              </li>
              <li>
                <Link to="/atelier">L'Atelier</Link>
              </li>
              <li>
                <Link to="/contact">Contact</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="footer-title">Nous trouver</h2>
            <ul className="footer-links">
              <li className="flex gap-2">
                <MapPin size={17} className="mt-1 shrink-0 text-gold" aria-hidden="true" />
                <a href={directionsUrl} target="_blank" rel="noopener noreferrer">
                  {site.address}
                </a>
              </li>
              <li className="flex gap-2">
                <Phone size={17} className="mt-1 shrink-0 text-gold" aria-hidden="true" />
                <span>
                  <a href={site.phoneHref}>{site.phone}</a>
                  <br />
                  <a href={site.secondPhoneHref}>{site.secondPhone}</a>
                </span>
              </li>
              <li className="flex gap-2">
                <InstagramIcon className="mt-1 h-[17px] w-[17px] shrink-0 text-gold" />
                <a href={site.instagramUrl} target="_blank" rel="noopener noreferrer">
                  {site.instagram}
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Rotin Amis · Fait main à Salé, Maroc</p>
          <Link to="/mentions-legales">Mentions légales</Link>
        </div>
      </div>
    </footer>
  );
}
