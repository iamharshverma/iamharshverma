import { describe, it, expect } from "vitest";
import { personJsonLd, PERSON_ID } from "@/lib/seo";
describe("shared person identity", () => {
  it("uses harshverma.me person id and links both portfolios", () => {
    const p = personJsonLd["@graph"][0] as { "@id": string; sameAs: string[] };
    expect(p["@id"]).toBe("https://www.harshverma.me/#person");
    expect(PERSON_ID).toBe(p["@id"]);
    expect(p.sameAs).toContain("https://www.harshverma.me/");
    expect(p.sameAs).toContain("https://www.iamharshverma.com/");
  });
});
