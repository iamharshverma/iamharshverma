import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { insights } from "@/data/insights";
import { judging } from "@/data/media";
import { articleJsonLd, insightsJsonLd, judgingJsonLd } from "@/lib/content-search";
import { SITE_URL } from "@/lib/seo";

describe("source-faithful search records", () => {
  it("lists every article and the judging host in the canonical sitemap", () => {
    const xml = readFileSync("public/sitemap.xml", "utf8");
    const urls = new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]));
    for (const article of insights) expect(urls.has(`${SITE_URL}/insights/${article.slug}`)).toBe(true);
    expect(urls.has(`${SITE_URL}/speaking`)).toBe(true);
  });
  it("retains the Forbes original and explicit November 30 publication date", () => {
    const article = insights.find(a => a.slug === "when-ai-agents-go-rogue-the-rise-of-machine-on-machine-cyberattacks");
    if (!article) throw new Error("Forbes article missing");
    const schema = articleJsonLd(article);
    expect(schema.datePublished).toBe("2026-11-30");
    expect(schema.isBasedOn?.url).toBe("https://www.forbes.com/councils/forbestechcouncil/2026/11/30/when-ai-agents-go-rogue-the-rise-of-machine-on-machine-cyberattacks/");
    expect(schema.mainEntityOfPage["@id"]).toBe(`${SITE_URL}/insights/${article.slug}`);
  });
  it("does not invent a publication day for year-only records", () => {
    const article = insights.find(a => a.date === "2021");
    if (!article) throw new Error("Year-only article missing");
    expect(articleJsonLd(article)).not.toHaveProperty("datePublished");
  });
  it("includes every article once in collection discovery", () => {
    const list = insightsJsonLd(insights).mainEntity;
    expect(list.numberOfItems).toBe(insights.length);
    expect(new Set(list.itemListElement.map(entry => entry.item.url)).size).toBe(insights.length);
  });
  it("includes BIG Awards profile and verification as sources, not an award won", () => {
    const list = judgingJsonLd(judging);
    const item = list.itemListElement.find(entry => entry.item.name === "2026 BIG Awards for Business Judge")?.item;
    if (!item) throw new Error("BIG Awards role missing");
    expect(item["@type"]).toBe("CreativeWork");
    expect(item.citation).toEqual(["https://judges.bintelligence.com/harsh-verma", "https://judges.bintelligence.com/verify/big-awards-for-business-2026/harsh-verma"]);
    expect(item).not.toHaveProperty("award");
    expect(item).not.toHaveProperty("startDate");
    expect(list.numberOfItems).toBe(judging.length);
    expect(new Set(list.itemListElement.map(entry => entry.item.url)).size).toBe(judging.length);
  });
});