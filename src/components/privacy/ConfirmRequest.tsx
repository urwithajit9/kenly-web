import { useEffect, useState } from "react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";

export function ConfirmRequest() {
  const [hasLink, setHasLink] = useState(false);
  useEffect(() => { setHasLink(new URLSearchParams(window.location.search).has("token") || window.location.hash.length > 1); }, []);
  return <PublicLayout><div className="mx-auto max-w-2xl px-4 py-12"><PageHeading eyebrow="Privacy" title="Confirm your privacy request" /><p className="text-muted-foreground">{hasLink ? "Your confirmation link is present. The privacy service is not connected, so no request can be confirmed yet." : "Use the confirmation link in your privacy request email."}</p><div className="mt-8 border-y border-border py-6"><h2 className="font-semibold">Your data, your choice</h2><p className="mt-3 text-sm text-muted-foreground">Confirm only a request you initiated. The email specifies the requested action.</p><Button className="mt-6" disabled>Confirm request</Button><p className="mt-3 text-xs text-muted-foreground">No data has been changed.</p></div></div></PublicLayout>;
}