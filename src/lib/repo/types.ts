import type { Schemas } from "@/lib/api";
// The admin app talks to one Repo. LiveRepo uses Supabase under RLS plus a few API calls;
// DemoRepo keeps everything in memory so the admin can be explored without a backend.
import type { UploadQuestion } from "@/lib/shared/upload";

export type Role = "owner" | "admin" | "viewer";
export type Level = "Beginner" | "Expert" | "Master";

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  role: Role;
}

export interface Product {
  id: string;
  name: string;
  target_url: string;
  domain: string;
  domain_token: string;
  domain_verified_at: string | null;
  brand_color: string;
  logo_url: string | null;
  allowed_origins: string[];
}
export type ProductInput = Pick<
  Product,
  "name" | "target_url" | "domain" | "brand_color" | "allowed_origins"
> & { logo_url?: string | null };

export interface QuizConfig {
  beginner: number;
  expert: number;
  master: number;
  pass_mark: number;
  min_seconds_per_question: number;
  cooldown_minutes: number;
  /** Seconds per question; 0 = no limit. Over-time attempts cannot earn a badge. */
  seconds_per_question: number;
}
/** Per-quiz modules (plan document 5). Effective only if the workspace has the product. */
export interface QuizModules {
  leads: boolean;
  badges: boolean;
  sponsors: boolean;
}
export type ProductName = "leads" | "skills";
/** Where a quiz's sponsored offers come from (Kenly Skills). */
export type SponsorSources = "own" | "marketplace" | "both";

export interface Quiz {
  id: string;
  product_id: string;
  title: string;
  description: string | null;
  slug: string;
  status: "draft" | "published" | "archived";
  directory_status: "unlisted" | "pending" | "listed" | "rejected";
  config: QuizConfig;
  modules: QuizModules;
  sponsor_sources: SponsorSources;
}
/** A quiz in the switcher list. */
export type QuizSummary = Pick<Quiz, "id" | "title" | "slug" | "status">;
/** How many live quizzes a workspace has and may have (null = unlimited). */
export interface QuizAllowance {
  used: number;
  max: number | null;
}
export type QuizInput = Pick<Quiz, "title" | "description" | "slug" | "config"> & {
  modules?: QuizModules;
  sponsor_sources?: SponsorSources;
};

export interface CtaRule {
  id: string;
  min_score: number;
  headline: string;
  body: string | null;
  cta_type: "link" | "command" | "signup";
  cta_label: string;
  cta_value: string;
}

export interface Question {
  id: string;
  external_id: string | null;
  level: Level;
  question_text: string;
  options: string[];
  correct_index: number;
  explanation: string | null;
  product_hook: string | null;
  /** Topic tags used to match sponsored offers. */
  topics: string[];
  status: "active" | "retired";
}
export type QuestionInput = Omit<Question, "id" | "status">;

export interface PoolCount {
  level: Level;
  active: number;
  required: number;
}

export interface Lead {
  id: string;
  email: string;
  name: string | null;
  consent_text_version: string;
  consent_at: string;
  created_at: string;
  track: string | null;
  score_pct: number | null;
}

export interface DayStat {
  day: string;
  views: number;
  starts: number;
  completes: number;
  passes: number;
  cta_clicks: number;
  leads: number;
}
export interface QuestionStat {
  question_id: string;
  question_text: string;
  served: number;
  correct: number;
  median_ms: number | null;
}
export interface Attribution {
  origin_host: string;
  sessions: number;
}
export interface Analytics {
  days: DayStat[];
  questions: QuestionStat[];
  attribution: Attribution[];
}

export interface Member {
  user_id: string;
  role: Role;
  email: string | null;
}
export interface ApiKey {
  id: string;
  name: string;
  key_prefix: string;
  last_used_at: string | null;
  revoked_at: string | null;
  created_at: string;
}
export interface Webhook {
  id: string;
  url: string;
  secret: string;
  event_names: string[];
  active: boolean;
}
export interface Consent {
  consent_text: string;
  consent_text_version: string;
}
export interface Usage {
  used: number;
  ceiling: number;
}

