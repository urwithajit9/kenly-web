// Typed client for the public API, generated from kenly-platform's OpenAPI file.
// Regenerate with: npx openapi-typescript src/lib/api/openapi.json -o src/lib/api/schema.d.ts
import createClient from "openapi-fetch";
import { env } from "@/lib/env";
import type { components, paths } from "./schema";

export type Schemas = components["schemas"];
export type QuizMeta = Schemas["QuizMeta"];
export type VerifyResponse = Schemas["VerifyResponse"];
export type DirectoryEntry = Schemas["DirectoryEntry"];
export type BadgeWallResponse = Schemas["BadgeWallResponse"];
export type Recommendation = Schemas["Recommendation"];

export const api = createClient<paths>({ baseUrl: env.apiUrl });

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

/** Unwrap an openapi-fetch result: data, or a typed ApiError with the API's message. */
export async function unwrap<T>(
  p: Promise<{ data?: T; error?: unknown; response: Response }>,
): Promise<T> {
  let r: { data?: T; error?: unknown; response: Response };
  try {
    r = await p;
  } catch {
    throw new ApiError(0, "network", "Could not reach Kenly. Check your connection and try again.");
  }
  if (r.response.ok) return r.data as T;
  const err = (r.error as { error?: { code?: string; message?: string } } | undefined)?.error;
  throw new ApiError(
    r.response.status,
    err?.code ?? "error",
    err?.message ?? `Request failed (${r.response.status})`,
  );
}

/** Bearer header helper for session, manage and admin tokens. */
export const bearer = (token: string) => ({ headers: { authorization: `Bearer ${token}` } });
export type HostInfo = Schemas["HostInfo"];
