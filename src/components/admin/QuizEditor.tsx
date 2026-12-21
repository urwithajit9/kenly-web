import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ExternalLink, Save } from "lucide-react";
import { CtaRules } from "./CtaRules";
import { QuizArchive } from "./QuizArchive";
import { ModuleToggles } from "./ModuleToggles";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth";
import { repo, type QuizConfig, type QuizModules, type SponsorSources } from "@/lib/repo";
import { SOURCE_INFO } from "@/lib/modules";
import { errorText, useAction, useTenantQuery } from "@/lib/use-repo";

const num = (v: string, min: number, max: number) =>
  Math.min(max, Math.max(min, Math.round(Number(v) || min)));

export function QuizEditor() {
  const { workspace } = useAuth();
  const tenantId = workspace!.id;
  const quiz = useTenantQuery("quiz", repo.getQuiz);
  const rules = useTenantQuery("cta", () => repo.listCtaRules(quiz.data!.id), !!quiz.data);
  const [draft, setDraft] = useState({ title: "", description: "", slug: "" });
  const [config, setConfig] = useState<QuizConfig | null>(null);
  const [modules, setModules] = useState<QuizModules | null>(null);
  const [sources, setSources] = useState<SponsorSources>("own");
  const products = useTenantQuery("products", repo.getProducts);
  useEffect(() => {
    if (!quiz.data) return;
    setDraft({
      title: quiz.data.title,
      description: quiz.data.description ?? "",
      slug: quiz.data.slug,
    });
    setConfig(quiz.data.config);
    setModules(quiz.data.modules);
    setSources(quiz.data.sponsor_sources ?? "own");
  }, [quiz.data]);
  const save = useAction(
    () =>
      repo.saveQuiz(
        tenantId,
        quiz.data!.product_id,
        {
          title: draft.title.trim(),
          description: draft.description.trim() || null,
          slug: draft.slug,
          config: config!,
          ...(modules ? { modules } : {}),
          sponsor_sources: sources,
        },
        quiz.data!.id,
      ),
    ["quiz", "quizzes", "pools"],
  );

  if (quiz.isLoading)
    return (
      <p role="status" className="text-muted-foreground">
        Loading…
      </p>
    );
  if (!quiz.data || !config)
    return (
      <>
        <PageHeading title="Quiz editor" />
        <p className="text-muted-foreground">
          Create your product and quiz in{" "}
          <Link to="/app" className="text-accent-text underline">
            Setup
          </Link>{" "}
          first.
        </p>
      </>
    );
  const live = quiz.data.status === "published";

  return (
    <>
      <PageHeading
        eyebrow={`${workspace!.name} / ${quiz.data.status}`}
        title="Quiz editor"
        actions={
          live ? (
            <Button asChild variant="outline">
              <Link
                to="/q/$tenant/$quiz"
                params={{ tenant: workspace!.slug, quiz: quiz.data.slug }}
              >
                <ExternalLink />
                Open live quiz
              </Link>
            </Button>
          ) : undefined
        }
      />
      <form
        className="max-w-3xl space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate(undefined);
        }}
      >
        <label className="block text-sm">
          Quiz title
          <Input
            value={draft.title}
            required
            maxLength={120}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            className="mt-2"
          />
        </label>
        <label className="block text-sm">
          Description
          <Textarea
            value={draft.description}
            maxLength={500}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            className="mt-2"
          />
        </label>
        <label className="block text-sm">
          Address
          <Input
            value={draft.slug}
            required
            pattern="[a-z0-9][a-z0-9\-]{1,62}"
            onChange={(e) => setDraft({ ...draft, slug: e.target.value.toLowerCase() })}
            className="mt-2 font-mono"
          />
          {live && (
            <span className="mt-1 block text-xs text-muted-foreground">
              Changing the address of a live quiz breaks links already shared.
            </span>
          )}
        </label>
        <fieldset className="grid gap-5 border-y border-border py-6 sm:grid-cols-3">
          <legend className="sr-only">Tracks</legend>
          {(["beginner", "expert", "master"] as const).map((k) => (
            <label key={k} className="text-sm capitalize">
              {k} questions per attempt
              <Input
                type="number"
                min={3}
                max={20}
                value={config[k]}
                onChange={(e) => setConfig({ ...config, [k]: num(e.target.value, 3, 20) })}
                className="mt-2"
              />
            </label>
          ))}
          <label className="text-sm">
            Pass mark (%)
            <Input
              type="number"
              min={50}
              max={100}
              value={config.pass_mark}
              onChange={(e) => setConfig({ ...config, pass_mark: num(e.target.value, 50, 100) })}
              className="mt-2"
            />
          </label>
          <label className="text-sm">
            Fast-answer floor (s)
            <Input
              type="number"
              min={1}
              max={30}
              value={config.min_seconds_per_question}
              onChange={(e) =>
                setConfig({ ...config, min_seconds_per_question: num(e.target.value, 1, 30) })
              }
              className="mt-2"
            />
          </label>
          <label className="text-sm">
            Time per question (s, 0 = none)
            <Input
              type="number"
              min={0}
              max={600}
              value={config.seconds_per_question ?? 90}
              aria-describedby="time-help"
              onChange={(e) =>
                setConfig({ ...config, seconds_per_question: num(e.target.value, 0, 600) })
              }
              className="mt-2"
            />
            <span id="time-help" className="mt-1 block text-xs text-muted-foreground">
              Over-time answers still count, but the attempt cannot earn a badge.
            </span>
          </label>
          <label className="text-sm">
            Retry cooldown (min)
            <Input
              type="number"
              min={0}
              max={1440}
              value={config.cooldown_minutes}
              onChange={(e) =>
                setConfig({ ...config, cooldown_minutes: num(e.target.value, 0, 1440) })
              }
              className="mt-2"
            />
          </label>
        </fieldset>
        {modules && (
          <ModuleToggles
            value={modules}
            products={products.data ?? ["leads", "skills"]}
            onChange={setModules}
          />
        )}
        {modules?.sponsors && (
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Where sponsored offers come from</legend>
            {(Object.keys(SOURCE_INFO) as SponsorSources[]).map((k) => (
              <label key={k} className="flex min-h-11 items-center gap-3 text-sm">
                <input
                  type="radio"
                  name="sponsor-sources"
                  className="size-5 accent-primary"
                  checked={sources === k}
                  onChange={() => setSources(k)}
                />
                {SOURCE_INFO[k]}
              </label>
            ))}
            <p className="text-xs text-muted-foreground">
              Add your own offers on the{" "}
              <Link to="/app/sponsors" className="text-accent-text underline">
                Sponsors
              </Link>{" "}
              page. Owners can also allow offers on the verify page and badge image per offer.
            </p>
          </fieldset>
        )}
        {save.error && (
          <p role="alert" className="text-sm text-destructive">
            {errorText(save.error)}
          </p>
        )}
        <Button type="submit" disabled={save.isPending}>
          <Save />
          Save quiz
        </Button>
        <span role="status" className="ml-3 text-sm text-muted-foreground">
          {save.isSuccess ? "Saved." : ""}
        </span>
      </form>
      {quiz.data.modules.leads ? (
        <CtaRules tenantId={tenantId} quizId={quiz.data.id} rules={rules.data ?? []} />
      ) : (
        <p className="mt-12 max-w-3xl text-sm text-muted-foreground">
          Result-screen actions belong to Leads, which is off for this quiz.
        </p>
      )}
      <QuizArchive quiz={quiz.data} />
    </>
  );
}