export type OfferStatus = "pending" | "active" | "paused" | "rejected";
export type Placement = "result" | "verify" | "badge_image";
export type Band = "80+" | "60-79" | "<60";

export interface Sponsor {
  id: string;
  name: string;
  website_url: string;
  status: OfferStatus;
}
export interface SponsorOffer {
  id: string;
  sponsor_id: string;
  title: string;
  body: string | null;
  url: string;
  cta_label: string;
  topics: string[];
  tracks: Level[];
  bands: Band[];
  placements: Placement[];
  /** Show a separate opt-in box naming the sponsor on the result screen. */
  collect_leads: boolean;
  status: OfferStatus;
  starts_at: string | null;
  ends_at: string | null;
}
export type SponsorOfferInput = Omit<SponsorOffer, "id" | "status"> & { status?: OfferStatus };
export interface OfferStat {
  offer_id: string;
  placement: Placement;
  impressions: number;
  clicks: number;
}

export interface SponsorLead {
  id: string;
  offer_id: string;
  email: string;
  consent_text: string;
  created_at: string;
}
export interface SkillsDay {
  day: string;
  codes_sent: number;
  badges: number;
  over_time: number;
  extra_time: number;
  impressions: number;
  clicks: number;
  sponsor_leads: number;
}

export interface UpsertResult {
  inserted: number;
  updated: number;
  errors: string[];
}

/** A quiz this workspace may host: its own, or published and listed in the directory. */
export interface HostableQuiz {
  quiz_id: string;
  ref: string;
  title: string;
}
export interface HostPlacement {
  id: string;
  quiz_id: string;
  headline: string;
  body: string | null;
  cta_type: "link" | "command" | "signup";
  cta_label: string;
  cta_value: string;
  next_quiz_ids: string[];
  status: "active" | "paused";
}
export type HostPlacementInput = Omit<HostPlacement, "id" | "status">;
export interface HostStat {
  quiz_id: string;
  ref: string;
  title: string;
  started: number;
  completed: number;
  passed: number;
  badges: number;
}

export type GenerateJob = Schemas["GenerateJob"];
export type DomainCheck = Schemas["DomainCheckResponse"];
export type UrlCheck = Schemas["CheckUrlResult"];
export type GenerateStep = Schemas["GenerateStep"];
export interface GenerateRequest {
  url: string;
  kind: "tool" | "domain";
  subject?: string;
  counts: [number, number, number];
  products?: string[];
  /** Read every page again instead of the generator's copy from the last 24 h. */
  fresh?: boolean;
}

export interface Repo {
  readonly demo: boolean;
  listWorkspaces(): Promise<Workspace[]>;
  /** Creates the workspace and its product (name and website) in one step. */
  createWorkspace(name: string, slug: string, website: string): Promise<string>;

  getProduct(tenantId: string): Promise<Product | null>;
  saveProduct(tenantId: string, input: ProductInput, id?: string): Promise<Product>;
  /** Plan 7: draft questions for a quiz from a docs site (kenly-qgen on Modal), then follow the job. */
  startGeneration(quizId: string, body: GenerateRequest): Promise<GenerateJob>;
  getGeneration(jobId: string): Promise<GenerateJob>;
  /** A quiz's last runs, newest first, without their Markdown. */
  listGenerations(quizId: string): Promise<GenerateJob[]>;
  /** Domain proof: checks DNS or the meta tag once; `recheck` looks again after it's verified. */
  verifyDomain(productId: string, recheck?: boolean): Promise<DomainCheck>;
  /** Setup's "is this address reachable?" check (server-side, public https only). */
  checkUrl(tenantId: string, url: string): Promise<UrlCheck>;
  archiveQuiz(quizId: string): Promise<void>;
  /** Brings an archived quiz back as a draft; refused at the workspace's quiz limit. */
  restoreQuiz(quizId: string): Promise<void>;
  listArchivedQuizzes(tenantId: string): Promise<QuizSummary[]>;

