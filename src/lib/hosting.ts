// Hosting (plan 6): checks for the placement form and the links a host pastes into its site.
// The database checks the same limits; these give friendly messages before saving.
import type { HostPlacementInput } from "@/lib/repo";

export interface PlacementDraft {
  quiz_id: string;
  headline: string;
  body: string;
  cta_type: HostPlacementInput["cta_type"];
  cta_label: string;
  cta_value: string;
  next_quiz_ids: string[];
}

export const EMPTY_PLACEMENT: PlacementDraft = {
  quiz_id: "",
  headline: "",
  body: "",
  cta_type: "link",
  cta_label: "",
  cta_value: "https://",
  next_quiz_ids: [],
};

export const CTA_TYPES: { value: PlacementDraft["cta_type"]; label: string; hint: string }[] = [
  { value: "link", label: "Link", hint: "A button that opens your page, like docs or a download." },
  { value: "command", label: "Command", hint: "A command people copy, like an install line." },
  { value: "signup", label: "Sign up", hint: "A button to your sign-up page." },
];

export function checkPlacement(d: PlacementDraft): {
  input?: HostPlacementInput;
  errors: Partial<Record<keyof PlacementDraft, string>>;
} {
  const e: Partial<Record<keyof PlacementDraft, string>> = {};
  const headline = d.headline.trim();
  const body = d.body.trim();
  const label = d.cta_label.trim();
  const value = d.cta_value.trim();
  if (!d.quiz_id) e.quiz_id = "Pick a quiz.";
  if (!headline || headline.length > 80) e.headline = "1 to 80 characters.";
  if (body.length > 200) e.body = "Up to 200 characters.";
  if (!label || label.length > 40) e.cta_label = "1 to 40 characters.";
  if (!value || value.length > 500) e.cta_value = "1 to 500 characters.";
  else if (d.cta_type !== "command" && !/^https:\/\/[^\s/]+\.[^\s]+$/.test(value))
    e.cta_value = "A full https:// address.";
  if (d.next_quiz_ids.length > 3) e.next_quiz_ids = "Up to three.";
  if (d.next_quiz_ids.includes(d.quiz_id)) e.next_quiz_ids = "A quiz cannot be its own next badge.";
  if (Object.keys(e).length) return { errors: e };
  return {
    errors: e,
    input: {
      quiz_id: d.quiz_id,
      headline,
      body: body || null,
      cta_type: d.cta_type,
      cta_label: label,
      cta_value: value,
      next_quiz_ids: d.next_quiz_ids,
    },
  };
}

/** Kenly's hosted page for a host, with "Back to" the host's site. */
export function hostedLink(webUrl: string, ref: string, host: string, returnUrl?: string): string {
  const q = new URLSearchParams({ host });
  if (returnUrl) q.set("return", returnUrl);
  return `${webUrl.replace(/\/$/, "")}/q/${ref}?${q}`;
}

/** The widget on the host's own pages; works only on the workspace's allowed domains. */
export function embedSnippet(widgetUrl: string, ref: string, host: string): string {
  return `<script src="${widgetUrl}" defer></script>\n<kenly-quiz quiz="${ref}" host="${host}" mode="modal" theme="auto"></kenly-quiz>`;
}
