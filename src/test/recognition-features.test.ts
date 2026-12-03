import { describe, expect, it } from "vitest";
import { magazineFeatures } from "@/data/recognition";

describe("Recognition interview features", () => {
  const reputation = magazineFeatures.find(f => f.outlet === "Reputation Intelligence");

  it("lists the Reputation Intelligence interview with its original article", () => {
    expect(reputation?.title).toBe("How Companies Using AI Will Most Stand Out as Trustworthy and Respected");
    expect(reputation?.kind).toBe("Interview");
    expect(reputation?.storyUrl).toBe("https://reputation.substack.com/p/how-companies-using-ai-will-most");
  });

  it("gives the Reputation Intelligence card its own portrait thumbnail", () => {
    expect(reputation?.cover).toBe("/__l5e/assets-v1/521d44fd-f9bf-4e17-970d-5f5453b75c78/harsh-verma-reputation-interview.jpg");
  });

  it("keeps every recognition entry thumbnail distinct", () => {
    const covers = magazineFeatures.map(f => f.cover);
    expect(new Set(covers).size).toBe(covers.length);
  });
});
