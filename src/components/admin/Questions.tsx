import { useState } from "react";
import { Plus, Trash2, Upload, ChevronDown } from "lucide-react";
import { demoQuestions, type QuestionDraft } from "@/lib/demo-data";
import { parseQuestionImport, requiredPool } from "@/lib/draft-rules";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function Questions({ compact = false }: { compact?: boolean }) {
  const [questions, setQuestions] = useState<QuestionDraft[]>(demoQuestions);
  const [errors, setErrors] = useState<string[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  function update(id: string, patch: Partial<QuestionDraft>) { setQuestions(prev => prev.map(q => q.id === id ? { ...q, ...patch } : q)); }
  async function importFile(file?: File) {
    if (!file) return;
    try {
      const result = parseQuestionImport(await file.text());
      const duplicates = result.questions.filter(q => questions.some(old => old.prompt.toLowerCase().trim() === q.prompt.toLowerCase().trim()));
      const problems = [...result.errors, ...duplicates.map(q => `Duplicate: ${q.prompt}`)]; setErrors(problems);
      if (problems.length === 0) { setQuestions(prev => [...prev, ...result.questions.map((q, i) => ({ ...q, id: `import-${Date.now()}-${i}` }))]); setNotice(`${result.questions.length} questions imported into this preview.`); }
    } catch { setErrors(["Could not read that file."]); }
  }
  return <>
    {!compact && <PageHeading eyebrow="Question bank" title="Questions" description="Review and edit your question pool." />}
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">{[["Foundations", 5], ["Intermediate", 8], ["Advanced", 10]].map(([track, count]) => <div className="border-b border-border py-4" key={track}><p className="text-sm text-muted-foreground">{track} · {count} per session</p><p className="mt-2 font-mono text-xl">{questions.filter(q => q.track === track).length}<span className="text-sm text-muted-foreground"> / {requiredPool(Number(count))} required</span></p></div>)}</div>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><Button variant="outline" onClick={() => { const id = `draft-${Date.now()}`; setQuestions(prev => [...prev, { id, prompt: "", options: ["", "", ""], correct: 0, explanation: "", track: "Foundations" }]); setExpanded(id); }}><Plus />Add question</Button>
      <label className="flex tap cursor-pointer items-center gap-2 rounded-md border border-input px-3 text-sm"><Upload className="size-4" aria-hidden />Import JSON<input aria-label="Import questions JSON" type="file" accept=".json,application/json" className="max-w-44 text-xs" onChange={e => void importFile(e.target.files?.[0])} /></label></div>
    <p className="mb-4 text-xs text-muted-foreground">JSON imports supported in this preview. CSV and Markdown await the platform import contract.</p>
    <div onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); void importFile(e.dataTransfer.files[0]); }}>
      {errors.length > 0 && <ul role="alert" className="mb-4 space-y-2 border-l-2 border-destructive bg-muted p-4 text-sm">{errors.map((e, i) => <li key={i}>{e}</li>)}</ul>}
      <ul className="divide-y divide-border border-y border-border">{questions.map((q, i) => <li key={q.id} className="py-4"><div className="flex items-center gap-3"><span className="font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, "0")}</span><Button variant="ghost" className="min-w-0 flex-1 justify-between text-left" aria-expanded={expanded === q.id} onClick={() => setExpanded(expanded === q.id ? null : q.id)}>{q.prompt || "New question"}<ChevronDown /></Button><Button variant="ghost" size="icon" aria-label={`Delete question ${i + 1}`} title="Delete question" onClick={() => setQuestions(prev => prev.filter(x => x.id !== q.id))}><Trash2 /></Button></div>
        {expanded === q.id && <div className="mt-4 space-y-4 pl-4 sm:pl-10"><label className="block text-sm">Question<Textarea className="mt-2" value={q.prompt} onChange={e => update(q.id, { prompt: e.target.value })} /></label>
          <fieldset><legend className="mb-2 text-sm">Answers · select the correct option</legend>{q.options.map((option, index) => <div key={index} className="mb-2 flex items-center gap-3"><label className="flex min-h-11 min-w-11 items-center justify-center"><input type="radio" name={`correct-${q.id}`} aria-label={`Option ${index + 1} is correct`} checked={q.correct === index} onChange={() => update(q.id, { correct: index })} className="size-5 accent-primary" /></label><Input aria-label={`Answer ${index + 1}`} value={option} onChange={e => update(q.id, { options: q.options.map((v, j) => j === index ? e.target.value : v) })} /></div>)}</fieldset>
          <label className="block text-sm">Explanation<Textarea className="mt-2" value={q.explanation} onChange={e => update(q.id, { explanation: e.target.value })} /></label>
          <label className="flex flex-wrap items-center gap-3 text-sm">Track<select className="tap rounded-md border border-input bg-background px-3" value={q.track} onChange={e => update(q.id, { track: e.target.value })}>{["Foundations", "Intermediate", "Advanced"].map(t => <option key={t}>{t}</option>)}</select></label>
        </div>}
      </li>)}</ul>
    </div><p role="status" className="mt-4 text-sm text-muted-foreground">{notice}</p>
  </>;
}