// Sitemap and robots.txt content. Only listed quizzes and public badges are indexable; the
// admin, manage links, privacy confirmations and the embed frame never are.
import type { Schemas } from "@/lib/api";

const STATIC_PATHS = ["/", "/directory", "/docs", "/privacy"];

export const xmlEscape = (s: string) =>
  s.replace(
    /[<>&'"]/g,
    (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!,
  );

export function buildSitemap(base: string, data: Schemas["SitemapResponse"] | null): string {
  const urls: { loc: string; lastmod?: string }[] = STATIC_PATHS.map((p) => ({ loc: base + p }));
  for (const q of data?.quizzes ?? []) {
    const lastmod = q.updated_at.slice(0, 10);
    urls.push(
      { loc: `${base}/directory/${q.tenant}/${q.quiz}`, lastmod },
      { loc: `${base}/q/${q.tenant}/${q.quiz}`, lastmod },
    );
  }
  for (const w of data?.walls ?? [])
    urls.push({ loc: `${base}/wall/${w.tenant}`, lastmod: w.updated_at.slice(0, 10) });
  for (const b of data?.badges ?? [])
    urls.push({ loc: `${base}/verify/${b.code}`, lastmod: b.issued_at.slice(0, 10) });
  const body = urls
    .map(
      (u) =>
        `  <url><loc>${xmlEscape(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}</url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export function buildRobots(base: string): string {
  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /app",
    "Disallow: /badge/manage",
    "Disallow: /privacy/confirm",
    "Disallow: /embed/",
    "",
    `Sitemap: ${base}/sitemap.xml`,
    "",
  ].join("\n");
}
