import { isDemo } from "@/lib/env";
import { demoRepo } from "./demo";
import { liveRepo } from "./live";
import type { Repo } from "./types";

export const repo: Repo = isDemo ? demoRepo : liveRepo;
export type * from "./types";
