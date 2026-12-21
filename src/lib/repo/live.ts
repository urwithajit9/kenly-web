import { api, bearer, unwrap } from "@/lib/api";
import { normaliseText } from "@/lib/shared/upload";
import { DEFAULT_QUIZ_CONFIG } from "@/lib/shared/limits";
import { nextQuizSlug, pickQuiz, selectedQuizId } from "@/lib/quiz-selection";
import { supabase } from "@/lib/supabase";
import { accessToken, check } from "./live-util";
import { liveHosting } from "./live-hosting";
import { liveSettings } from "./live-settings";
import { liveSponsors } from "./live-sponsors";
import type {
  CtaRule,
  PoolCount,
  Product,
  Question,
  Quiz,
  QuizSummary,
  Repo,
  Workspace,
} from "./types";

const PRODUCT_COLS =
  "id, name, target_url, domain, domain_token, domain_verified_at, brand_color, logo_url, allowed_origins";
const QUIZ_COLS =
  "id, product_id, title, description, slug, status, directory_status, config, modules, sponsor_sources";
const QUESTION_COLS =
  "id, external_id, level, question_text, options, correct_index, explanation, product_hook, topics, status";

async function listLiveQuizzes(tenantId: string): Promise<QuizSummary[]> {
  return (check(
    await supabase()
      .from("quizzes")
      .select("id, title, slug, status")
      .eq("tenant_id", tenantId)
      .neq("status", "archived")
      .order("created_at"),
  ) ?? []) as QuizSummary[];
}

