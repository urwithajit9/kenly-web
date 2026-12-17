// Rules for a workspace's own sponsored offers, mirrored from the database checks
// (kenly-platform supabase/migrations/20261220000100_skills.sql).
import type { Band, Level, Placement, SponsorOfferInput } from "@/lib/repo";
import { parseTopics } from "@/lib/shared/upload";

export const PLACEMENT_INFO: Record<Placement, { label: string; help: string }> = {
  result: { label: "Result screen", help: "Below the score, after the quiz." },
  verify: { label: "Verify page", help: "Below the badge record, separate from it." },
  badge_image: {
    label: "Badge image",
    help: "A small line under the card, outside the signed record.",
  },
};
export const TRACKS: Level[] = ["Beginner", "Expert", "Master"];
export const BANDS: Band[] = ["80+", "60-79", "<60"];

export interface OfferDraft {
  sponsor_id: string;
  title: string;
  body: string;
  url: string;
  cta_label: string;
  topics: string;
  tracks: Level[];
  bands: Band[];
  placements: Placement[];
  collect_leads: boolean;
}

/** Validate a draft; returns field errors, or the input to save. */
export function checkOffer(d: OfferDraft): {
  errors: Partial<Record<keyof OfferDraft, string>>;
  input?: SponsorOfferInput;
} {
  const errors: Partial<Record<keyof OfferDraft, string>> = {};
  if (!d.sponsor_id) errors.sponsor_id = "Choose a sponsor";
  const title = d.title.trim();
  if (title.length < 3 || title.length > 80) errors.title = "3 to 80 characters";
  if (d.body.trim().length > 200) errors.body = "At most 200 characters";
  if (!/^https:\/\/\S+$/.test(d.url.trim()) || d.url.length > 500)
    errors.url = "A link starting with https://";
  const cta = d.cta_label.trim();
  if (cta.length < 2 || cta.length > 30) errors.cta_label = "2 to 30 characters";
  const topics = parseTopics(d.topics);
  if (typeof topics === "string") errors.topics = topics;
  if (!d.placements.length) errors.placements = "Pick at least one place";
  if (Object.keys(errors).length || typeof topics === "string") return { errors };
  return {
    errors,
    input: {
      sponsor_id: d.sponsor_id,
      title,
      body: d.body.trim() || null,
      url: d.url.trim(),
      cta_label: cta,
      topics,
      tracks: d.tracks,
      bands: d.bands,
      placements: d.placements,
      collect_leads: d.collect_leads,
      starts_at: null,
      ends_at: null,
    },
  };
}

/** CSV of opt-ins for download; quotes every field. */
export function leadsCsv(
  rows: { email: string; created_at: string; consent_text: string; offer: string }[],
) {
  const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
  return [
    "email,created_at,offer,consent_text",
    ...rows.map((r) => [r.email, r.created_at, r.offer, r.consent_text].map(q).join(",")),
  ].join("\n");
}

export const ctr = (impressions: number, clicks: number) =>
  impressions ? `${((clicks / impressions) * 100).toFixed(1)}%` : "–";
