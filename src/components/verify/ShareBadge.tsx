import { useEffect, useState } from "react";
import { Check, Link2, Share2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { shareLinks, shareText, type BadgeShare } from "@/lib/share";

export interface ShareBadgeProps extends BadgeShare {
  /** Records which channel was used (cert_share beacon); never blocks the share. */
  onShare: (channel: string) => void;
}

export function ShareBadge(props: ShareBadgeProps) {
  const links = shareLinks(props);
  // navigator.share exists only in the browser, so the button appears after hydration.
  const [native, setNative] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(
    () => setNative(typeof navigator !== "undefined" && typeof navigator.share === "function"),
    [],
  );

  async function shareNative() {
    props.onShare("native");
    try {
      // On phones this is the system share sheet: installed apps (LinkedIn, X, WhatsApp, Slack…)
      // open their own composer, already signed in, instead of a web login.
      await navigator.share({
        title: shareText(props),
        text: shareText(props),
        url: props.pageUrl,
      });
    } catch {
      /* closed the sheet */
    }
  }
  async function copy() {
    props.onShare("copy");
    try {
      await navigator.clipboard.writeText(props.pageUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy the link to your badge", props.pageUrl);
    }
  }
  const out = (
    href: string,
    channel: string,
    label: string,
    variant: "default" | "outline" = "outline",
  ) => (
    <Button asChild variant={variant} onClick={() => props.onShare(channel)}>
      <a href={href} target="_blank" rel="noopener noreferrer">
        {label}
      </a>
    </Button>
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {native && (
          <Button onClick={shareNative}>
            <Share2 aria-hidden /> Share…
          </Button>
        )}
        {out(links.linkedin, "linkedin", "Post on LinkedIn", native ? "outline" : "default")}
        {out(links.x, "x", "Post on X")}
        {out(links.bluesky, "bluesky", "Post on Bluesky")}
        <Button variant="outline" onClick={copy} aria-live="polite">
          {copied ? <Check aria-hidden /> : <Link2 aria-hidden />} {copied ? "Copied" : "Copy link"}
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button asChild variant="outline" onClick={() => props.onShare("linkedin_profile")}>
          <a href={links.linkedinProfile} target="_blank" rel="noopener noreferrer">
            <UserPlus aria-hidden /> Add to LinkedIn profile
          </a>
        </Button>
        <p className="text-xs text-muted-foreground">
          Adds it under Licenses &amp; certifications, named as a Kenly quiz result, with a link
          back here.
        </p>
      </div>
    </div>
  );
}
