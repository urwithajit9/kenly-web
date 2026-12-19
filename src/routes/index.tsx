import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  Code2,
  Globe,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { WidgetLoader } from "@/components/quiz/WidgetLoader";
import { Button } from "@/components/ui/button";

const TITLE = "Kenly — Quizzes for your docs that developers want to take";
const DESCRIPTION =
  "Add a short quiz to your documentation. Developers see what they missed and earn a badge they can share. Free for every product, no cookies.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const DEMO = { tenant: "kenly", quiz: "env-and-secrets" };

const SNIPPET = `<script src="https://cdn.kenly.dev/widget.js" defer></script>
<kenly-quiz quiz="kenly/env-and-secrets" mode="modal"></kenly-quiz>`;

const STEPS = [
  {
    title: "Pick a quiz, or write your own",
    body: "Start from the directory (Git, Docker, .env and secrets, React and more) or upload questions for your product.",
  },
  {
    title: "Add two lines to your docs",
    body: "A web component, or a plugin for Docusaurus, Astro, VitePress and Next.js. A corner card can offer it to visitors.",
  },
  {
    title: "Developers learn and earn a badge",
    body: "Every answer explains why, with a link back to your docs. Pass and get a badge for LinkedIn, X or a README.",
  },
];

const FEATURES = [
  {
    icon: Code2,
    title: "Two-line embed",
    body: "A small web component in its own Shadow DOM, plus an iframe and plain links for strict sites.",
  },
  {
    icon: ShieldCheck,
    title: "Honest badges",
    body: "Scored on the server and signed. The verify page says the track, score, date and where it was taken.",
  },
  {
    icon: BookOpen,
    title: "Answers that teach",
    body: "Each question explains the answer and links to the exact docs section, so a wrong answer sends people back to you.",
  },
  {
    icon: Globe,
    title: "Host quizzes on your site",
    body: "Run any directory quiz on your docs with your own card after the result. Badges say \u201ctaken on your-site.dev\u201d.",
  },
  {
    icon: CheckCircle2,
    title: "Leads with consent",
    body: "Opt-in is unticked by default, with versioned consent text. Leads are off unless you turn them on.",
  },
  {
    icon: Lock,
    title: "Private by design",
    body: "No cookies, no trackers, no ads. Emails confirm badges and are never shown on them.",
  },
];

const TOOLS = [
  "Docusaurus",
  "Astro Starlight",
  "VitePress",
  "Next.js",
  "Mintlify",
  "Hugo",
  "MkDocs",
  "Plain HTML",
  "README links",
];

const FAQ = [
  {
    q: "What does it cost?",
    a: "Kenly is free for every product: quizzes, hosting, badges and the directory.",
  },
  {
    q: "Is a badge a certification?",
    a: "No, and it says so. A badge is a quiz result from a pool of questions, scored on Kenly's server, with the track, score and date on a public verify page.",
  },
  {
    q: "Do I have to write the questions?",
    a: "No. Use a directory quiz on your site, or upload your own in Markdown, CSV or JSON. Every question needs four options, one right answer and an explanation.",
  },
  {
    q: "Where does the quiz run?",
    a: "Only on the domains you allow for your workspace. Elsewhere the widget links to the same quiz on kenly.dev, with a way back to your site.",
  },
  {
    q: "What do you store about developers?",
    a: "Answers and scores, tied to a random session. An email only when someone claims a badge or opts in to hear from you. No cookies.",
  },
];

