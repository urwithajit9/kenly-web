import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A value or snippet with its copy button on the same row, so it's clear what gets copied.
 * After copying, the button turns into a green check with "Copied" for two seconds (announced to
 * screen readers); if the browser blocks the clipboard, it says to select and copy by hand.
 * One-line values sit in a single row; longer code keeps a label above it and the button inside.
 */
export function CopyCode({ code, label = "Code" }: { code: string; label?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "blocked">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const oneLine = !code.includes("\n") && code.length <= 160;

  async function copy() {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(code);
      setState("copied");
    } catch {
      setState("blocked");
    }
    timer.current = window.setTimeout(() => setState("idle"), 2000);
  }

  const button = (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy ${label}`}
      title={`Copy ${label}`}
      className={cn(
        "tap inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        state === "copied"
          ? "bg-success/15 text-success"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      {state === "copied" ? (
        <Check className="size-4" aria-hidden />
      ) : (
        <Copy className="size-4" aria-hidden />
      )}
      <span>{state === "copied" ? "Copied" : "Copy"}</span>
    </button>
  );

  return (
    <div>
      {oneLine ? (
        <>
          <span className="mb-1.5 block font-mono text-xs text-muted-foreground">{label}</span>
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card py-1 pl-4 pr-1">
            <code
              tabIndex={0}
              aria-label={label}
              className="min-w-0 flex-1 break-all font-mono text-xs leading-6 sm:text-sm"
            >
              {code}
            </code>
            {button}
          </div>
        </>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between gap-3 border-b border-border py-1 pl-4 pr-1">
            <span className="font-mono text-xs text-muted-foreground">{label}</span>
            {button}
          </div>
          <pre
            tabIndex={0}
            aria-label={label}
            className="break-words p-4 font-mono text-xs leading-6 sm:text-sm"
          >
            {code}
          </pre>
        </div>
      )}
      <p
        role="status"
        aria-live="polite"
        className={cn("text-xs", state === "blocked" ? "mt-1 text-destructive" : "sr-only")}
      >
        {state === "copied"
          ? `${label} copied`
          : state === "blocked"
            ? "Copy isn't available here. Select the text and copy it by hand."
            : ""}
      </p>
    </div>
  );
}
