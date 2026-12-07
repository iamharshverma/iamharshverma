import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { insights } from "@/data/insights";
import { Route as HomeRoute } from "@/routes/index";
import { homeProfileJsonLd, PERSON_ID, SITE_URL } from "@/lib/seo";
import { mediaDetails } from "@/data/knowledge";

const sitemap = readFileSync("public/sitemap.xml", "utf8");
const urls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => url);

describe("Public search discovery", () => {
  it("includes each public content route in the existing sitemap", () => {
    const routes = readdirSync("src/routes").filter(name => name.endsWith(".tsx") && !name.startsWith("__") && !name.includes("$"));
    for (const route of routes) {
      const path = route === "index.tsx" ? "/" : `/${route.replace(/\.index\.tsx$|\.tsx$/g, "")}`;
      expect(urls).toContain(`${SITE_URL}${path}`);
    }
  });

  it("includes every current article exactly once", () => {
    for (const article of insights) {
      expect(urls.filter(url => url === `${SITE_URL}/insights/${article.slug}`)).toHaveLength(1);
    }
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("includes every one of the 47 Media entries exactly once", () => {
    expect(mediaDetails).toHaveLength(47);
    expect(new Set(mediaDetails.map(item => item.slug)).size).toBe(47);
    for (const item of mediaDetails) {
      expect(urls.filter(url => url === `${SITE_URL}/media/${item.slug}`), item.title).toHaveLength(1);
    }
  });

  it("does not manufacture sitemap modification dates", () => {
    expect(sitemap).not.toContain("<lastmod>");
  });

  it("leads the homepage title with Harsh Verma and his principal AI/ML role", async () => {
    const head = await HomeRoute.options.head?.({} as never);
    expect(head?.meta).toContainEqual({ title: "Harsh Verma | Principal Software Engineer AI/ML" });
  });

  it("uses a concise name-first homepage search description", async () => {
    const head = await HomeRoute.options.head?.({} as never);
    expect(head?.meta).toContainEqual({
      name: "description",
      content: "Harsh Verma is a Principal Software Engineer at Palo Alto Networks working on AI, cybersecurity and agentic systems. Explore his keynotes, articles and media.",
    });
  });

  it("serves the exact Bing ownership verification tag", async () => {
    const head = await HomeRoute.options.head?.({} as never);
    expect(head?.meta).toContainEqual({
      name: "msvalidate.01",
      content: "654F28F241C4A368F62CA554C1BD4727",
    });
  });

  it("connects the homepage profile to the same cross-domain person", () => {
    expect(homeProfileJsonLd["@type"]).toBe("ProfilePage");
    expect(homeProfileJsonLd.url).toBe(`${SITE_URL}/`);
    expect(homeProfileJsonLd.mainEntity["@id"]).toBe(PERSON_ID);
    expect(homeProfileJsonLd.mainEntity["@type"]).toBe("Person");
    expect(homeProfileJsonLd.relatedLink).toBe("https://www.harshverma.me/");
  });
});
