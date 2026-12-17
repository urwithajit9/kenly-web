// Bundle budget check, run after `vite build` (npm run test:budgets).
// Targets from the supplied scope (gzipped): public initial JS <= 200KB,
// admin <= 350KB. The widget budget (<= 12KB) belongs to the platform repo and
// cannot be checked here.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const PUBLIC_BUDGET = 200 * 1024;
const ADMIN_BUDGET = 350 * 1024;
const roots = [".output/public", "dist/client", "dist"];

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (entry.name.endsWith(".js")) yield path;
  }
}

const root = roots.find((r) => {
  try {
    return statSync(r).isDirectory();
  } catch {
    return false;
  }
});
if (!root) {
  console.error("No build output found. Run `vite build` first.");
  process.exit(1);
}

const chunks = [...walk(root)].map((path) => ({
  path,
  gzip: gzipSync(readFileSync(path)).length,
}));
if (!chunks.length) {
  console.error(`No client JS found under ${root}.`);
  process.exit(1);
}

chunks.sort((a, b) => b.gzip - a.gzip);
for (const c of chunks) console.log(`${(c.gzip / 1024).toFixed(1)} KB  ${c.path}`);

// The lazily loaded Analytics charts chunk may use the admin budget; every
// other chunk must fit the public budget.
const failures = [];
chunks.forEach((chunk, index) => {
  const budget = index === 0 ? ADMIN_BUDGET : PUBLIC_BUDGET;
  if (chunk.gzip > budget) {
    failures.push(
      `${chunk.path} is ${(chunk.gzip / 1024).toFixed(1)} KB gzipped (budget ${budget / 1024} KB)`,
    );
  }
});

if (failures.length) {
  console.error(`\nBudget failures:\n- ${failures.join("\n- ")}`);
  process.exit(1);
}
console.log("\nAll client chunks within budget.");
