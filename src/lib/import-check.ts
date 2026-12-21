import { detectFormat, normaliseText, parseUpload, type UploadQuestion } from "@/lib/shared/upload";
import { findNearDuplicates, type NearDuplicate } from "@/lib/similarity";

export type ImportFormat = "json" | "csv" | "markdown";

export interface ImportIssue {
  row: number;
  message: string;
  /** How to fix it, in plain words. */
  fix: string;
}

export interface ImportCheck {
  format: ImportFormat;
  /** Questions the file appears to hold (parsed, valid or not). */
  found: number;
  /** Valid, not an exact copy of an active question: what Import will send. */
  ready: UploadQuestion[];
  /** Of the ready ones, how many update an existing question with the same id. */
  updates: number;
  issues: ImportIssue[];
  /** Exact copies of active questions (same text, different or no id): left out. */
  duplicates: { row: number; text: string }[];
  /** Worded almost the same as an active question: imported, but worth a look. */
  similar: NearDuplicate[];
  /** The file doesn't look like a question file at all (no level headings, no columns, no array). */
  notQuestions: boolean;
  byLevel: Record<"Beginner" | "Expert" | "Master", number>;
}

/** A plain-words fix for each validation message the parser can give. */
export function fixFor(message: string, format: ImportFormat): string {
  const m = message.toLowerCase();
  if (m.startsWith("level must be"))
    return format === "markdown"
      ? "Start the heading with [Beginner], [Expert] or [Master], e.g. ## [Beginner] my-id"
      : "Set level to Beginner, Expert or Master";
  if (m.includes("longer than 2000"))
    return format === "markdown"
      ? "Only the question goes under the heading. Text before the first ## heading is ignored; other headings start new questions."
      : "Shorten the question to under 2000 characters";
  if (m.includes("missing or shorter")) return "Write the question text (at least 5 characters)";
  if (m.includes("2 to 6 options"))
    return format === "markdown"
      ? "Give 2–6 options as lines starting with - [ ] or - [x]"
      : "Give 2–6 options";
  if (m.includes("exactly one"))
    return format === "markdown"
      ? "Mark exactly one option with - [x]"
      : "Set correct_index to one option";
  if (m.includes("correct_index")) return "correct_index counts from 0: the first option is 0";
  if (m.includes("options cannot be empty")) return "Remove empty options";
  if (m.includes("different from each other")) return "Make every option different";
  if (m.includes("topic")) return "Topics: up to 5, lowercase letters, digits and dashes";
  if (m.startsWith("duplicate of row")) return "Remove the repeated question from the file";
  if (m.includes("also used on row")) return "Give each question its own id";
  if (m.includes("at most")) return "Split the file: up to 500 questions per import";
  if (m.includes("could not parse") || m.includes("expected a json"))
    return "Check the file against the template for its format";
  return "See the template for this format";
}

/** Does the text look like a question file in this format at all? */
function looksLikeQuestions(text: string, format: ImportFormat): boolean {
  if (format === "markdown") return /^##\s*\[(beginner|expert|master)\]/im.test(text);
  if (format === "csv")
    return /^\s*[^\n]*\bquestion\b[^\n]*\blevel\b|^\s*[^\n]*\blevel\b[^\n]*\bquestion\b/i.test(
      text.split(/\r?\n/, 1)[0] ?? "",
    );
  return /^\s*[[{]/.test(text);
}

/** Everything the import dialog shows, worked out before anything is saved. */
export function checkImport(
  text: string,
  filename: string,
  pool: { question_text: string; external_id: string | null; status: string }[],
): ImportCheck {
  const format = detectFormat(filename, text);
  const empty = { Beginner: 0, Expert: 0, Master: 0 };
  if (!looksLikeQuestions(text, format)) {
    return {
      format,
      found: 0,
      ready: [],
      updates: 0,
      issues: [],
      duplicates: [],
      similar: [],
      notQuestions: true,
      byLevel: empty,
    };
  }
  const parsed = parseUpload(text, format);
  const active = pool.filter((q) => q.status === "active");
  const ids = new Set(active.map((q) => q.external_id).filter(Boolean) as string[]);
  const texts = new Map(active.map((q) => [normaliseText(q.question_text), q.external_id]));

  const ready: UploadQuestion[] = [];
  const duplicates: { row: number; text: string }[] = [];
  let updates = 0;
  parsed.questions.forEach((q, i) => {
    if (q.external_id && ids.has(q.external_id)) {
      updates++; // same id: this edits the existing question
      return void ready.push(q);
    }
    if (texts.has(normaliseText(q.question_text)))
      return void duplicates.push({ row: i + 1, text: q.question_text });
    ready.push(q);
  });
  const issues = parsed.errors.map((e) => ({
    row: e.row,
    message: e.message,
    fix: fixFor(e.message, format),
  }));
  const replacing = new Set(ready.map((q) => q.external_id).filter(Boolean));
  const similar = findNearDuplicates(
    ready.map((q) => q.question_text),
    active
      .filter((q) => !(q.external_id && replacing.has(q.external_id)))
      .map((q) => q.question_text),
  );
  const byLevel = { ...empty };
  for (const q of ready) byLevel[q.level]++;
  return {
    format,
    found: parsed.questions.length + parsed.errors.filter((e) => e.row > 0).length,
    ready,
    updates,
    issues,
    duplicates,
    similar,
    notQuestions: false,
    byLevel,
  };
}
