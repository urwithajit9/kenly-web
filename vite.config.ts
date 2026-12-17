import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";

// SSR on Cloudflare Workers through nitro. src/server.ts wraps the TanStack Start entry.
export default defineConfig({
  server: { port: 8080 },
  plugins: [
    tsConfigPaths(),
    tanstackStart({ server: { entry: "server" } }),
    // Lighthouse in CI builds with NITRO_PRESET=node_server: same pages, a plain Node server that starts at once.
    nitro({ preset: process.env["NITRO_PRESET"] ?? "cloudflare_module" }),
    viteReact(),
    tailwindcss(),
  ],
});