  /** The quiz chosen in the switcher, or the oldest live one. */
  getQuiz(tenantId: string): Promise<Quiz | null>;
  /** Live (draft and published) quizzes, oldest first. */
  listQuizzes(tenantId: string): Promise<QuizSummary[]>;
  quizAllowance(tenantId: string): Promise<QuizAllowance>;
  /** A new draft quiz on the workspace's product; refused past the workspace's limit. */
  createQuiz(tenantId: string): Promise<Quiz>;
  saveQuiz(tenantId: string, productId: string, input: QuizInput, id?: string): Promise<Quiz>;
  publishQuiz(quizId: string): Promise<void>;
  requestListing(quizId: string): Promise<void>;
  poolCounts(quizId: string): Promise<PoolCount[]>;

  listCtaRules(quizId: string): Promise<CtaRule[]>;
  saveCtaRule(
    tenantId: string,
    quizId: string,
    rule: Omit<CtaRule, "id"> & { id?: string },
  ): Promise<void>;
  deleteCtaRule(id: string): Promise<void>;

  listQuestions(quizId: string): Promise<Question[]>;
  upsertQuestions(
    tenantId: string,
    quizId: string,
    questions: UploadQuestion[],
  ): Promise<UpsertResult>;
  updateQuestion(id: string, patch: Partial<QuestionInput>): Promise<void>;
  retireQuestion(id: string): Promise<void>;

  listLeads(tenantId: string): Promise<Lead[]>;
  deleteLead(id: string): Promise<void>;
  analytics(tenantId: string, days: number): Promise<Analytics>;

  listMembers(tenantId: string): Promise<Member[]>;
  addMember(tenantId: string, email: string, role: "admin" | "viewer"): Promise<void>;
  listApiKeys(tenantId: string): Promise<ApiKey[]>;
  createApiKey(tenantId: string, name: string): Promise<string>;
  revokeApiKey(id: string): Promise<void>;
  listWebhooks(tenantId: string): Promise<Webhook[]>;
  createWebhook(tenantId: string, url: string): Promise<void>;
  deleteWebhook(id: string): Promise<void>;
  testWebhook(id: string): Promise<number>;
  getConsent(tenantId: string): Promise<Consent>;
  saveConsent(tenantId: string, text: string): Promise<Consent>;
  usage(tenantId: string): Promise<Usage>;
  getProducts(tenantId: string): Promise<ProductName[]>;
  saveProducts(tenantId: string, products: ProductName[]): Promise<void>;

  // Kenly Skills: the workspace's own sponsors and offers (marketplace offers are Kenly's).
  listSponsors(tenantId: string): Promise<Sponsor[]>;
  saveSponsor(
    tenantId: string,
    input: Pick<Sponsor, "name" | "website_url">,
    id?: string,
  ): Promise<Sponsor>;
  deleteSponsor(id: string): Promise<void>;
  listOffers(tenantId: string): Promise<SponsorOffer[]>;
  saveOffer(input: SponsorOfferInput, id?: string): Promise<SponsorOffer>;
  setOfferStatus(id: string, status: "active" | "paused"): Promise<void>;
  deleteOffer(id: string): Promise<void>;
  /** Impressions and clicks per offer and placement over the last `days` days. */
  offerStats(tenantId: string, days: number): Promise<OfferStat[]>;

  /** Hosting (plan 6): run other workspaces' quizzes on your site with your own card. */
  listHostable(tenantId: string): Promise<HostableQuiz[]>;
  listPlacements(tenantId: string): Promise<HostPlacement[]>;
  savePlacement(tenantId: string, input: HostPlacementInput, id?: string): Promise<HostPlacement>;
  setPlacementStatus(id: string, status: HostPlacement["status"]): Promise<void>;
  deletePlacement(id: string): Promise<void>;
  hostStats(tenantId: string, days: number): Promise<HostStat[]>;
  /** Opt-ins for the workspace's own offers (owners and admins). */
  listSponsorLeads(tenantId: string): Promise<SponsorLead[]>;
  deleteSponsorLead(id: string): Promise<void>;
  skillsStats(tenantId: string, days: number): Promise<SkillsDay[]>;
}
