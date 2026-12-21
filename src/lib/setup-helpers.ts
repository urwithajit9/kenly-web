/** Small helpers for the Setup form: quiz address from its title, and a brand colour's contrast. */

/** "evnx in practice" → "evnx-in-practice": lowercase ASCII letters, digits and dashes, 2–63 chars. */
export function slugify(title: string): string {
  const s = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 63)
    .replace(/-+$/g, "");
  return s.length >= 2 ? s : "";
}

export const isHex = (v: string) => /^#[0-9a-fA-F]{6}$/.test(v);

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)) as [
    number,
    number,
    number,
  ];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast ratio of white text on this colour (WCAG). 4.5 or more reads well at body size. */
export function contrastWithWhite(hex: string): number {
  return isHex(hex) ? Math.round((1.05 / (luminance(hex) + 0.05)) * 100) / 100 : 0;
}

/** A one-line note about white button text on the brand colour. */
export function contrastNote(hex: string): { ok: boolean; text: string } | null {
  if (!isHex(hex)) return null;
  const r = contrastWithWhite(hex);
  return r >= 4.5
    ? { ok: true, text: `White text reads well on it (contrast ${r}:1).` }
    : {
        ok: false,
        text: `White text is hard to read on it (contrast ${r}:1). The quiz darkens it a little for buttons; a darker shade keeps it exact.`,
      };
}

/** Seconds to wait from Supabase's "you can only request this after N seconds", or null. */
export function signInWaitSeconds(message: string): number | null {
  const m = /after (\d+) seconds?/i.exec(message);
  return m ? Number(m[1]) : null;
}
