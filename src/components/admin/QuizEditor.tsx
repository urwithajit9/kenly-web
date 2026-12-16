import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "@tanstack/react-router";
import { Save, ExternalLink } from "lucide-react";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({ title: z.string().trim().min(1, "A title is required"), description: z.string().trim().min(1, "A description is required"), zeroCta: z.string().trim().min(1, "A score-0 CTA is required") });
export function QuizEditor() {
  const [notice, setNotice] = useState("");
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { title: "Environment mastery", description: "Test your environment configuration skills.", zeroCta: "Read the getting started guide" } });
  return <><PageHeading eyebrow="Acme / draft" title="Quiz editor" actions={<Button asChild variant="outline"><Link to="/q/$tenant/$quiz" params={{ tenant: "acme", quiz: "env-mastery" }}><ExternalLink />Preview</Link></Button>} />
    <form className="max-w-3xl space-y-6" onSubmit={form.handleSubmit(() => setNotice("Draft saved for this preview only."))}>
      <label className="block text-sm">Quiz title<Input {...form.register("title")} className="mt-2" />{form.formState.errors.title && <span role="alert" className="text-destructive">{form.formState.errors.title.message}</span>}</label>
      <label className="block text-sm">Description<Textarea {...form.register("description")} className="mt-2" />{form.formState.errors.description && <span role="alert" className="text-destructive">{form.formState.errors.description.message}</span>}</label>
      <div className="grid gap-5 border-y border-border py-6 sm:grid-cols-2"><label className="text-sm">Track<select className="tap mt-2 w-full rounded-md border border-input bg-background px-3"><option>Intermediate · 8 questions</option><option>Foundations · 5 questions</option><option>Advanced · 10 questions</option></select></label><div><p className="text-sm">Badge threshold</p><p className="mt-3 text-sm text-muted-foreground">Set by the platform; not available yet.</p></div></div>
      <h2 className="text-xl font-semibold">Score-band actions</h2><label className="block text-sm">Score-0 CTA<Input {...form.register("zeroCta")} className="mt-2" />{form.formState.errors.zeroCta && <span role="alert" className="text-destructive">{form.formState.errors.zeroCta.message}</span>}</label>
      <label className="block text-sm">CTA type<select className="tap mt-2 w-full rounded-md border border-input bg-background px-3"><option>Link</option><option>Command</option><option>Signup</option></select></label>
      <Button type="submit"><Save />Save preview draft</Button><p role="status" className="text-sm text-muted-foreground">{notice}</p>
    </form>
  </>;
}