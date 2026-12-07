import { createFileRoute } from "@tanstack/react-router";

import { site } from "@/config/site";
import { buildSitemapXml } from "@/lib/sitemap";

// /sitemap.xml — generated from routes, categories, products and projects.
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const origin = site.url || new URL(request.url).origin;
        return new Response(buildSitemapXml(origin), {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
