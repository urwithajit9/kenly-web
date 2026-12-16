import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";

export function BadgeManage() {
  const [hasToken, setHasToken] = useState(false);
  useEffect(() => { setHasToken(window.location.hash.length > 1); }, []);
  return <PublicLayout><div className="mx-auto max-w-2xl px-4 py-12"><PageHeading eyebrow="Certificate controls" title="Manage your badge" /><Lock className="mb-5 size-8 text-muted-foreground" aria-hidden /><p className="text-muted-foreground">{hasToken ? "A management link is present, but it cannot be validated until the certificate API is connected." : "Open the private management link sent when you claimed your badge."}</p><div className="mt-8 space-y-6 border-y border-border py-6"><div><h2 className="font-semibold">Certificate visibility</h2><label className="mt-3 flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" disabled className="size-5 accent-primary" />Make my certificate public</label></div><div><h2 className="font-semibold">Delete certificate</h2><p className="my-3 text-sm text-muted-foreground">Deleting removes the certificate permanently.</p><Button variant="destructive" disabled>Delete certificate</Button></div></div></div></PublicLayout>;
}