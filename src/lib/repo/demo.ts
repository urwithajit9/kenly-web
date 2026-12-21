// In-memory stand-in for the backend, used when Supabase is not configured. Nothing leaves
// the browser and everything resets on reload.
import { normaliseText } from "@/lib/shared/upload";
import { normaliseWebsite } from "@/lib/website";
import { demoLeads, demoQuestions } from "@/lib/demo-data";
import type {
  ProductName,
  ApiKey,
  OfferStat,
  SkillsDay,
  Sponsor,
  SponsorLead,
  SponsorOffer,
  CtaRule,
  GenerateJob,
  GenerateStep,
  HostPlacement,
  HostableQuiz,
  Lead,
  Product,
  Question,
  Quiz,
  Repo,
  Webhook,
} from "./types";

const TENANT = "demo-tenant";
const HOSTABLE: HostableQuiz[] = [
  { quiz_id: "kq-env", ref: "kenly/env-and-secrets", title: "Environment files and secrets" },
  { quiz_id: "kq-git", ref: "kenly/git-essentials", title: "Git essentials" },
  { quiz_id: "kq-docker", ref: "kenly/docker", title: "Docker" },
];
let placements: HostPlacement[] = [];
let demoJob: GenerateJob | null = null;

/** A believable run, one step further on each poll. */
function demoProgress(n: number): GenerateJob["progress"] {
  const steps: [string, string][] = [
    ["collect", "Read the docs"],
    ["model", "Start the model"],
    ["plan", "Plan topics"],
    ["draft", "Write questions"],
    ["verify", "Check questions"],
  ];
  return {
    elapsed_s: n * 20,
    steps: steps.map(([key, label], i) => {
      const at = Math.min(n, 4);
      const state = i < at ? "done" : i === at ? "active" : "waiting";
      return {
        key,
        label,
        state,
        ...(key === "collect" ? { done: Math.min(12, 3 + n * 4), total: 12 } : {}),
        ...(key === "verify" && state === "active" ? { done: 2, total: 8 } : {}),
      } as GenerateStep;
    }),
  };
}
let demoPolls = 0;
const uid = () => globalThis.crypto?.randomUUID?.() ?? `id-${Math.random().toString(36).slice(2)}`;
const now = () => new Date().toISOString();
const delay = <T>(v: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(v)), 30));

const state = {
  workspaces: [{ id: TENANT, name: "Acme (demo)", slug: "acme", role: "owner" as const }],
  product: {
    id: "demo-product",
    name: "Acme Env",
    target_url: "https://acme.example.com/docs",
    domain: "acme.example.com",
    domain_token: "kenly-verify=demo0123456789abcdef",
    domain_verified_at: null,
    brand_color: "#4F46E5",
    logo_url: null,
    allowed_origins: ["https://acme.example.com"],
  } as Product | null,
  quiz: {
    id: "demo-quiz",
    product_id: "demo-product",
    title: "Env Mastery",
    description: "How well do you know environment files?",
    slug: "env-mastery",
    status: "draft",
    directory_status: "unlisted",
    config: {
      beginner: 5,
      expert: 8,
      master: 10,
      pass_mark: 80,
      min_seconds_per_question: 2,
      cooldown_minutes: 10,
      seconds_per_question: 90,
    },
    modules: { leads: true, badges: true, sponsors: false },
    sponsor_sources: "own",
  } as Quiz | null,
  sponsors: [
    {
      id: "demo-sponsor",
      name: "Acme Academy",
      website_url: "https://academy.example.com",
      status: "active",
    },
  ] as Sponsor[],
  offers: [
    {
      id: "demo-offer",
      sponsor_id: "demo-sponsor",
      title: "Secrets management course",
      body: "A two-hour course on keeping credentials out of code.",
      url: "https://academy.example.com/secrets",
      cta_label: "See the course",
      topics: ["secrets"],
      tracks: [],
      bands: [],
      placements: ["result"],
      collect_leads: true,
      status: "active",
      starts_at: null,
      ends_at: null,
    },
  ] as SponsorOffer[],
  sponsorLeads: [
    {
      id: "demo-sl-1",
      offer_id: "demo-offer",
      email: "dev@example.com",
      consent_text:
        'Share my email with Acme Academy so they can contact me about "Secrets management course".',
      created_at: "2026-12-15T10:00:00Z",
    },
  ] as SponsorLead[],
  rules: [
    {
      id: uid(),
      min_score: 0,
      headline: "Start with the fundamentals",
      body: null,
      cta_type: "link",
      cta_label: "Read the docs",
      cta_value: "https://acme.example.com/docs",
    },
    {
      id: uid(),
      min_score: 60,
      headline: "See what else it can do",
      body: null,
      cta_type: "link",
      cta_label: "Explore features",
      cta_value: "https://acme.example.com/features",
    },
    {
      id: uid(),
      min_score: 80,
      headline: "Ready for a real project",
      body: null,
      cta_type: "command",
      cta_label: "Install",
      cta_value: "npm install acme-env",
    },
  ] as CtaRule[],
  questions: demoQuestions.map((q) => ({
    id: q.id,
    external_id: q.id,
    level: q.level,
    question_text: q.prompt,
    options: q.options,
    correct_index: q.correct,
    explanation: q.explanation,
    product_hook: null,
    topics: q.id === "q1" ? ["secrets"] : ["env"],
    status: "active",
  })) as Question[],
  leads: demoLeads.map((l, i) => ({
    id: `lead-${i}`,
    email: l.email,
    name: l.name,
    consent_text_version: l.consentVersion,
    consent_at: l.consentDate,
    created_at: l.consentDate,
    track: l.track,
    score_pct: l.score,
  })) as Lead[],
  keys: [] as ApiKey[],
  products: ["leads", "skills"] as ProductName[],
  hooks: [] as Webhook[],
  consent: {
    consent_text: "Share my email with {tenant} so they can contact me about {product}.",
    consent_text_version: "2026-12-17",
  },
};

