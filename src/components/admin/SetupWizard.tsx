import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Check, Circle } from "lucide-react";
import { Link } from "@tanstack/react-router";
import {
  productSchema,
  splitOrigins,
  canPublish,
  canList,
  type ProductForm,
} from "@/lib/draft-rules";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CopyCode } from "@/components/ui/CopyCode";
import { DomainProof } from "./DomainProof";
import { Questions } from "./Questions";
import { SetupIntegration } from "./SetupIntegration";
import { useAuth } from "@/lib/auth";
import { env } from "@/lib/env";
import { repo } from "@/lib/repo";
import { DEFAULT_QUIZ_CONFIG } from "@/lib/shared/limits";
import { errorText, useAction, useTenantQuery } from "@/lib/use-repo";

const steps = ["Product", "Questions", "Integration", "Launch"];
const fields: [keyof ProductForm, string, string?][] = [
  ["name", "Product name"],
  ["target_url", "Product URL", "https://docs.example.com"],
  ["domain", "Domain to prove", "example.com"],
  ["brand_color", "Brand colour", "#4F46E5"],
  ["quiz_title", "Quiz title"],
  ["quiz_slug", "Quiz address"],
];

export function SetupWizard() {
  const { workspace } = useAuth();
  const tenantId = workspace!.id;
  const [step, setStep] = useState(0);
  const product = useTenantQuery("product", repo.getProduct);
  const quiz = useTenantQuery("quiz", repo.getQuiz);
  const pools = useTenantQuery("pools", () => repo.poolCounts(quiz.data!.id), !!quiz.data);
  const rules = useTenantQuery("cta", () => repo.listCtaRules(quiz.data!.id), !!quiz.data);
  const form = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      brand_color: "#4F46E5",
      origins: "",
      quiz_slug: "",
      quiz_title: "",
      name: "",
      target_url: "",
      domain: "",
    },
  });

  useEffect(() => {
    if (!product.isFetched || !quiz.isFetched) return;
    const p = product.data;
    const q = quiz.data;
    form.reset({
      name: p?.name ?? "",
      target_url: p?.target_url ?? "",
      domain: p?.domain ?? "",
      brand_color: p?.brand_color ?? "#4F46E5",
      origins: p?.allowed_origins.join(", ") ?? "",
      quiz_title: q?.title ?? "",
      quiz_slug: q?.slug ?? "",
    });
  }, [product.isFetched, quiz.isFetched, product.data, quiz.data, form]);

  const save = useAction(
    async (v: ProductForm) => {
      const p = await repo.saveProduct(
        tenantId,
        {
          name: v.name,
          target_url: v.target_url,
          domain: v.domain,
          brand_color: v.brand_color,
          allowed_origins: splitOrigins(v.origins),
        },
        product.data?.id,
      );
      await repo.saveQuiz(
        tenantId,
        p.id,
        {
          title: v.quiz_title,
          slug: v.quiz_slug,
          description: quiz.data?.description ?? null,
          config: quiz.data?.config ?? { ...DEFAULT_QUIZ_CONFIG },
        },
        quiz.data?.id,
      );
    },
    ["product", "quiz", "quizzes", "allowance", "pools", "cta"],
  );
  const publish = useAction(() => repo.publishQuiz(quiz.data!.id), ["quiz"]);
  const listing = useAction(() => repo.requestListing(quiz.data!.id), ["quiz"]);

  const ref = `${workspace!.slug}/${quiz.data?.slug ?? "your-quiz"}`;
  const poolsOk = !!pools.data?.length && pools.data.every((p) => p.active >= p.required);
  const hasZero = !!rules.data?.some((r) => r.min_score === 0);
  const verified = !!product.data?.domain_verified_at;
  const published = quiz.data?.status === "published";
  const previewAllowed = product.data?.allowed_origins.length ? true : false;

  return (
    <>
      <PageHeading
        eyebrow={`${workspace!.name} / setup`}
        title="Set up your product"
        description="Four steps from product details to a published quiz."
      />
      <ol className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s}>
            <button
              type="button"
              onClick={() => (i === 0 || quiz.data) && setStep(i)}
              aria-current={i === step ? "step" : undefined}
              className={`flex w-full items-center gap-3 border-b-2 py-4 text-left ${i === step ? "border-primary text-accent-text" : "border-border text-muted-foreground"}`}
            >
              <span className="font-mono text-sm">0{i + 1}</span>
              <span className="text-sm font-medium">{s}</span>
            </button>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <form
          onSubmit={form.handleSubmit(async (v) => {
            await save.mutateAsync(v);
            setStep(1);
          })}
          className="max-w-3xl space-y-6"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            {fields.map(([key, label, ph]) => (
              <label key={key} className="block text-sm">
                {label}
                <Input
                  className="mt-2"
                  placeholder={ph}
                  {...form.register(key)}
                  aria-invalid={!!form.formState.errors[key]}
                />
                {form.formState.errors[key] && (
                  <span role="alert" className="mt-1 block text-destructive">
                    {form.formState.errors[key]?.message}
                  </span>
                )}
              </label>
            ))}
          </div>
          <label className="block text-sm">
            Sites allowed to embed the quiz
            <Textarea
              className="mt-2"
              placeholder="https://docs.example.com, https://example.com"
              {...form.register("origins")}
            />
            {form.formState.errors.origins && (
              <span role="alert" className="mt-1 block text-destructive">
                {form.formState.errors.origins.message}
              </span>
            )}
            <span className="mt-1 block text-xs text-muted-foreground">
              The hosted page on kenly.dev always works; list the sites where you will paste the
              embed code.
            </span>
          </label>
          {save.error && (
            <p role="alert" className="text-sm text-destructive">
              {errorText(save.error)}
            </p>
          )}
          <Button type="submit" disabled={save.isPending}>
            Save and continue <ArrowRight />
          </Button>
          {product.data && <DomainProof product={product.data} />}
        </form>
      )}

      {step === 1 && <Questions compact />}

      {step === 2 && <SetupIntegration quizRef={ref} hasOrigins={previewAllowed} />}
      {step === 3 && (
        <div className="max-w-3xl">
          <h2 className="text-xl font-semibold">Launch checklist</h2>
          <ul className="mt-5 divide-y divide-border">
            {(
              [
                [!!product.data && !!quiz.data, "Product and quiz saved"],
                [hasZero, "A call to action exists for every score (score 0 rule)"],
                [
                  poolsOk,
                  `Question pools meet the 3x rule${pools.data ? ` (${pools.data.map((p) => `${p.level} ${p.active}/${p.required}`).join(", ")})` : ""}`,
                ],
                [verified, "Domain ownership verified (needed for the directory only)"],
                [published, "Quiz published"],
              ] as const
            ).map(([done, text]) => (
              <li key={text} className="flex items-center gap-3 py-4">
                {done ? (
                  <Check className="size-5 text-success" aria-label="Done" />
                ) : (
                  <Circle className="size-5 text-muted-foreground" aria-label="Not done" />
                )}
                <span className="text-sm">{text}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              disabled={!canPublish(poolsOk, hasZero) || published || publish.isPending}
              onClick={() => publish.mutate(undefined)}
            >
              {published ? "Published" : "Publish quiz"}
            </Button>
            <Button
              variant="outline"
              disabled={
                !canList(published, verified) ||
                quiz.data?.directory_status !== "unlisted" ||
                listing.isPending
              }
              onClick={() => listing.mutate(undefined)}
            >
              {quiz.data?.directory_status === "pending"
                ? "Listing under review"
                : quiz.data?.directory_status === "listed"
                  ? "Listed in the directory"
                  : "Request directory listing"}
            </Button>
          </div>
          {(publish.error || listing.error) && (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {errorText(publish.error ?? listing.error)}
            </p>
          )}
          {published && (
            <p className="mt-4 text-sm">
              Live at{" "}
              <a
                className="text-accent-text underline"
                href={`${env.webUrl}/q/${ref}`}
                target="_blank"
                rel="noreferrer"
              >
                {env.webUrl}/q/{ref}
              </a>
            </p>
          )}
        </div>
      )}

      {step > 0 && (
        <div className="mt-8 flex gap-3 border-t border-border pt-6">
          <Button variant="outline" onClick={() => setStep(step - 1)}>
            <ArrowLeft />
            Back
          </Button>
          {step < 3 && (
            <Button onClick={() => setStep(step + 1)}>
              Continue <ArrowRight />
            </Button>
          )}
        </div>
      )}
    </>
  );
}