function Home() {
  return (
    <PublicLayout>
      <section className="relative overflow-hidden">
        <div aria-hidden className="grid-bg absolute inset-0" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-20 sm:pt-28 lg:grid-cols-[1.1fr_1fr] lg:items-start">
          <div>
            <p className="font-mono text-sm text-accent-text">$ kenly verify --skill</p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl">
              Quizzes for your docs that developers want to take.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              Add a short quiz to your documentation. Developers see what they missed, follow the
              links back to your docs and earn a badge they can share. Free for every product.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild>
                <a href="#try">Try a quiz</a>
              </Button>
              <Button asChild variant="outline">
                <Link to="/docs">Add it to your docs</Link>
              </Button>
            </div>
            <div className="mt-8 rounded-xl border border-glass bg-card p-4">
              <p className="mb-2 font-mono text-xs text-muted-foreground">index.html</p>
              <pre
                tabIndex={0}
                aria-label="Embed code example"
                className="focus-ring overflow-x-auto rounded-md font-mono text-sm text-foreground"
              >
                {SNIPPET}
              </pre>
            </div>
          </div>
          <BadgePreview />
        </div>
      </section>

      <section aria-labelledby="how" className="mx-auto max-w-6xl px-4 pb-20">
        <h2 id="how" className="text-2xl font-semibold tracking-tight sm:text-3xl">
          How it works
        </h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-xl border border-glass bg-card p-6">
              <span className="font-mono text-sm text-accent-text">0{i + 1}</span>
              <h3 className="mt-3 font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        id="try"
        aria-labelledby="try-h"
        className="scroll-mt-20 border-y border-border bg-card/40"
      >
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          <div>
            <p className="font-mono text-sm text-accent-text">Live demo</p>
            <h2 id="try-h" className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              Try it: environment files and secrets
            </h2>
            <p className="mt-4 text-muted-foreground">
              Five questions on the Beginner track, about two minutes. Tap an answer and the quiz
              moves on by itself after you've read why. This is exactly what your readers see.
            </p>
            <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
              {[
                "Beginner 5, Expert 8 or Master 10 questions",
                "Explanations with links to the source",
                "Score 80% or more for a badge",
              ].map((t) => (
                <li key={t} className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <WidgetLoader tenant={DEMO.tenant} quiz={DEMO.quiz} />
        </div>
      </section>

      <section aria-labelledby="features" className="mx-auto max-w-6xl px-4 py-20">
        <h2 id="features" className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Built for docs teams
        </h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <li key={title} className="rounded-xl border border-glass bg-card p-6">
              <Icon className="size-5 text-success" aria-hidden />
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="tools" className="mx-auto max-w-6xl px-4 pb-20">
        <div className="rounded-2xl border border-glass bg-card p-8">
          <h2 id="tools" className="text-xl font-semibold">
            Works with your docs tool
          </h2>
          <ul className="mt-5 flex flex-wrap gap-2">
            {TOOLS.map((t) => (
              <li
                key={t}
                className="rounded-full border border-border px-3 py-1 text-sm text-muted-foreground"
              >
                {t}
              </li>
            ))}
          </ul>
          <Link
            to="/docs"
            className="mt-5 inline-block text-sm text-accent-text underline underline-offset-4"
          >
            See the embed guide for each tool
          </Link>
        </div>
      </section>

      <section aria-labelledby="faq" className="mx-auto max-w-3xl px-4 pb-20">
        <h2 id="faq" className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Questions
        </h2>
        <div className="mt-6 divide-y divide-border rounded-xl border border-glass bg-card">
          {FAQ.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="focus-ring cursor-pointer list-none font-medium marker:hidden">
                <span className="flex items-center justify-between gap-4">
                  {f.q}
                  <span
                    aria-hidden
                    className="text-muted-foreground transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </span>
              </summary>
              <p className="mt-3 text-sm text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-24">
        <div className="relative overflow-hidden rounded-2xl border border-glass bg-card px-8 py-12 text-center">
          <div aria-hidden className="grid-bg absolute inset-0 opacity-60" />
          <div className="relative">
            <Sparkles className="mx-auto size-6 text-accent-text" aria-hidden />
            <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
              Put a quiz in your docs today
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
              Create a workspace, add your site, and copy two lines. Free, no cookies, no card.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button asChild>
                <Link to="/app">Create your workspace</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/directory" search={{ search: "" }}>
                  Browse the directory
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

/** A static picture of a badge, styled like the real one; no data is loaded. */
function BadgePreview() {
  return (
    <figure
      className="rounded-2xl border border-glass bg-card p-5 shadow-2xl shadow-black/30"
      aria-label="Example badge"
    >
      <div className="rounded-xl border border-border bg-background p-6">
        <p className="font-mono text-xs text-muted-foreground">Kenly · taken on docs.evnx.dev</p>
        <div className="mt-3 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-2xl font-semibold">Alex Rivera</p>
            <p className="mt-1 text-sm">Passed the Expert track</p>
            <p className="text-sm text-accent-text">Environment files and secrets</p>
            <p className="mt-1 font-mono text-xs text-muted-foreground">8 questions · 2026-12-19</p>
          </div>
          <svg viewBox="0 0 80 80" className="size-20 shrink-0" aria-hidden>
            <circle cx="40" cy="40" r="34" fill="none" strokeWidth="7" className="stroke-border" />
            <circle
              cx="40"
              cy="40"
              r="34"
              fill="none"
              strokeWidth="7"
              strokeLinecap="round"
              className="stroke-success"
              strokeDasharray={`${2 * Math.PI * 34 * 0.88} ${2 * Math.PI * 34}`}
              transform="rotate(-90 40 40)"
            />
            <text
              x="40"
              y="46"
              textAnchor="middle"
              className="fill-foreground text-[18px] font-bold"
            >
              88%
            </text>
          </svg>
        </div>
        <p className="mt-5 border-t border-border pt-3 font-mono text-[11px] text-muted-foreground">
          Assessment authored by Kenly · scored on the Kenly server
        </p>
      </div>
      <figcaption className="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <BadgeCheck className="size-4 text-success" aria-hidden />
        Verifiable at kenly.dev/verify · share to LinkedIn, X or a README
      </figcaption>
    </figure>
  );
}
