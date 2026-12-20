/**
 * Security headers for every page the Worker renders.
 *
 * The CSP is deliberately narrow: it blocks framing (clickjacking), <base> hijacking, plugins and
 * cross-site form posts, without a script-src that SSR hydration and the Supabase client would trip over.
 * /embed/* pages are the iframe mode, so they may be framed by any site.
 */
export function securityHeaders(pathname: string): Record<string, string> {
  const embeddable = pathname.startsWith("/embed/");
  return {
    "strict-transport-security": "max-age=31536000; includeSubDomains",
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    "content-security-policy": [
      `frame-ancestors ${embeddable ? "*" : "'none'"}`,
      "base-uri 'self'",
      "object-src 'none'",
      "form-action 'self'",
    ].join("; "),
    ...(embeddable ? {} : { "x-frame-options": "DENY" }),
  };
}

/** A copy of the response with the headers added (responses from fetch can have immutable headers). */
export function withSecurityHeaders(response: Response, pathname: string): Response {
  const res = new Response(response.body, response);
  for (const [k, v] of Object.entries(securityHeaders(pathname))) {
    if (!res.headers.has(k)) res.headers.set(k, v);
  }
  return res;
}
