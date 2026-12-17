import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { CopyCode } from "@/components/ui/CopyCode";
import { Button } from "@/components/ui/button";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeading } from "@/components/layout/PageHeading";

export function EmbedGuide() {
  const [mode, setMode] = useState("Web component");
  const snippets: Record<string, string> = {
    "Web component":
      '<script src="https://cdn.devproof.dev/widget.js" defer></script>\n<devproof-quiz quiz="acme/env-mastery" mode="modal" theme="auto"></devproof-quiz>',
    React:
      'import { DevProofQuiz } from "@devproof/react";\n\n<DevProofQuiz quiz="acme/env-mastery" mode="inline" />',
    Iframe:
      '<iframe src="https://devproof.dev/embed/acme/env-mastery" title="Acme environment quiz" width="100%" height="720"></iframe>',
  };
  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-12">
        <PageHeading
          eyebrow="Documentation / integration"
          title="Embed guide"
          description="One quiz, wherever your developers are."
        />
        <div role="group" aria-label="Integration format" className="mb-4 flex flex-wrap gap-2">
          {Object.keys(snippets).map((m) => (
            <Button
              key={m}
              variant={mode === m ? "secondary" : "ghost"}
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
            >
              {m}
            </Button>
          ))}
        </div>
        <CopyCode code={snippets[mode] ?? ""} label={mode} />
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-semibold">Content Security Policy</h2>
          <CopyCode
            code={
              "script-src  https://cdn.devproof.dev\nconnect-src https://api.devproof.dev\nimg-src     https://api.devproof.dev\nframe-src   https://devproof.dev"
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
                ["modal", "A dialog, or a bottom sheet on phones"],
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
              devproof:start
              <br />
              devproof:answer
              <br />
              devproof:complete
              <br />
              devproof:cta-click
              <br />
              devproof:badge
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
