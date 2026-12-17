import { useState } from "react";
import { Input } from "@/components/ui/input";
import { api, unwrap } from "@/lib/api";
import { Link } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";

export function Preferences() {
  const [cleared, setCleared] = useState(false);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState("");
  async function request(kind: "delete" | "export") {
    try {
      await unwrap(api.POST("/v1/privacy/requests", { body: { email, kind } }));
      setSent(
        `If ${email} is in any product's leads, a confirmation link is on its way. It expires in 24 hours.`,
      );
    } catch (e) {
      setSent((e as Error).message);
    }
  }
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
        <PageHeading
          eyebrow="Privacy"
          title="Privacy preferences"
          description="DevProof sets no cookies and uses no third-party trackers."
        />
        <section className="border-y border-border py-6">
          <h2 className="font-semibold">Lead consent</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            A product sees your email only if you tick its consent box after a quiz. The box always
            starts unticked, names the product, and is recorded with the text version and the time.
          </p>
        </section>

        <section className="border-b border-border py-6">
          <h2 className="font-semibold">Your data</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Request an export or deletion of the leads stored under your email. We email a link to
            confirm before anything changes.
          </p>
          <form className="mt-5 space-y-3" onSubmit={(e) => e.preventDefault()}>
            <label className="block text-sm">
              Email
              <Input
                type="email"
                required
                className="mt-2"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                type="submit"
                disabled={!email}
                onClick={() => void request("export")}
              >
                Request data export
              </Button>
              <Button
                variant="outline"
                type="submit"
                disabled={!email}
                onClick={() => void request("delete")}
              >
                Request deletion
              </Button>
            </div>
          </form>
          <p role="status" className="mt-3 text-sm text-muted-foreground">
            {sent}
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            Badges are managed from the private link you saved when you claimed them. Already have a
            confirmation link?{" "}
            <Button asChild variant="link" className="h-auto p-0 text-xs">
              <Link to="/privacy/confirm">Confirm a privacy request</Link>
            </Button>
          </p>
        </section>

        <section className="py-6">
          <h2 className="font-semibold">Local data on this device</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            The only thing stored on this device is your theme choice, kept in local storage.
            Clearing it resets the theme to the dark default.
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