function pool() {
  const c = state.quiz!.config;
  return (["Beginner", "Expert", "Master"] as const).map((level) => ({
    level,
    active: state.questions.filter((q) => q.level === level && q.status === "active").length,
    required: (level === "Beginner" ? c.beginner : level === "Expert" ? c.expert : c.master) * 3,
  }));
}

export const demoRepo: Repo = {
  demo: true,
  listWorkspaces: () => delay(state.workspaces),
  async createWorkspace(name, slug, website) {
    const id = uid();
    state.workspaces.push({ id, name, slug, role: "owner" });
    const url = normaliseWebsite(website);
    if (url && !state.product)
      state.product = {
        id: uid(),
        name,
        target_url: url.href,
        domain: url.host.replace(/^www\./, ""),
        domain_token: "kenly-verify=demo",
        domain_verified_at: null,
        brand_color: "#4F46E5",
        logo_url: null,
        allowed_origins: [url.origin],
      };
    return id;
  },
  getProduct: () => delay(state.product),
  async saveProduct(_t, input) {
    state.product = {
      ...(state.product ?? {
        id: uid(),
        domain_token: "kenly-verify=demo",
        domain_verified_at: null,
        logo_url: null,
      }),
      ...input,
    } as Product;
    return delay(state.product);
  },
  async startGeneration(_quizId, body) {
    demoJob = {
      id: "fc-demo",
      status: "running",
      url: body.url,
      kind: body.kind,
      created_at: new Date().toISOString(),
      finished_at: null,
      progress: demoProgress(0),
      markdown: null,
      report: null,
      error: null,
    };
    demoPolls = 0;
    return delay(demoJob);
  },
  async listGenerations() {
    return delay(demoJob ? [{ ...demoJob, markdown: null }] : []);
  },
  async getGeneration() {
    demoPolls++;
    if (demoJob && demoPolls < 5) demoJob = { ...demoJob, progress: demoProgress(demoPolls) };
    else if (demoJob)
      demoJob = {
        ...demoJob,
        status: "done",
        progress: null,
        finished_at: new Date().toISOString(),
        report: { drafted: 4, passed: 3 },
        markdown:
          "## [Beginner] demo-b01\nWhich file lists every variable a project needs, without real values?\n- [x] `.env.example`\n- [ ] `.env`\n- [ ] `.env.local`\n- [ ] `.gitignore`\n> Explanation: The example file is committed and documents the names; the real values stay in the ignored .env.\n> Topics: env\n",
      };
    return delay(demoJob!);
  },
  async verifyDomain() {
    return {
      verified: false,
      method: null,
      token: state.product?.domain_token ?? "",
      verified_at: null,
      found_now: null,
    };
  },
  async checkUrl(_tenantId, url) {
    const ok = /^https:\/\/[^/]+\.[^/]+/.test(url);
    return delay({
      ok,
      status: ok ? 200 : null,
      final_url: url,
      ms: 120,
      error: ok ? null : "Use a public https:// address",
    });
  },
  async archiveQuiz() {
    throw new Error("The demo workspace keeps its one quiz.");
  },
  async restoreQuiz() {
    throw new Error("The demo workspace keeps its one quiz.");
  },
  listArchivedQuizzes: async () => delay([]),
  getQuiz: () => delay(state.quiz),
  listQuizzes: async () =>
    delay(
      state.quiz
        ? [
            {
              id: state.quiz.id,
              title: state.quiz.title,
              slug: state.quiz.slug,
              status: state.quiz.status,
            },
          ]
        : [],
    ),
  quizAllowance: async () => delay({ used: state.quiz ? 1 : 0, max: 3 }),
  async createQuiz() {
    throw new Error("The demo workspace has one quiz. Sign in to add more.");
  },
  async saveQuiz(_t, productId, input) {
    state.quiz = {
      ...(state.quiz ?? { id: uid(), status: "draft", directory_status: "unlisted" }),
      ...input,
      product_id: productId,
    } as Quiz;
    return delay(state.quiz);
  },
  async publishQuiz() {
    const short = pool().filter((p) => p.active < p.required);
    if (short.length)
      throw new Error(
        `question pools too small: ${short.map((p) => `${p.level} ${p.active}/${p.required}`).join(", ")}`,
      );
    if (!state.rules.some((r) => r.min_score === 0))
      throw new Error("a call to action for score 0 is required");
    state.quiz!.status = "published";
  },
  async requestListing() {
    if (state.quiz?.status !== "published") throw new Error("publish the quiz first");
    if (!state.product?.domain_verified_at) throw new Error("verify the product domain first");
    state.quiz.directory_status = "pending";
  },
  poolCounts: async () => delay(pool()),
  listCtaRules: () => delay([...state.rules].sort((a, b) => a.min_score - b.min_score)),
  async saveCtaRule(_t, _q, rule) {
    const i = state.rules.findIndex((r) => r.id === rule.id);
    if (i >= 0) state.rules[i] = { ...state.rules[i]!, ...rule };
    else state.rules.push({ ...rule, id: uid() });
  },
  async deleteCtaRule(id) {
    state.rules = state.rules.filter((r) => r.id !== id);
  },
  listQuestions: () => delay(state.questions),
  async upsertQuestions(_t, _q, questions) {
    const errors: string[] = [];
    let inserted = 0;
    let updated = 0;
    for (const q of questions) {
      const match = q.external_id
        ? state.questions.find((x) => x.external_id === q.external_id)
        : undefined;
      const dupe = state.questions.find(
        (x) =>
          x.status === "active" &&
          normaliseText(x.question_text) === normaliseText(q.question_text),
      );
      if (dupe && dupe.id !== match?.id) {
        errors.push(`Already in the pool: "${q.question_text.slice(0, 60)}"`);
        continue;
      }
      if (match) {
        Object.assign(match, q, { status: "active" });
        updated++;
      } else {
        state.questions.push({ ...q, id: uid(), status: "active" });
        inserted++;
      }
    }
    return { inserted, updated, errors };
  },
  async updateQuestion(id, patch) {
    Object.assign(state.questions.find((q) => q.id === id) ?? {}, patch);
  },
  async retireQuestion(id) {
    const q = state.questions.find((x) => x.id === id);
    if (q) q.status = "retired";
  },
  listLeads: () => delay(state.leads),
  async deleteLead(id) {
    state.leads = state.leads.filter((l) => l.id !== id);
  },
  async analytics(_t, days) {
    const out = Array.from({ length: days }, (_, i) => {
      const d = new Date(Date.now() - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10);
      const views = 30 + ((i * 17) % 23);
      const starts = Math.round(views * 0.5);
      const completes = Math.round(starts * 0.7);
      return {
        day: d,
        views,
        starts,
        completes,
        passes: Math.round(completes * 0.6),
        cta_clicks: Math.round(completes * 0.12),
        leads: Math.round(completes * 0.18),
      };
    });
    return delay({
      days: out,
      questions: state.questions.slice(0, 6).map((q, i) => ({
        question_id: q.id,
        question_text: q.question_text,
        served: 40 + i * 7,
        correct: [38, 30, 8, 25, 20, 33][i] ?? 20,
        median_ms: 9000 + i * 3000,
      })),
      attribution: [
        { origin_host: "acme.example.com", sessions: 412 },
        { origin_host: "kenly.dev (hosted)", sessions: 133 },
        { origin_host: "blog.acme.example.com", sessions: 41 },
      ],
    });
  },
  listMembers: () =>
    delay([{ user_id: "demo-user", role: "owner" as const, email: "owner@acme.example.com" }]),
  async addMember() {
    throw new Error("Adding members needs a live workspace");
  },
  listApiKeys: () => delay(state.keys),
  async createApiKey(_t, name) {
    const key = `knk_demo${Math.random().toString(36).slice(2, 14)}`;
    state.keys.unshift({
      id: uid(),
      name,
      key_prefix: key.slice(0, 12),
      last_used_at: null,
      revoked_at: null,
      created_at: now(),
    });
    return key;
  },
  async revokeApiKey(id) {
    const k = state.keys.find((x) => x.id === id);
    if (k) k.revoked_at = now();
  },
  listWebhooks: () => delay(state.hooks),
  async createWebhook(_t, url) {
    state.hooks.push({
      id: uid(),
      url,
      secret: "whsec_demo",
      event_names: ["lead.created", "certificate.issued"],
      active: true,
    });
  },
  async deleteWebhook(id) {
    state.hooks = state.hooks.filter((h) => h.id !== id);
  },
  testWebhook: async () => 0,
  getConsent: () => delay(state.consent),
  async saveConsent(_t, text) {
    state.consent = {
      consent_text: text,
      consent_text_version: now().slice(0, 19).replace("T", " "),
    };
    return delay(state.consent);
  },
  usage: async () => ({ used: 586, ceiling: 10_000 }),
  getProducts: async () => delay(state.products),
  async saveProducts(_t, products) {
    state.products = [...products];
  },

  listSponsors: async () => delay(state.sponsors),
  async saveSponsor(_t, input, id) {
    const existing = state.sponsors.find((s) => s.id === id);
    const s: Sponsor = existing
      ? Object.assign(existing, input)
      : { id: uid(), status: "active", ...input };
    if (!existing) state.sponsors.push(s);
    return delay(s);
  },
  async deleteSponsor(id) {
    state.sponsors = state.sponsors.filter((s) => s.id !== id);
    state.offers = state.offers.filter((o) => o.sponsor_id !== id);
  },
  listOffers: async () => delay(state.offers),
  async saveOffer(input, id) {
    if (!/^https:\/\//.test(input.url)) throw new Error("offer links must start with https://");
    const existing = state.offers.find((o) => o.id === id);
    const o: SponsorOffer = existing
      ? Object.assign(existing, input)
      : { id: uid(), status: "active", ...input };
    if (!existing) state.offers.unshift(o);
    return delay(o);
  },
  async setOfferStatus(id, status) {
    const o = state.offers.find((x) => x.id === id);
    if (o) o.status = status;
  },
  async deleteOffer(id) {
    state.offers = state.offers.filter((o) => o.id !== id);
  },
  listSponsorLeads: async () => delay(state.sponsorLeads),
  async deleteSponsorLead(id) {
    state.sponsorLeads = state.sponsorLeads.filter((l) => l.id !== id);
  },
  skillsStats: async (_t, days) =>
    delay(
      Array.from({ length: days }, (_, i): SkillsDay => {
        const d = new Date(Date.now() - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10);
        const w = (i * 7) % 5;
        return {
          day: d,
          codes_sent: 3 + w,
          badges: 2 + (w % 3),
          over_time: w % 2,
          extra_time: i % 6 === 0 ? 1 : 0,
          impressions: 20 + w * 4,
          clicks: 1 + (w % 3),
          sponsor_leads: i % 4 === 0 ? 1 : 0,
        };
      }),
    ),
  offerStats: async () =>
    delay(
      state.offers.map<OfferStat>((o, i) => ({
        offer_id: o.id,
        placement: "result",
        impressions: 240 - i * 40,
        clicks: 18 - i * 3,
      })),
    ),
  listHostable: async () => delay(HOSTABLE),
  listPlacements: async () => delay(placements),
  async savePlacement(_t, input, id) {
    if (input.next_quiz_ids.includes(input.quiz_id))
      throw new Error("A quiz cannot be its own next badge");
    const prev = placements.find((p) => p.id === id);
    const row: HostPlacement = { ...input, id: id ?? uid(), status: prev?.status ?? "active" };
    placements = prev ? placements.map((p) => (p.id === id ? row : p)) : [...placements, row];
    return delay(row);
  },
  async setPlacementStatus(id, status) {
    placements = placements.map((p) => (p.id === id ? { ...p, status } : p));
  },
  async deletePlacement(id) {
    placements = placements.filter((p) => p.id !== id);
  },
  hostStats: async () =>
    delay(
      placements.map((p, i) => {
        const q = HOSTABLE.find((h) => h.quiz_id === p.quiz_id)!;
        return {
          quiz_id: q.quiz_id,
          ref: q.ref,
          title: q.title,
          started: 120 - i * 30,
          completed: 90 - i * 20,
          passed: 61 - i * 10,
          badges: 34 - i * 6,
        };
      }),
    ),
};
