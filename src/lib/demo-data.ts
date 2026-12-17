// Fixtures for the admin demo mode (no Supabase configured). Never shown when live.
export type DemoQuestion = {
  id: string;
  prompt: string;
  options: string[];
  correct: number;
  explanation: string;
  level: "Beginner" | "Expert" | "Master";
};

export const demoQuestions: DemoQuestion[] = [
  {
    id: "q1",
    prompt: "Where should production API secrets be stored?",
    options: ["In source control", "In a secret manager", "In client-side configuration"],
    correct: 1,
    explanation: "A secret manager keeps credentials out of source control and browser bundles.",
    level: "Expert",
  },
  {
    id: "q2",
    prompt: "What should happen when a required environment variable is missing?",
    options: ["Fail with a clear error", "Continue silently", "Print every environment variable"],
    correct: 0,
    explanation: "Failing early prevents a misconfigured application from serving requests.",
    level: "Expert",
  },
  {
    id: "q3",
    prompt: "Which file is meant to be committed so teammates know which variables exist?",
    options: [".env", ".env.example", ".env.local"],
    correct: 1,
    explanation: ".env.example lists variable names with safe placeholder values.",
    level: "Beginner",
  },
];

export const demoLeads = [
  {
    name: "Jamie Park",
    email: "jamie@example.com",
    score: 88,
    consentVersion: "2026-12-17",
    consentDate: "2026-12-15T10:00:00Z",
    track: "Expert",
  },
  {
    name: "Alex Chen",
    email: "alex@example.com",
    score: 100,
    consentVersion: "2026-12-17",
    consentDate: "2026-12-14T09:00:00Z",
    track: "Beginner",
  },
  {
    name: "Taylor Reed",
    email: "taylor@example.com",
    score: 63,
    consentVersion: "2026-11-02",
    consentDate: "2026-12-12T16:30:00Z",
    track: "Master",
  },
];
