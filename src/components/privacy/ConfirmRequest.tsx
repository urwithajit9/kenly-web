import { useEffect, useState } from "react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";
import { api, unwrap } from "@/lib/api";

type Result = { kind: "delete" | "export"; done: boolean; data?: unknown };

/** The emailed link carries the token in the fragment, so it is never sent to a server log. */
export function ConfirmRequest() {
  const [token, setToken] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setToken(new URLSearchParams(window.location.hash.slice(1)).get("token"));
  }, []);
  async function confirm() {
    if (!token) return;
    setBusy(true);
    try {
      setResult((await unwrap(api.POST("/v1/privacy/confirm", { body: { token } }))) as Result);
      history.replaceState(null, "", window.location.pathname);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(result?.data, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "devproof-my-data.json";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <PublicLayout>
      <div className="mx-auto max-w-2xl px-4 py-12">
        <PageHeading eyebrow="Privacy" title="Confirm your privacy request" />
        {!token && !result && (
          <p className="text-muted-foreground">
            Open the confirmation link from your privacy request email. Links work once and expire
            after 24 hours.
          </p>
        )}
        {token && !result && (
          <div className="border-y border-border py-6">
            <p className="text-sm text-muted-foreground">
              Confirm only a request you made yourself. The email said whether it is a deletion or
              an export.
            </p>
            <Button className="mt-6" disabled={busy} onClick={() => void confirm()}>
              Confirm request
            </Button>
          </div>
        )}
        {result?.kind === "delete" && (
          <p role="status" className="border-y border-border py-6">
            Done. Your email was removed from every product's leads. Copies in backups expire within
            8 weeks.
          </p>
        )}
        {result?.kind === "export" && (
          <div role="status" className="border-y border-border py-6">
            <p>Your data is ready.</p>
            <Button className="mt-4" onClick={download}>
              Download JSON
            </Button>
          </div>
        )}
        {error && (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
    </PublicLayout>
  );
}
