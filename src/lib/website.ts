/**
 * The product website typed at signup, as a URL, or null when it is not a public address.
 * Mirrors the database check in create_tenant(name, slug, website).
 */
export function normaliseWebsite(input: string): URL | null {
  let v = input.trim().toLowerCase();
  if (!v) return null;
  if (!/^https?:\/\//.test(v)) v = `https://${v}`;
  try {
    const u = new URL(v);
    return /^[a-z0-9.-]+\.[a-z]{2,}$/.test(u.hostname) ? u : null;
  } catch {
    return null;
  }
}
