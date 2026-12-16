import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { DemoNotice, PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";
import { CONSENT_DATE, CONSENT_VERSION, DEFAULT_CONSENT } from "@/lib/consent-rules";

export function Preferences() {
  const [consent, setConsent] = useState(DEFAULT_CONSENT);
  const [cleared, setCleared] = useState(false);
  function clearLocalData() {
    try {
      localStorage.removeItem("dp-theme");
    } catch {
      /* storage unavailable */
    }
    setCleared(true);
  }
  return (
    <PublicLayout>
      <div className="mx-auto max-w-2xl px-4 py-12">
        <PageHeading eyebrow="Privacy" title="Privacy preferences" description="DevProof sets no cookies and uses no third-party trackers." />
        <DemoNotice>Preferences are not saved to a live account in this preview.</DemoNotice>

        <section className="border-y border-border py-6">
          <h2 className="font-semibold">Lead consent</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Quiz takers choose whether a product may contact them. Consent is always unticked by default and is recorded with a version and a date.
          </p>
          <label className="mt-4 flex min-h-11 items-center gap-3 text-sm">
            <input type="checkbox" className="size-5" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            Allow products to contact me about my quiz results
          </label>
          <p className="mt-2 font-mono text-xs text-muted-foreground">
            Consent text {CONSENT_VERSION} · {CONSENT_DATE}
          </p>
          <Button className="mt-5" disabled>
            Save preferences
          </Button>
          <p className="mt-3 text-xs text-muted-foreground">Saving becomes available when the privacy service is connected.</p>
        </section>

        <section className="border-b border-border py-6">
          <h2 className="font-semibold">Your data</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            You can request an export or deletion of your data. Every request is confirmed by email before anything changes.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button variant="outline" disabled>
              Request data export
            </Button>
            <Button variant="outline" disabled>
              Request deletion
            </Button>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Already have a confirmation link? <Button asChild variant="link" className="h-auto p-0 text-xs"><Link to="/privacy/confirm">Confirm a privacy request</Link></Button>
          </p>
        </section>

        <section className="py-6">
          <h2 className="font-semibold">Local data on this device</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            The only thing stored on this device is your theme choice, kept in local storage. Clearing it resets the theme to the dark default.
          </p>
          <Button variant="outline" className="mt-5" onClick={clearLocalData}>
            <Trash2 />
            Clear local data
          </Button>
          <p role="status" className="mt-3 text-sm text-muted-foreground">
            {cleared ? "Local data cleared. Your theme resets on the next visit." : ""}
          </p>
        </section>
      </div>
    </PublicLayout>
  );
}
