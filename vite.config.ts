import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig, loadEnv } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";

const LOCAL = /\b(localhost|127\.0\.0\.1|0\.0\.0\.0)\b/;

/** A Cloudflare build ships to kenly.dev, so it must not carry local URLs (for example from .env.local,
 *  which Vite also reads when building). Set KENLY_ALLOW_LOCAL_BUILD=1 to build one on purpose. */
function checkDeployEnv(mode: string) {
  if (process.env["KENLY_ALLOW_LOCAL_BUILD"] === "1") return;
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const local = ["VITE_API_URL", "VITE_WEB_URL", "VITE_WIDGET_URL", "VITE_SUPABASE_URL"].filter(
    (k) => LOCAL.test(env[k] ?? ""),
  );
  if (local.length) {
    throw new Error(
      `This build is for Cloudflare, but ${local.map((k) => `${k}=${env[k]}`).join(", ")} point at this machine ` +
        `(usually from .env.local). Export the production values first (docs: GUIDE.md section 7), ` +
        `or set KENLY_ALLOW_LOCAL_BUILD=1 if you really want a local build.`,
    );
  }
}

// SSR on Cloudflare Workers through nitro. src/server.ts wraps the TanStack Start entry.
export default defineConfig(({ command, mode }) => {
  const preset = process.env["NITRO_PRESET"] ?? "cloudflare_module";
  if (command === "build" && preset === "cloudflare_module") checkDeployEnv(mode);
  return {
    server: { port: 8080 },
    plugins: [
      tsConfigPaths(),
      tanstackStart({ server: { entry: "server" } }),
      // Lighthouse in CI builds with NITRO_PRESET=node_server: same pages, a plain Node server that starts at once.
      nitro({ preset }),
      viteReact(),
      tailwindcss(),
    ],
  };
});
