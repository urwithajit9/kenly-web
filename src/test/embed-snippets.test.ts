import { describe, expect, it } from "vitest";
import { embedTools } from "@/lib/embed-snippets";

describe("embed guide snippets", () => {
  const tools = embedTools("kenly/docker", "acme");
  it("covers every docs tool in plan 6", () => {
    expect(tools.map((t) => t.id)).toEqual([
      "html",
      "react",
      "docusaurus",
      "astro",
      "vitepress",
      "mintlify",
      "link",
      "iframe",
    ]);
  });
  it("fills in the quiz and host everywhere", () => {
    for (const t of tools.filter((x) => x.id !== "iframe")) {
      const all = t.steps.map((s) => s.code).join("\n");
      expect(all, t.id).toContain("kenly/docker");
      if (!["iframe"].includes(t.id)) expect(all, t.id).toMatch(/acme/);
    }
  });
  it("links carry a return address", () => {
    expect(tools.find((t) => t.id === "link")!.steps[0]!.code).toBe(
      "https://kenly.dev/q/kenly/docker?host=acme&return=https%3A%2F%2Fdocs.example.com",
    );
  });
});
