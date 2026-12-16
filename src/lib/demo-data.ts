export const demoQuizzes = [
  { tenant: "acme", slug: "env-mastery", product: "Acme", title: "Environment mastery", category: "Developer tools", description: "Put your environment configuration skills to the test: secrets, deployment and production defaults.", questions: 8, minutes: 6, track: "Intermediate", initials: "AC" },
  { tenant: "northstar", slug: "api-foundations", product: "Northstar", title: "API foundations", category: "APIs", description: "Explore HTTP semantics, resilient requests and the contracts behind reliable APIs.", questions: 5, minutes: 4, track: "Foundations", initials: "NS" },
  { tenant: "vector", slug: "query-performance", product: "Vector", title: "Query performance", category: "Data", description: "Indexes, query plans and the trade-offs that make data-intensive applications faster.", questions: 10, minutes: 8, track: "Advanced", initials: "V" },
  { tenant: "orbit", slug: "deployment-ready", product: "Orbit", title: "Deployment ready", category: "Infrastructure", description: "Test your release strategy, health checks and rollback decisions before shipping.", questions: 8, minutes: 6, track: "Intermediate", initials: "OR" },
];

export type DemoQuiz = typeof demoQuizzes[number];
export const demoLeads = [
  { name: "Jamie Park", email: "jamie@example.com", quiz: "Environment mastery", score: 88, origin: "docs.example.com", consentVersion: "v1.2", consentDate: "2026-10-29", track: "Intermediate" },
  { name: "Alex Chen", email: "alex@example.com", quiz: "API foundations", score: 100, origin: "example.com", consentVersion: "v1.2", consentDate: "2026-10-28", track: "Foundations" },
  { name: "Taylor Reed", email: "taylor@example.com", quiz: "Environment mastery", score: 63, origin: "docs.example.com", consentVersion: "v1.1", consentDate: "2026-10-27", track: "Intermediate" },
];

export type QuestionDraft = { id: string; prompt: string; options: string[]; correct: number; explanation: string; track: string };
export const demoQuestions: QuestionDraft[] = [
  { id: "q1", prompt: "Where should production API secrets be stored?", options: ["In source control", "In a secret manager", "In client-side configuration"], correct: 1, explanation: "A secret manager keeps credentials out of source control and browser bundles.", track: "Intermediate" },
  { id: "q2", prompt: "What should happen when a required environment variable is missing?", options: ["Fail with a clear error", "Continue silently", "Print every environment variable"], correct: 0, explanation: "Failing early prevents a misconfigured application from serving requests.", track: "Intermediate" },
  { id: "q3", prompt: "Which response signals a successful resource creation?", options: ["200", "201", "404"], correct: 1, explanation: "201 Created indicates that the request created a new resource.", track: "Foundations" },
];