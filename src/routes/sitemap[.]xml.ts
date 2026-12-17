import { createFileRoute } from "@tanstack/react-router";
import { api, unwrap } from "@/lib/api";
import { env } from "@/lib/env";
import { buildSitemap } from "@/lib/seo";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        // If the API is unreachable, still serve the static pages rather than an error.
        const data = await unwrap(api.GET("/v1/sitemap")).catch(() => null);
        return new Response(buildSitemap(env.webUrl, data), {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
