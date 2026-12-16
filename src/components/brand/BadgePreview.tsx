import { ShieldCheck } from "lucide-react";

export function BadgePreview({ product = "Acme", track = "Intermediate", score = 88 }: { product?: string; track?: string; score?: number }) {
  return <div className="flex aspect-[1.7] w-full max-w-md flex-col justify-between rounded-lg border border-border bg-card p-6" aria-label={`${product} ${track} badge, score ${score}%`}>
    <div className="flex items-start justify-between gap-3"><span className="font-mono text-xs text-muted-foreground">devproof / verified</span><ShieldCheck className="size-8 text-success" aria-hidden /></div>
    <div><p className="text-2xl font-semibold">{product}</p><p className="mt-1 text-sm text-muted-foreground">{track} · {score}%</p></div>
    <div className="flex justify-between border-t border-border pt-3 font-mono text-xs"><span>PROOF OF SKILL</span><span className="text-success">Verified ✓</span></div>
  </div>;
}