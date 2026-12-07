import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { MotionConfig } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Toaster } from "sonner";

import favicon48 from "../assets/brand/favicon-48.png";
import favicon180 from "../assets/brand/favicon-180.png";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { LogoMark } from "@/components/site/brand";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { WhatsAppFloat } from "@/components/site/whatsapp-float";
import { SelectionDrawer } from "@/components/site/selection-drawer";
import { SmoothScroll } from "@/components/site/smooth-scroll";
import { SelectionProvider } from "@/context/selection-context";

const FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=DM+Sans:opsz,wght@9..40,400;9..40,500&display=swap";

function NotFoundComponent() {
  return (
    <section className="not-found section-dark">
      <div>
        <LogoMark className="not-found-mark" />
        <p className="not-found-code">404</p>
        <h1>
          Cette pièce n'existe pas <em>(encore)</em>
        </h1>
        <p className="lead mx-auto mt-5">
          La page que vous cherchez a peut-être changé d'adresse. Nos collections, elles, vous
          attendent.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link to="/collections" className="btn btn-gold">
            Voir les collections
          </Link>
          <Link to="/" className="btn btn-ghost">
            Retour à l'accueil
          </Link>
        </div>
      </div>
    </section>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <section className="not-found section-dark">
      <div>
        <LogoMark className="not-found-mark" />
        <h1>
          Cette page n'a pas pu <em>se charger</em>
        </h1>
        <p className="lead mx-auto mt-5">
          Un incident est survenu de notre côté. Vous pouvez réessayer, ou revenir à l'accueil.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            className="btn btn-gold"
            onClick={() => {
              void router.invalidate();
              reset();
            }}
          >
            Réessayer
          </button>
          <a href="/" className="btn btn-ghost">
            Retour à l'accueil
          </a>
        </div>
      </div>
    </section>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Each content route, / included, sets its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#1F1B4D" },
      { title: "Rotin Amis · Atelier de rotin, raphia et cannage à Salé" },
      {
        name: "description",
        content:
          "Miroirs, luminaires, mobilier et vannerie en rotin, raphia et cannage, faits main dans notre atelier de Sidi Bouknadel, à Salé. Devis sur WhatsApp.",
      },
      { name: "author", content: "Rotin Amis" },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "fr_MA" },
      { property: "og:site_name", content: "Rotin Amis" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: FONTS_URL },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: favicon48, type: "image/png", sizes: "48x48" },
      { rel: "apple-touch-icon", href: favicon180, sizes: "180x180" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

/** Short fade between pages; the very first render is not animated (keeps LCP immediate). */
function PageTransition({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const initialPath = useRef(pathname);
  const navigated = useRef(false);
  // Becomes true on the first client-side navigation, never before (no fade on first paint).
  if (pathname !== initialPath.current) navigated.current = true;
  return (
    <div key={pathname} className={navigated.current ? "page-fade" : undefined}>
      {children}
    </div>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const [menuOpen, setMenuOpen] = useState(false);
  const onMenuOpenChange = useCallback((open: boolean) => setMenuOpen(open), []);

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <SelectionProvider>
          <a href="#contenu" className="skip-link">
            Aller au contenu
          </a>
          <SiteHeader menuOpen={menuOpen} onMenuOpenChange={onMenuOpenChange} />
          <main id="contenu">
            <PageTransition>
              {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
              <Outlet />
            </PageTransition>
          </main>
          <SiteFooter />
          <WhatsAppFloat hidden={menuOpen} />
          <SelectionDrawer />
          <Toaster position="bottom-left" toastOptions={{ className: "rotin-toast" }} />
          <SmoothScroll />
        </SelectionProvider>
      </MotionConfig>
    </QueryClientProvider>
  );
}
