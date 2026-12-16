import { Link } from "@tanstack/react-router";
import { CopyCode } from "@/components/ui/CopyCode";
import { env } from "@/lib/env";

export function SetupIntegration({
  quizRef: ref,
  hasOrigins: previewAllowed,
}: {
  quizRef: string;
  hasOrigins: boolean;
}) {
  return (
    <div className="max-w-3xl space-y-6">
      <h2 className="text-xl font-semibold">Integration</h2>
      <CopyCode
        code={`<script src="${env.widgetUrl}" defer></script>\n<devproof-quiz quiz="${ref}" mode="modal" theme="auto"></devproof-quiz>`}
        label="Web component"
      />
      <CopyCode
        code={`import { DevProofQuiz } from "@devproof/react";\n\n<DevProofQuiz quiz="${ref}" mode="inline" />`}
        label="React"
      />
      <CopyCode
        code={`<iframe src="${env.webUrl}/embed/${ref}" title="Quiz" style="width:100%;min-height:640px;border:0"></iframe>`}
        label="Iframe for strict-CSP sites"
      />
      <CopyCode code={`${env.webUrl}/q/${ref}`} label="Hosted link" />
      {!previewAllowed && (
        <p role="alert" className="border-l-2 border-destructive bg-muted p-4 text-sm">
          No embed origins are listed yet, so only the hosted link and iframe will work. Add your
          docs site in step 1.
        </p>
      )}
      <p className="text-sm text-muted-foreground">
        Webhooks and API keys are in{" "}
        <Link to="/app/settings" className="text-accent-text underline">
          Settings
        </Link>
        .
      </p>
    </div>
  );
}
