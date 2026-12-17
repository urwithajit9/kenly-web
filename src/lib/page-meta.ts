import { env } from "@/lib/env";

export function pageMeta(
  title: string,
  description: string,
  noindex = false,
  image?: string,
  path?: string,
) {
  const full = `${title} — DevProof`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      ...(path ? [{ property: "og:url", content: `${env.webUrl}${path}` }] : []),
      ...(image
        ? [
            { property: "og:image", content: image },
            { property: "og:image:width", content: "1200" },
            { property: "og:image:height", content: "630" },
            { name: "twitter:image", content: image },
          ]
        : []),
      { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
      ...(noindex ? [{ name: "robots", content: "noindex, nofollow" }] : []),
    ],
    links: path ? [{ rel: "canonical", href: `${env.webUrl}${path}` }] : [],
  };
}
