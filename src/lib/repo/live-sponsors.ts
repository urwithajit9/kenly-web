// Kenly Skills in the live admin: the workspace's own sponsors and offers, under RLS.
// Marketplace sponsors and offers are created and moderated by Kenly staff, not here.
import { supabase } from "@/lib/supabase";
import { check } from "./live-util";
import type { OfferStat, Repo, SkillsDay, Sponsor, SponsorLead, SponsorOffer } from "./types";

const SPONSOR_COLS = "id, name, website_url, status";
const OFFER_COLS =
  "id, sponsor_id, title, body, url, cta_label, topics, tracks, bands, placements, collect_leads, status, starts_at, ends_at";

export const liveSponsors: Pick<
  Repo,
  | "listSponsors"
  | "saveSponsor"
  | "deleteSponsor"
  | "listOffers"
  | "saveOffer"
  | "setOfferStatus"
  | "deleteOffer"
  | "offerStats"
  | "listSponsorLeads"
  | "deleteSponsorLead"
  | "skillsStats"
> = {
  async listSponsorLeads(tenantId) {
    return check(
      await supabase()
        .from("sponsor_leads")
        .select("id, offer_id, email, consent_text, created_at")
        .eq("tenant_id", tenantId)
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(2000),
    ) as SponsorLead[];
  },
  async deleteSponsorLead(id) {
    check(
      await supabase()
        .from("sponsor_leads")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", id),
    );
  },
  async skillsStats(tenantId, days) {
    return check(
      await supabase().rpc("skills_stats", { p_tenant: tenantId, p_days: days }),
    ) as SkillsDay[];
  },
  async listSponsors(tenantId) {
    return check(
      await supabase()
        .from("sponsors")
        .select(SPONSOR_COLS)
        .eq("tenant_id", tenantId)
        .order("created_at"),
    ) as Sponsor[];
  },
  async saveSponsor(tenantId, input, id) {
    const db = supabase().from("sponsors");
    const r = id
      ? await db.update(input).eq("id", id).select(SPONSOR_COLS).single()
      : await db
          .insert({ ...input, tenant_id: tenantId })
          .select(SPONSOR_COLS)
          .single();
    return check(r) as Sponsor;
  },
  async deleteSponsor(id) {
    check(await supabase().from("sponsors").delete().eq("id", id));
  },
  async listOffers(tenantId) {
    return check(
      await supabase()
        .from("sponsor_offers")
        .select(OFFER_COLS)
        .eq("tenant_id", tenantId)
        .order("created_at", { ascending: false }),
    ) as SponsorOffer[];
  },
  async saveOffer(input, id) {
    const db = supabase().from("sponsor_offers");
    const r = id
      ? await db.update(input).eq("id", id).select(OFFER_COLS).single()
      : await db.insert(input).select(OFFER_COLS).single();
    return check(r) as SponsorOffer;
  },
  async setOfferStatus(id, status) {
    check(await supabase().from("sponsor_offers").update({ status }).eq("id", id));
  },
  async deleteOffer(id) {
    check(await supabase().from("sponsor_offers").delete().eq("id", id));
  },
  async offerStats(tenantId, days) {
    const since = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
    const rows = check(
      await supabase()
        .from("sponsor_offer_stats")
        .select("offer_id, placement, impressions, clicks")
        .eq("tenant_id", tenantId)
        .gte("day", since),
    ) as OfferStat[];
    // Sum days per offer and placement.
    const sum = new Map<string, OfferStat>();
    for (const r of rows) {
      const k = `${r.offer_id}|${r.placement}`;
      const s = sum.get(k) ?? {
        offer_id: r.offer_id,
        placement: r.placement,
        impressions: 0,
        clicks: 0,
      };
      s.impressions += r.impressions;
      s.clicks += r.clicks;
      sum.set(k, s);
    }
    return [...sum.values()];
  },
};
