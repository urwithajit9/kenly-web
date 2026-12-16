import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";
import { api, bearer, unwrap, type VerifyResponse } from "@/lib/api";

type Visibility = "unlisted" | "public" | "private";
const OPTIONS: [Visibility, string, string][] = [
  [
    "unlisted",
    "Unlisted",
    "Anyone with the link can see it; search engines are asked not to index it.",
  ],
  ["public", "Public", "Can be indexed and shown on the quiz author's badge wall."],
  ["private", "Private", "The verify page only says that the holder keeps it private."],
];

/** The manage link carries the code and token in the URL fragment, which never reaches a server log. */
export function BadgeManage() {
  const [link, setLink] = useState<{ code: string; token: string } | null>(null);
  const [badge, setBadge] = useState<VerifyResponse | null>(null);
  const [message, setMessage] = useState("");
  const [deleted, setDeleted] = useState(false);
  const [choice, setChoice] = useState<Visibility | null>(null);
  useEffect(() => {
    const p = new URLSearchParams(window.location.hash.slice(1));
    const code = p.get("code");
    const token = p.get("token");
    if (code && token) {
      setLink({ code, token });
      unwrap(api.GET("/v1/verify/{code}", { params: { path: { code } } }))
        .then(setBadge)
        .catch((e: Error) => setMessage(e.message));
    }
  }, []);
  async function setVisibility(visibility: Visibility) {
    if (!link) return;
    setChoice(visibility);
    try {
      setBadge(
        await unwrap(
          api.PATCH("/v1/certificates/{code}", {
            params: { path: { code: link.code } },
            body: { visibility },
            ...bearer(link.token),
          }),
        ),
      );
      setMessage("Saved.");
    } catch (e) {
      setMessage((e as Error).message);
    }
  }
  async function remove() {
    if (
      !link ||
      !confirm(
        "Delete this badge? Your name is removed and the link stops working. This cannot be undone.",
      )
    )
      return;
    try {
      await unwrap(
        api.DELETE("/v1/certificates/{code}", {
          params: { path: { code: link.code } },
          ...bearer(link.token),
        }),
      );
      setDeleted(true);
    } catch (e) {
      setMessage((e as Error).message);
    }
  }
  const current: Visibility | null =
    badge?.state === "private" ? "private" : ((badge?.visibility as Visibility | null) ?? null);
  return (
    <PublicLayout>
      <div className="mx-auto max-w-2xl px-4 py-12">
        <PageHeading eyebrow="Badge controls" title="Manage your badge" />
        {!link ? (
          <>
            <Lock className="mb-5 size-8 text-muted-foreground" aria-hidden />
            <p className="text-muted-foreground">
              Open the private manage link you saved when you claimed your badge.
            </p>
          </>
        ) : deleted ? (
          <p role="status">Your badge was deleted.</p>
        ) : (
          <>
            {badge && badge.state !== "private" && (
              <p className="text-muted-foreground">
                {badge.display_name} · {badge.quiz_title} · {badge.track} track ·{" "}
                <Link
                  to="/verify/$code"
                  params={{ code: link.code }}
                  className="text-accent-text underline"
                >
                  view
                </Link>
              </p>
            )}
            <fieldset className="mt-8 space-y-3 border-y border-border py-6">
              <legend className="font-semibold">Who can see it</legend>
              {OPTIONS.map(([v, label, help]) => (
                <label key={v} className="flex min-h-11 items-start gap-3 text-sm">
                  <input
                    type="radio"
                    name="vis"
                    className="mt-1 size-5 accent-primary"
                    checked={(choice ?? current) === v}
                    onChange={() => void setVisibility(v)}
                  />
                  <span>
                    <b>{label}</b>
                    <span className="block text-muted-foreground">{help}</span>
                  </span>
                </label>
              ))}
            </fieldset>
            <div className="mt-6">
              <h2 className="font-semibold">Delete badge</h2>
              <p className="my-3 text-sm text-muted-foreground">
                Removes your name. An anonymous record stays so links show the badge was deleted.
              </p>
              <Button variant="destructive" onClick={() => void remove()}>
                Delete badge
              </Button>
            </div>
          </>
        )}
        <p role="status" className="mt-4 text-sm text-muted-foreground">
          {message}
        </p>
      </div>
    </PublicLayout>
  );
}
