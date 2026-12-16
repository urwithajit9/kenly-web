import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CopyCode({ code, label = "Code" }: { code: string; label?: string }) {
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("Copied");
    } catch {
      setStatus("Copy unavailable. Select the code to copy manually.");
    }
  }
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-1">
        <span className="font-mono text-xs text-muted-foreground">{label}</span>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Copy ${label}`}
          title={`Copy ${label}`}
          onClick={copy}
        >
          {status === "Copied" ? <Check /> : <Copy />}
        </Button>
      </div>
      <pre
        tabIndex={0}
        aria-label={label}
        className="break-words p-4 font-mono text-xs leading-6 sm:text-sm"
      >
        {code}
      </pre>
      <p role="status" className="px-4 text-xs text-muted-foreground">
        {status}
      </p>
    </div>
  );
}