export const liveRepo: Repo = {
  demo: false,

  async listWorkspaces() {
    const db = supabase();
    const { data: user } = await db.auth.getUser();
    const rows = check(
      await db
        .from("tenant_members")
        .select("role, tenants(id, name, slug)")
        .eq("user_id", user.user?.id ?? ""),
    );
    return (rows as unknown as { role: Workspace["role"]; tenants: Omit<Workspace, "role"> }[]).map(
      (r) => ({ ...r.tenants, role: r.role }),
    );
  },
  async createWorkspace(name, slug, website) {
    return check(
      await supabase().rpc("create_tenant", { p_name: name, p_slug: slug, p_website: website }),
    ) as string;
  },

  async getProduct(tenantId) {
    const rows = check(
      await supabase()
        .from("products")
        .select(PRODUCT_COLS)
        .eq("tenant_id", tenantId)
        .order("created_at")
        .limit(1),
    );
    return (rows?.[0] as Product | undefined) ?? null;
  },
  async saveProduct(tenantId, input, id) {
    const db = supabase().from("products");
    const r = id
      ? await db.update(input).eq("id", id).select(PRODUCT_COLS).single()
      : await db
          .insert({ ...input, tenant_id: tenantId })
          .select(PRODUCT_COLS)
          .single();
    return check(r) as Product;
  },
  async startGeneration(quizId, body) {
    return unwrap(
      api.POST("/v1/admin/quizzes/{id}/generate", {
        params: { path: { id: quizId } },
        body: { subject: "", products: [], fresh: false, ...body },
        ...bearer(await accessToken()),
      }),
    );
  },
  async listGenerations(quizId) {
    const r = await unwrap(
      api.GET("/v1/admin/quizzes/{id}/generate", {
        params: { path: { id: quizId } },
        ...bearer(await accessToken()),
      }),
    );
    return r.jobs;
  },
  async getGeneration(jobId) {
    return unwrap(
      api.GET("/v1/admin/generate/{id}", {
        params: { path: { id: jobId } },
        ...bearer(await accessToken()),
      }),
    );
  },
  async verifyDomain(productId, recheck = false) {
    return unwrap(
      api.POST("/v1/admin/products/{id}/verify-domain", {
        params: { path: { id: productId }, query: recheck ? { recheck: "1" } : {} },
        ...bearer(await accessToken()),
      }),
    );
  },
  async checkUrl(tenantId, url) {
    return unwrap(
      api.POST("/v1/admin/check-url", {
        body: { tenant_id: tenantId, url },
        ...bearer(await accessToken()),
      }),
    );
  },
  async archiveQuiz(quizId) {
    check(await supabase().rpc("archive_quiz", { p_quiz: quizId }));
  },
  async restoreQuiz(quizId) {
    check(await supabase().rpc("restore_quiz", { p_quiz: quizId }));
  },
  async listArchivedQuizzes(tenantId) {
    return (check(
      await supabase()
        .from("quizzes")
        .select("id, title, slug, status")
        .eq("tenant_id", tenantId)
        .eq("status", "archived")
        .order("created_at"),
    ) ?? []) as QuizSummary[];
  },

  async getQuiz(tenantId) {
    const rows = check(
      await supabase()
        .from("quizzes")
        .select(QUIZ_COLS)
        .eq("tenant_id", tenantId)
        .neq("status", "archived")
        .order("created_at"),
    ) as Quiz[] | null;
    return pickQuiz(rows ?? [], selectedQuizId(tenantId));
  },
  async listQuizzes(tenantId) {
    return listLiveQuizzes(tenantId);
  },
  async quizAllowance(tenantId) {
    const used = (await listLiveQuizzes(tenantId)).length;
    // Before the limit migration the column doesn't exist: show no limit rather than fail.
    const { data } = await supabase()
      .from("tenants")
      .select("max_quizzes")
      .eq("id", tenantId)
      .limit(1);
    const max = (data?.[0] as { max_quizzes?: number | null } | undefined)?.max_quizzes ?? null;
    return { used, max };
  },
  async createQuiz(tenantId) {
    const [p] = (check(
      await supabase()
        .from("products")
        .select("id")
        .eq("tenant_id", tenantId)
        .order("created_at")
        .limit(1),
    ) ?? []) as { id: string }[];
    if (!p) throw new Error("Save your product in Setup first.");
    const all = (check(await supabase().from("quizzes").select("slug").eq("tenant_id", tenantId)) ??
      []) as { slug: string }[];
    const r = await supabase()
      .from("quizzes")
      .insert({
        tenant_id: tenantId,
        product_id: p.id,
        title: "New quiz",
        slug: nextQuizSlug(all.map((q) => q.slug)),
        config: { ...DEFAULT_QUIZ_CONFIG },
      })
      .select(QUIZ_COLS)
      .single();
    return check(r) as Quiz;
  },
  async saveQuiz(tenantId, productId, input, id) {
    const db = supabase().from("quizzes");
    const r = id
      ? await db
          .update({ ...input, product_id: productId })
          .eq("id", id)
          .select(QUIZ_COLS)
          .single()
      : await db
          .insert({ ...input, tenant_id: tenantId, product_id: productId })
          .select(QUIZ_COLS)
          .single();
    return check(r) as Quiz;
  },
  async publishQuiz(quizId) {
    check(await supabase().rpc("publish_quiz", { p_quiz: quizId }));
  },
  async requestListing(quizId) {
    check(await supabase().rpc("request_listing", { p_quiz: quizId }));
  },
  async poolCounts(quizId) {
    return check(await supabase().rpc("quiz_pool_counts", { p_quiz: quizId })) as PoolCount[];
  },

  async listCtaRules(quizId) {
    return check(
      await supabase()
        .from("cta_rules")
        .select("id, min_score, headline, body, cta_type, cta_label, cta_value")
        .eq("quiz_id", quizId)
        .order("min_score"),
    ) as CtaRule[];
  },
  async saveCtaRule(tenantId, quizId, rule) {
    const { id, ...rest } = rule;
    const db = supabase().from("cta_rules");
    check(
      id
        ? await db.update(rest).eq("id", id)
        : await db.insert({ ...rest, tenant_id: tenantId, quiz_id: quizId }),
    );
  },
  async deleteCtaRule(id) {
    check(await supabase().from("cta_rules").delete().eq("id", id));
  },

  async listQuestions(quizId) {
    return check(
      await supabase()
        .from("questions")
        .select(QUESTION_COLS)
        .eq("quiz_id", quizId)
        .order("level")
        .order("created_at"),
    ) as Question[];
  },
  async upsertQuestions(tenantId, quizId, questions) {
    const existing = await this.listQuestions(quizId);
    const byExternal = new Map(
      existing.filter((q) => q.external_id).map((q) => [q.external_id!, q]),
    );
    const activeText = new Map(
      existing.filter((q) => q.status === "active").map((q) => [normaliseText(q.question_text), q]),
    );
    const errors: string[] = [];
    const inserts: Record<string, unknown>[] = [];
    let updated = 0;
    for (const q of questions) {
      const match = q.external_id ? byExternal.get(q.external_id) : undefined;
      const dupe = activeText.get(normaliseText(q.question_text));
      if (dupe && dupe.id !== match?.id) {
        errors.push(`Already in the pool: "${q.question_text.slice(0, 60)}"`);
        continue;
      }
      if (match) {
        check(
          await supabase()
            .from("questions")
            .update({ ...q, status: "active" })
            .eq("id", match.id),
        );
        updated++;
      } else inserts.push({ ...q, tenant_id: tenantId, quiz_id: quizId });
    }
    if (inserts.length) check(await supabase().from("questions").insert(inserts));
    return { inserted: inserts.length, updated, errors };
  },
  async updateQuestion(id, patch) {
    check(await supabase().from("questions").update(patch).eq("id", id));
  },
  async retireQuestion(id) {
    check(await supabase().from("questions").update({ status: "retired" }).eq("id", id));
  },

  ...liveSettings,
  ...liveSponsors,
  ...liveHosting,
};
