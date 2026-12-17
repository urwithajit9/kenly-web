import { useEffect, useState } from "react";
import { Save, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CopyCode } from "@/components/ui/CopyCode";
import { useAuth } from "@/lib/auth";
import { repo } from "@/lib/repo";
import { errorText, useAction, useTenantQuery } from "@/lib/use-repo";

export function Webhooks() {
  const { workspace } = useAuth();
  const hooks = useTenantQuery("webhooks", repo.listWebhooks);
  const add = useAction((url: string) => repo.createWebhook(workspace!.id, url), ["webhooks"]);
  const del = useAction((id: string) => repo.deleteWebhook(id), ["webhooks"]);
  const test = useAction((id: string) => repo.testWebhook(id));
  const [url, setUrl] = useState("");
  return (
    <section>
      <h2 className="mb-2 text-xl font-semibold">Webhooks</h2>
      <p className="mb-5 text-sm text-muted-foreground">
        We POST <code className="font-mono">lead.created</code>,{" "}
        <code className="font-mono">certificate.issued</code>,{" "}
        <code className="font-mono">sponsor.click</code> and{" "}
        <code className="font-mono">sponsor_lead.created</code> events, signed with HMAC-SHA256 in
        the <code className="font-mono">Kenly-Signature</code> header (
        <code className="font-mono">t=…,v1=…</code> over <code className="font-mono">t.body</code>),
        retrying up to five times.
      </p>
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          add.mutate(url, { onSuccess: () => setUrl("") });
        }}
      >
        <label className="min-w-56 flex-1 text-sm">
          HTTPS URL
          <Input
            type="url"
            pattern="https://.*"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="mt-2"
            placeholder="https://example.com/hooks/kenly"
          />
        </label>
        <Button type="submit" disabled={add.isPending}>
          Add endpoint
        </Button>
      </form>
      <ul className="mt-6 space-y-4">
        {(hooks.data ?? []).map((h) => (
          <li key={h.id} className="rounded-lg border border-border p-4">
            <p className="break-all font-mono text-sm">{h.url}</p>
            <div className="mt-3">
              <CopyCode label="Signing secret" code={h.secret} />
            </div>
            <div className="mt-3 flex gap-2">
              <Button variant="outline" size="sm" onClick={() => test.mutate(h.id)}>
                <Send />
                Send test event
              </Button>
              <Button variant="ghost" size="sm" onClick={() => del.mutate(h.id)}>
                <Trash2 />
                Remove
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <p role="status" className="mt-3 text-sm text-muted-foreground">
        {test.data !== undefined
          ? test.data >= 200 && test.data < 300
            ? `Delivered (HTTP ${test.data}).`
            : `Not delivered (${test.data || "no response"}).`
          : ""}
      </p>
      {(add.error || del.error || test.error) && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {errorText(add.error ?? del.error ?? test.error)}
        </p>
      )}
    </section>
  );
}

export function Consent() {
  const { workspace } = useAuth();
  const consent = useTenantQuery("consent", repo.getConsent);
  const save = useAction((text: string) => repo.saveConsent(workspace!.id, text), ["consent"]);
  const [text, setText] = useState("");
  useEffect(() => {
    if (consent.data) setText(consent.data.consent_text);
  }, [consent.data]);
  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(text);
      }}
    >
      <h2 className="text-xl font-semibold">Consent text</h2>
      <label className="block text-sm">
        Text next to the opt-in checkbox
        <Textarea
          required
          maxLength={500}
          className="mt-2"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <p className="text-sm text-muted-foreground">
        <code className="font-mono">{"{tenant}"}</code> and{" "}
        <code className="font-mono">{"{product}"}</code> are replaced with your names. The checkbox
        always starts unticked. Saving creates a new version, and each lead records the version it
        accepted.
      </p>
      <p className="font-mono text-xs text-muted-foreground">
        Current version: {consent.data?.consent_text_version ?? "…"}
      </p>
      {save.error && (
        <p role="alert" className="text-sm text-destructive">
          {errorText(save.error)}
        </p>
      )}
      <Button type="submit" disabled={save.isPending}>
        <Save />
        Save new version
      </Button>
    </form>
  );
}
