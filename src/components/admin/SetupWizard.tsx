import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, ArrowRight, Check, Circle } from "lucide-react";
import { productSchema, canPublish } from "@/lib/draft-rules";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CopyCode } from "@/components/ui/CopyCode";
import { Questions } from "./Questions";

const steps = ["Product", "Questions", "Integration", "Launch"];
export function SetupWizard() {
  const [step, setStep] = useState(0);
  const [saved, setSaved] = useState(false);
  const form = useForm<z.infer<typeof productSchema>>({ resolver: zodResolver(productSchema), defaultValues: { name: "Acme", url: "https://example.com", domain: "example.com", origins: "https://example.com", zeroCta: "Read the getting started guide" } });
  const values = form.watch();
  const previewAllowed = values.origins.split(/\s*,\s*|\n/).includes("https://devproof.dev");
  return <><PageHeading eyebrow="Workspace / onboarding" title="Set up your product" description="Prepare your quiz, integration and launch checklist." />
    <ol className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">{steps.map((s, i) => <li key={s} className={`flex items-center gap-3 border-b-2 py-4 ${i === step ? "border-primary text-accent-text" : "border-border text-muted-foreground"}`}><span className="font-mono text-sm">0{i + 1}</span><span className="text-sm font-medium">{s}</span></li>)}</ol>
    {step === 0 && <form onSubmit={form.handleSubmit(() => { setSaved(true); setStep(1); })} className="max-w-3xl space-y-6">
      <h2 className="text-xl font-semibold">Product details</h2><div className="grid gap-5 sm:grid-cols-2">{[["name", "Product name"], ["url", "Product URL"], ["domain", "Domain"], ["origins", "Allowed origins"]].map(([name, label]) => { const key = name as keyof z.infer<typeof productSchema>; return <label key={name} className="block text-sm">{label}<Input className="mt-2" {...form.register(key)} aria-invalid={!!form.formState.errors[key]} />{form.formState.errors[key] && <span role="alert" className="mt-1 block text-destructive">{form.formState.errors[key]?.message}</span>}</label>; })}</div>
      <div className="border-y border-border py-5"><h3 className="font-semibold">Brand</h3><div className="mt-4 flex flex-wrap items-center gap-5"><fieldset><legend className="mb-2 text-sm">Brand colour</legend><div className="flex gap-2"><Button type="button" size="icon" aria-label="Default brand accent" title="Default brand accent" aria-pressed className="bg-primary"><Check /></Button></div></fieldset><label className="text-sm">Logo<input type="file" accept="image/*" aria-label="Product logo" className="mt-2 block min-h-11 max-w-full text-sm" onChange={e => { if (e.target.files?.[0]) setSaved(true); }} /></label></div><p className="mt-3 text-xs text-muted-foreground">Brand uploads aren’t saved to a live product in this preview.</p></div>
      <label className="block text-sm">Score-0 CTA<Input className="mt-2" {...form.register("zeroCta")} />{form.formState.errors.zeroCta && <span role="alert" className="text-destructive">{form.formState.errors.zeroCta.message}</span>}</label>
      <p className="text-sm text-muted-foreground">Domain verification via DNS TXT or a meta tag is required before directory listing. Verification details become available when your product is connected.</p>
      <Button type="submit">Continue <ArrowRight /></Button>
    </form>}
    {step === 1 && <Questions compact />}
    {step === 2 && <div className="max-w-3xl space-y-6"><h2 className="text-xl font-semibold">Integration</h2><CopyCode code={'<script src="https://cdn.devproof.dev/widget.js" defer></script>\n<devproof-quiz quiz="acme/env-mastery" mode="modal" theme="auto"></devproof-quiz>'} label="Web component" /><CopyCode code={'import { DevProofQuiz } from "@devproof/react";\n<DevProofQuiz quiz="acme/env-mastery" mode="inline" />'} label="React integration" /><CopyCode code="https://devproof.dev/q/acme/env-mastery" label="Hosted link" />{!previewAllowed && <p role="alert" className="border-l-2 border-destructive bg-muted p-4 text-sm">The hosted preview origin https://devproof.dev is not in your allowed origins.</p>}<label className="block text-sm">Webhook URL<Input type="url" placeholder="https://example.com/webhooks/devproof" className="mt-2" /></label></div>}
    {step === 3 && <div className="max-w-3xl"><h2 className="text-xl font-semibold">Launch checklist</h2><ul className="mt-5 divide-y divide-border">{[[saved, "Product details prepared"], [!!values.zeroCta.trim(), "Score-0 CTA defined"], [false, "Question pools validated by platform"], [false, "Domain ownership verified"], [false, "Platform publish check passed"]].map(([done, text]) => <li key={String(text)} className="flex items-center gap-3 py-4">{done ? <Check className="size-5 text-success" /> : <Circle className="size-5 text-muted-foreground" />}<span className="text-sm">{String(text)}</span></li>)}</ul><label className="my-5 flex min-h-11 items-center gap-3 text-sm"><input className="size-5" type="checkbox" disabled />List in the directory (requires domain verification)</label><Button disabled={!canPublish(false, values.zeroCta)}>Publish quiz</Button><p className="mt-3 text-sm text-muted-foreground">Publishing remains locked until the platform validates this quiz.</p></div>}
    {step > 0 && <div className="mt-8 flex gap-3 border-t border-border pt-6"><Button variant="outline" onClick={() => setStep(step - 1)}><ArrowLeft />Back</Button>{step < 3 && <Button onClick={() => setStep(step + 1)}>Continue <ArrowRight /></Button>}</div>}
  </>;
}