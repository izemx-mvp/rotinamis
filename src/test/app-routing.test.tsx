import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
function leafRouteId(path: string) {
  const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
  const [pathname = "/", query = ""] = path.split("?");
  const search = Object.fromEntries(new URLSearchParams(query));
  return router.matchRoutes(pathname, search).at(-1)?.routeId;
}

describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    expect(leafRouteId("/")).not.toBe(rootRouteId);
  });

  it.each([
    ["/", "/"],
    ["/collections", "/collections/"],
    ["/collections?matiere=Rotin&teinte=Naturel", "/collections/"],
    ["/collections/luminaires", "/collections/$category/"],
    ["/collections/miroirs/miroir-anneau-raphia", "/collections/$category/$slug"],
    ["/sur-mesure", "/sur-mesure"],
    ["/realisations", "/realisations/"],
    ["/realisations?type=Restauration", "/realisations/"],
    ["/realisations/cafe-terrasse", "/realisations/$slug"],
    ["/atelier", "/atelier"],
    ["/contact", "/contact"],
    ["/mentions-legales", "/mentions-legales"],
    ["/sitemap.xml", "/sitemap.xml"],
  ])("matches %s to %s", (path, routeId) => {
    expect(leafRouteId(path)).toBe(routeId);
  });

  it("does not match an unknown page (renders the French 404)", () => {
    expect(leafRouteId("/cette-page-n-existe-pas")).toBe(rootRouteId);
  });
});
