import { api, bearer, unwrap } from "@/lib/api";
import { LIMITS } from "@/lib/shared/limits";
import { supabase } from "@/lib/supabase";
import { accessToken, check } from "./live-util";
import type { ProductName, Analytics, ApiKey, Consent, Lead, Member, Repo, Webhook } from "./types";

/** Leads, analytics and workspace settings for LiveRepo. */
export const liveSettings: Pick<
  Repo,
  | "listLeads"
  | "deleteLead"
  | "analytics"
  | "listMembers"
  | "addMember"
  | "listApiKeys"
  | "createApiKey"
  | "revokeApiKey"
  | "listWebhooks"
  | "createWebhook"
  | "deleteWebhook"
  | "testWebhook"
  | "getConsent"
  | "saveConsent"
  | "usage"
  | "getProducts"
  | "saveProducts"
> = {
  async listLeads(tenantId) {
    const rows = check(
      await supabase()
        .from("leads")
        .select("id, email, name, consent_text_version, consent_at, created_at, source")
        .eq("tenant_id", tenantId)
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(2000),
    );
    return (
      rows as (Omit<Lead, "track" | "score_pct"> & {
        source: { track?: string; score_pct?: number } | null;
      })[]
    ).map(({ source, ...l }) => ({
      ...l,
      track: source?.track ?? null,
      score_pct: source?.score_pct ?? null,
    }));
  },
  async deleteLead(id) {
    check(
      await supabase().from("leads").update({ deleted_at: new Date().toISOString() }).eq("id", id),
    );
  },
  async analytics(tenantId, days) {
    const since = new Date(Date.now() - days * 86_400_000).toISOString();
    const db = supabase();
    const [stats, qstats, sessions] = await Promise.all([
      db
        .from("daily_stats")
        .select("day, views, starts, completes, passes, cta_clicks, leads")
        .eq("tenant_id", tenantId)
        .gte("day", since.slice(0, 10))
        .order("day"),
      db
        .from("question_stats")
        .select("question_id, served, correct, median_ms, questions(question_text)")
        .eq("tenant_id", tenantId)
        .order("served", { ascending: false })
        .limit(200),
      db
        .from("sessions")
        .select("origin_host")
        .eq("tenant_id", tenantId)
        .gte("started_at", since)
        .limit(10_000),
    ]);
    const attribution = new Map<string, number>();
    for (const s of check(sessions) as { origin_host: string | null }[]) {
      const k = s.origin_host ?? "kenly.dev (hosted)";
      attribution.set(k, (attribution.get(k) ?? 0) + 1);
    }
    return {
      days: check(stats) as Analytics["days"],
      questions: (
        check(qstats) as unknown as {
          question_id: string;
          served: number;
          correct: number;
          median_ms: number | null;
          questions: { question_text: string } | null;
        }[]
      ).map((q) => ({
        question_id: q.question_id,
        served: q.served,
        correct: q.correct,
        median_ms: q.median_ms,
        question_text: q.questions?.question_text ?? "(removed)",
      })),
      attribution: [...attribution]
        .map(([origin_host, n]) => ({ origin_host, sessions: n }))
        .sort((a, b) => b.sessions - a.sessions),
    };
  },

  async listMembers(tenantId) {
    return check(
      await supabase().rpc("tenant_members_with_email", { p_tenant: tenantId }),
    ) as Member[];
  },
  async addMember(tenantId, email, role) {
    check(
      await supabase().rpc("add_member_by_email", {
        p_tenant: tenantId,
        p_email: email,
        p_role: role,
      }),
    );
  },
  async listApiKeys(tenantId) {
    return check(
      await supabase()
        .from("api_keys")
        .select("id, name, key_prefix, last_used_at, revoked_at, created_at")
        .eq("tenant_id", tenantId)
        .order("created_at", { ascending: false }),
    ) as ApiKey[];
  },
  async createApiKey(tenantId, name) {
    const r = await unwrap(
      api.POST("/v1/admin/api-keys", {
        body: { tenant_id: tenantId, name },
        ...bearer(await accessToken()),
      }),
    );
    return r.key;
  },
  async revokeApiKey(id) {
    check(
      await supabase()
        .from("api_keys")
        .update({ revoked_at: new Date().toISOString() })
        .eq("id", id),
    );
  },
  async listWebhooks(tenantId) {
    return check(
      await supabase()
        .from("webhook_endpoints")
        .select("id, url, secret, event_names, active")
        .eq("tenant_id", tenantId)
        .order("created_at"),
    ) as Webhook[];
  },
  async createWebhook(tenantId, url) {
    check(await supabase().from("webhook_endpoints").insert({ tenant_id: tenantId, url }));
  },
  async deleteWebhook(id) {
    check(await supabase().from("webhook_endpoints").delete().eq("id", id));
  },
  async testWebhook(id) {
    const r = await unwrap(
      api.POST("/v1/admin/webhooks/{id}/test", {
        params: { path: { id } },
        ...bearer(await accessToken()),
      }),
    );
    return r.status;
  },
  async getConsent(tenantId) {
    return check(
      await supabase()
        .from("tenants")
        .select("consent_text, consent_text_version")
        .eq("id", tenantId)
        .single(),
    ) as Consent;
  },
  async saveConsent(tenantId, text) {
    // Every change gets a new version so each lead records exactly what it agreed to.
    const version = new Date().toISOString().slice(0, 19).replace("T", " ");
    return check(
      await supabase()
        .from("tenants")
        .update({ consent_text: text, consent_text_version: version })
        .eq("id", tenantId)
        .select("consent_text, consent_text_version")
        .single(),
    ) as Consent;
  },
  async usage(tenantId) {
    const db = supabase();
    const used = check(await db.rpc("tenant_month_sessions", { p_tenant: tenantId })) as number;
    const t = check(
      await db.from("tenants").select("session_ceiling").eq("id", tenantId).single(),
    ) as { session_ceiling: number | null };
    return { used, ceiling: t.session_ceiling ?? LIMITS.defaultMonthlySessionCeiling };
  },
  async getProducts(tenantId) {
    const t = check(
      await supabase().from("tenants").select("products").eq("id", tenantId).single(),
    ) as { products: ProductName[] };
    return t.products;
  },
  async saveProducts(tenantId, products) {
    check(await supabase().from("tenants").update({ products }).eq("id", tenantId));
  },
};
