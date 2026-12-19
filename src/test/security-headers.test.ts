import { describe, expect, it } from "vitest";
import { securityHeaders, withSecurityHeaders } from "@/lib/security-headers";

describe("security headers", () => {
  it("block framing everywhere except the iframe embed pages", () => {
    expect(securityHeaders("/app")["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(securityHeaders("/app")["x-frame-options"]).toBe("DENY");
    const embed = securityHeaders("/embed/kenly/docker");
    expect(embed["content-security-policy"]).toContain("frame-ancestors *");
    expect(embed["x-frame-options"]).toBeUndefined();
  });
  it("are added without replacing headers the app set", async () => {
    const res = withSecurityHeaders(
      new Response("x", { headers: { "referrer-policy": "no-referrer" } }),
      "/",
    );
    expect(res.headers.get("referrer-policy")).toBe("no-referrer");
    expect(res.headers.get("strict-transport-security")).toMatch(/max-age=31536000/);
    expect(await res.text()).toBe("x");
  });
});
