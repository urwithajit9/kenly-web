import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { CopyCode } from "@/components/ui/CopyCode";
import { Button } from "@/components/ui/button";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeading } from "@/components/layout/PageHeading";
import { embedTools } from "@/lib/embed-snippets";

export function EmbedGuide() {
  const tools = embedTools();
  const [active, setActive] = useState(tools[0]!.id);
  const tool = tools.find((t) => t.id === active) ?? tools[0]!;
  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-12">
        <PageHeading
          eyebrow="Documentation / integration"
          title="Embed guide"
          description="One quiz, wherever your developers are. Pick your docs tool."
        />
        <div role="tablist" aria-label="Docs tool" className="mb-4 flex flex-wrap gap-2">
          {tools.map((t) => (
            <Button
              key={t.id}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={active === t.id}
              aria-controls="embed-panel"
              variant={active === t.id ? "secondary" : "ghost"}
              onClick={() => setActive(t.id)}
            >
              {t.name}
            </Button>
          ))}
        </div>
        <div
          role="tabpanel"
          id="embed-panel"
          aria-labelledby={`tab-${tool.id}`}
          className="space-y-4"
        >
          <p className="text-sm text-muted-foreground">{tool.intro}</p>
          {tool.steps.map((s) => (
            <CopyCode key={s.label} code={s.code} label={s.label} />
          ))}
          <p className="text-sm text-muted-foreground">
            Replace <code>your-workspace</code> with your workspace address, or leave out{" "}
            <code>host</code> to run the quiz as Kenly's own. Quizzes run only on your workspace's
            allowed domains; elsewhere the widget links to the quiz on kenly.dev.
          </p>
        </div>
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-semibold">Content Security Policy</h2>
          <CopyCode
            code={
              "script-src  https://cdn.kenly.dev\nconnect-src https://api.kenly.dev\nimg-src     https://api.kenly.dev\nframe-src   https://kenly.dev"
            }
            label="Required CSP sources"
          />
          <p className="mt-3 text-sm text-muted-foreground">
            Merge these sources into your existing policy. The frame source is only needed for
            iframe mode. Add your site’s origin to the product’s allowed origins.
          </p>
        </section>
        <section className="mt-10 grid gap-6 sm:grid-cols-2">
          <div>
            <h2 className="text-xl font-semibold">Display modes</h2>
            <dl className="mt-4 space-y-3 text-sm">
              {[
                ["inline", "Within your page"],
                ["modal", "A button that opens a dialog, or a bottom sheet on phones"],
                ["nudge", "A corner card after a few seconds; closed cards stay away 30 days"],
                ["page", "Hosted and iframe quiz pages"],
              ].map(([name, desc]) => (
                <div key={name}>
                  <dt className="font-mono text-accent-text">{name}</dt>
                  <dd className="mt-1 text-muted-foreground">{desc}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h2 className="text-xl font-semibold">Events</h2>
            <p className="mt-4 font-mono text-sm leading-8 text-muted-foreground">
              kenly:start
              <br />
              kenly:answer
              <br />
              kenly:complete
              <br />
              kenly:cta-click
              <br />
              kenly:badge
              <br />
              kenly:nudge, kenly:nudge-dismiss
            </p>
          </div>
        </section>
        <section className="mt-10 border-t border-border pt-6">
          <h2 className="font-semibold">Hosted fallback</h2>
          <p className="mb-4 mt-2 text-sm text-muted-foreground">
            If your site blocks the script, link to the hosted quiz instead.
          </p>
          <Button asChild variant="outline">
            <Link to="/q/$tenant/$quiz" params={{ tenant: "acme", quiz: "env-mastery" }}>
              Open hosted quiz
            </Link>
          </Button>
        </section>
      </div>
    </PublicLayout>
  );
}
