import { type Insight, slugify } from "@/data/insights";
import { type Judging } from "@/data/media";
import { articleKeywords, articleSeoDescription, articleSeoImage } from "@/lib/article-seo";
import { SITE_URL, sourcePublicationDate } from "@/lib/seo";

const person = { "@type": "Person", "@id": `${SITE_URL}/#person`, name: "Harsh Verma", url: `${SITE_URL}/` };

/** Describe the local editorial page, not a copy of the publisher's article. */
export function articleJsonLd(article: Insight) {
  const url = `${SITE_URL}/insights/${article.slug}`;
  const date = sourcePublicationDate(article.date);
  const keywords = articleKeywords(article);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    url,
    headline: article.title,
    description: articleSeoDescription(article),
    image: articleSeoImage(article),
    inLanguage: "en",
    articleSection: article.topic,
    keywords: keywords.join(", "),
    about: keywords.slice(0, 3).map(name => ({ "@type": "Thing", name })),
    author: person,
    publisher: person,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    isPartOf: { "@id": `${SITE_URL}/insights#collection` },
    ...(date ? { datePublished: date } : {}),
    ...(article.href ? { isBasedOn: { "@type": "Article", url: article.href, publisher: { "@type": "Organization", name: article.pub } } } : {}),
    ...(article.sources?.length ? { citation: article.sources.map(source => source.href) } : {}),
  };
}

export function insightsJsonLd(articles: readonly Insight[]) {
  return {
    "@context": "https://schema.org", "@type": "CollectionPage",
    "@id": `${SITE_URL}/insights#collection`, url: `${SITE_URL}/insights`,
    name: "Harsh Verma Insights | Agentic AI & Cybersecurity Articles",
    description: "Articles and source-linked editorial insights on agentic AI, cybersecurity and engineering by Harsh Verma.",
    about: person, isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: { "@type": "ItemList", numberOfItems: articles.length,
      itemListElement: articles.map((article, index) => ({ "@type": "ListItem", position: index + 1, item: articleJsonLd(article) })),
    },
  };
}

export const judgingAnchor = (record: Judging) => `judging-${slugify(record.title)}`;

/** Portfolio role records are not awards won, employment or dated events. */
export function judgingJsonLd(records: readonly Judging[]) {
  return {
    "@context": "https://schema.org", "@type": "ItemList",
    "@id": `${SITE_URL}/speaking#judging`, name: "Harsh Verma — Judging, Mentorship & Review Roles",
    numberOfItems: records.length,
    itemListElement: records.map((record, index) => {
      const url = `${SITE_URL}/speaking#${judgingAnchor(record)}`;
      const sources = [...new Set([record.href, record.verifiedHref, ...(record.links?.map(link => link.href) ?? [])].filter((href): href is string => Boolean(href)))];
      return {
        "@type": "ListItem", position: index + 1,
        item: { "@type": "CreativeWork", "@id": url, url, name: record.title,
          description: `${record.role} · ${record.org}`, image: new URL(record.img, SITE_URL).href,
          author: person, isPartOf: { "@id": `${SITE_URL}/speaking#page` },
          about: [person, { "@type": "Organization", name: record.org }],
          ...(sources.length ? { citation: sources } : {}),
        },
      };
    }),
  };
}