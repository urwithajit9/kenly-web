import { describe, expect, it } from "vitest";
import { demoRepo } from "@/lib/repo/demo";
import { checkOffer, ctr, leadsCsv, type OfferDraft } from "@/lib/sponsors";
import { effectiveModules } from "@/lib/modules";

const draft: OfferDraft = {
  sponsor_id: "s1",
  title: "Secrets course",
  body: "",
  url: "https://academy.example.com/secrets",
  cta_label: "Learn more",
  topics: "Secrets, CI",
  tracks: [],
  bands: [],
  placements: ["result"],
  collect_leads: false,
};

describe("sponsored offers", () => {
  it("normalises a valid draft into the database shape", () => {
    const r = checkOffer(draft);
    expect(r.errors).toEqual({});
    expect(r.input).toMatchObject({ topics: ["secrets", "ci"], body: null, starts_at: null });
  });

  it("mirrors the database checks", () => {
    const r = checkOffer({
      ...draft,
      url: "http://x.example.com",
      title: "x",
      placements: [],
      topics: "a b c d e f g".split(" ").join(","),
    });
    expect(Object.keys(r.errors).sort()).toEqual(["placements", "title", "topics", "url"]);
    expect(r.input).toBeUndefined();
  });

  it("builds a quoted CSV of opt-ins", () => {
    expect(
      leadsCsv([
        {
          email: "a@x.com",
          created_at: "2026-12-15",
          offer: 'He said "hi"',
          consent_text: "Share, please",
        },
      ]),
    ).toBe(
      'email,created_at,offer,consent_text\n"a@x.com","2026-12-15","He said ""hi""","Share, please"',
    );
  });

  it("reports click rate only when there are impressions", () => {
    expect(ctr(0, 0)).toBe("–");
    expect(ctr(200, 9)).toBe("4.5%");
  });

  it("sponsors are not gated by a product, unlike leads and badges", () => {
    expect(effectiveModules(["leads"], { leads: true, badges: true, sponsors: true })).toEqual({
      leads: true,
      badges: false,
      sponsors: true,
    });
  });

  it("demo repo adds, pauses and deletes offers", async () => {
    const before = (await demoRepo.listOffers("t")).length;
    const o = await demoRepo.saveOffer(checkOffer(draft).input!);
    expect((await demoRepo.listOffers("t")).length).toBe(before + 1);
    await demoRepo.setOfferStatus(o.id, "paused");
    expect((await demoRepo.listOffers("t")).find((x) => x.id === o.id)?.status).toBe("paused");
    await expect(
      demoRepo.saveOffer({ ...checkOffer(draft).input!, url: "http://bad" }),
    ).rejects.toThrow(/https/);
    await demoRepo.deleteOffer(o.id);
    expect((await demoRepo.listOffers("t")).length).toBe(before);
  });
});
