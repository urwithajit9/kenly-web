import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Code2, ShieldCheck } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DevProof — Quizzes that prove developer skill" },
      {
        name: "description",
        content: "Embeddable product quizzes that turn developers into verified, qualified leads.",
      },
      { property: "og:title", content: "DevProof — Quizzes that prove developer skill" },
      {
        property: "og:description",
        content: "Embeddable product quizzes that turn developers into verified, qualified leads.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const SNIPPET = `<script src="https://cdn.devproof.dev/widget.js" defer></script>
<devproof-quiz quiz="acme/env-mastery" mode="modal" theme="auto"></devproof-quiz>`;

const FEATURES = [
  {
    icon: Code2,
    title: "Two-line embed",
    body: "A lightweight web component with Shadow DOM isolation and an iframe option for strict CSP.",
  },
  {
    icon: ShieldCheck,
    title: "Honest badges",
    body: "Scored on the server. Every pass gets a signed verify page and a README badge that says exactly what happened.",
  },
  {
    icon: CheckCircle2,
    title: "Leads with consent",
    body: "Opt-in is unticked by default, with versioned consent text.",
  },
];

function Home() {
  return (
    <PublicLayout>
      <section className="relative overflow-hidden">
        <div aria-hidden className="grid-bg absolute inset-0" />
        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-20 sm:pt-28">
          <p className="font-mono text-sm text-accent-text">$ devproof verify --skill</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
            Quizzes that prove what developers actually know.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            Embed a short quiz in your docs, show each developer what they missed, and get consented
            leads. Free for every product.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/directory" search={{ search: "" }}>
                Explore quizzes
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/app">Open your workspace</Link>
            </Button>
          </div>
          <div className="mt-8 rounded-xl border border-glass bg-card p-4">
            <p className="mb-2 font-mono text-xs text-muted-foreground">index.html</p>
            <pre
              tabIndex={0}
              aria-label="Embed code example"
              className="focus-ring rounded-md font-mono text-sm text-foreground"
            >
              {SNIPPET}
            </pre>
          </div>
        </div>
      </section>
      <section aria-labelledby="features" className="mx-auto max-w-6xl px-4 pb-24">
        <h2 id="features" className="sr-only">
          Features
        </h2>
        <ul className="grid gap-4 sm:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <li key={title} className="rounded-xl border border-glass bg-card p-6">
              <Icon className="size-5 text-success" aria-hidden />
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{body}</p>
            </li>
          ))}
        </ul>
      </section>
    </PublicLayout>
  );
}
