import { createElement, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ExternalLink, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { env } from "@/lib/env";

let widgetPromise: Promise<void> | undefined;
function loadWidget() {
  if (customElements.get("devproof-quiz")) return Promise.resolve();
  if (!widgetPromise)
    widgetPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = env.widgetUrl;
      script.async = true;
      // widget.js is a small loader that pulls the versioned bundle, so wait for the element itself.
      script.onload = () => {
        customElements.whenDefined("devproof-quiz").then(() => resolve());
      };
      script.onerror = () => reject(new Error("Widget unavailable"));
      document.head.appendChild(script);
    }).catch((error) => {
      widgetPromise = undefined;
      throw error;
    });
  return widgetPromise;
}

export function WidgetLoader({
  tenant,
  quiz,
  framed = false,
}: {
  tenant: string;
  quiz: string;
  framed?: boolean;
}) {
  const [state, setState] = useState("loading");
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      if (active) setState("failed");
    }, 12000);
    loadWidget()
      .then(() => {
        if (active) {
          clearTimeout(timer);
          setState("ready");
        }
      })
      .catch(() => {
        if (active) {
          clearTimeout(timer);
          setState("failed");
        }
      });
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);
  useEffect(() => {
    if (!framed || state !== "ready") return;
    const target = container.current;
    let parentOrigin: string;
    try {
      parentOrigin = new URL(document.referrer).origin;
    } catch {
      return;
    }
    const forward = (event: Event) => {
      const detail = (event as CustomEvent).detail;
      // Forward only the documented completion fields, never tokens or personal data.
      const safe =
        event.type === "devproof:complete" && detail && typeof detail === "object"
          ? {
              scorePct: typeof detail.scorePct === "number" ? detail.scorePct : undefined,
              band: typeof detail.band === "string" ? detail.band : undefined,
              passed: typeof detail.passed === "boolean" ? detail.passed : undefined,
            }
          : undefined;
      window.parent.postMessage({ type: event.type, detail: safe }, parentOrigin);
    };
    const events = [
      "devproof:start",
      "devproof:answer",
      "devproof:complete",
      "devproof:cta-click",
      "devproof:badge",
    ];
    events.forEach((e) => target?.addEventListener(e, forward));
    return () => events.forEach((e) => target?.removeEventListener(e, forward));
  }, [framed, state]);
  return (
    <div ref={container} className="min-h-80">
      {state === "ready" ? (
        createElement("devproof-quiz", {
          quiz: `${tenant}/${quiz}`,
          mode: "page",
          theme: document.documentElement.dataset["theme"] ?? "auto",
          api: env.apiUrl,
          web: env.webUrl,
        })
      ) : (
        <div className="flex min-h-80 flex-col items-center justify-center gap-4 border-y border-border px-4 text-center">
          {state === "loading" ? (
            <p role="status" className="font-mono text-sm text-muted-foreground">
              Loading quiz…
            </p>
          ) : (
            <>
              <AlertCircle className="size-7 text-muted-foreground" aria-hidden />
              <h2 className="text-xl font-semibold">The quiz is currently unavailable</h2>
              <p className="max-w-md text-sm text-muted-foreground">
                The external quiz widget could not load. No quiz session has started.
              </p>
              <Button asChild variant="outline">
                <Link
                  to="/q/$tenant/$quiz"
                  params={{ tenant, quiz }}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open hosted quiz <ExternalLink />
                </Link>
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
