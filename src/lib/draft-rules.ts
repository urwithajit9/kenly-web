import { z } from "zod";

const originOk = (o: string) => {
  try {
    const u = new URL(o);
    const local = u.hostname === "localhost" || u.hostname === "127.0.0.1";
    return (u.protocol === "https:" || (local && u.protocol === "http:")) && u.origin === o;
  } catch {
    return false;
  }
};

export const splitOrigins = (v: string) =>
  v
    .split(/\s*,\s*|\s*\n\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

export const productSchema = z.object({
  name: z.string().trim().min(1, "Enter a product name").max(120),
  target_url: z
    .string()
    .url("Enter a valid product URL")
    .refine((v) => v.startsWith("https://"), "Use an HTTPS URL"),
  domain: z
    .string()
    .trim()
    .toLowerCase()
    .refine((v) => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(v), "Enter a domain without a protocol or path"),
  brand_color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour like #4F46E5"),
  origins: z
    .string()
    .trim()
    .refine(
      (v) => splitOrigins(v).every(originOk),
      "Use origins like https://docs.example.com (no paths), separated by commas",
    ),
  quiz_title: z.string().trim().min(1, "Give your quiz a title").max(120),
  quiz_slug: z.string().regex(/^[a-z0-9][a-z0-9-]{1,62}$/, "Lowercase letters, digits and dashes"),
});
export type ProductForm = z.infer<typeof productSchema>;

export function requiredPool(sessionQuestions: number) {
  return sessionQuestions * 3;
}
export function canPublish(poolsOk: boolean, hasScoreZeroCta: boolean) {
  return poolsOk && hasScoreZeroCta;
}
export function canList(published: boolean, domainVerified: boolean) {
  return published && domainVerified;
}
/** After 30 serves, questions answered correctly by over 95% or under 20% need review. */
export function needsReview(served: number, correct: number) {
  if (served < 30) return false;
  const rate = correct / served;
  return rate > 0.95 || rate < 0.2;
}
