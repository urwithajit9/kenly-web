import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(1, "Enter a product name"),
  url: z.string().url("Enter a valid product URL").refine(v => v.startsWith("https://"), "Use an HTTPS URL"),
  domain: z.string().trim().min(1, "Enter a domain").refine(v => /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(v), "Enter a domain without a protocol or path"),
  origins: z.string().trim().min(1, "Add an allowed origin").refine(v => v.split(/\s*,\s*|\n/).every(origin => { try { const u = new URL(origin); return u.protocol === "https:" && u.origin === origin; } catch { return false; } }), "Use HTTPS origins without paths, separated by commas"),
  zeroCta: z.string().trim().min(1, "A score-0 CTA is required"),
});

export function requiredPool(sessionQuestions: number) { return sessionQuestions * 3; }
export function canPublish(platformCheckPassed: boolean, scoreZeroCta: string) { return platformCheckPassed && scoreZeroCta.trim().length > 0; }
export function canList(domainVerified: boolean) { return domainVerified; }

export const questionSchema = z.object({
  prompt: z.string().trim().min(1), options: z.array(z.string().trim().min(1)).min(2),
  correct: z.number().int().min(0), explanation: z.string().trim().min(1), track: z.string().trim().min(1),
}).refine(q => q.correct < q.options.length, "Correct answer must match an option");

export function parseQuestionImport(text: string) {
  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { return { questions: [], errors: ["Invalid JSON. Upload an array of question objects."] }; }
  if (!Array.isArray(parsed)) return { questions: [], errors: ["Expected an array of questions."] };
  const questions: z.infer<typeof questionSchema>[] = [];
  const errors: string[] = [];
  const seen = new Set<string>();
  parsed.forEach((row, i) => {
    const result = questionSchema.safeParse(row);
    if (!result.success) { errors.push(`Row ${i + 1}: ${result.error.issues.map(e => e.message).join("; ")}`); return; }
    const key = result.data.prompt.toLowerCase().trim();
    if (seen.has(key)) { errors.push(`Row ${i + 1}: duplicate question`); return; }
    seen.add(key); questions.push(result.data);
  });
  return { questions, errors };
}