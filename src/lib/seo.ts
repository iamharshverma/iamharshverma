import { education, links, profile } from "@/data/profile";

export const SITE_URL = "https://www.iamharshverma.com";
export const HOME_TITLE = "Harsh Verma | Principal Software Engineer AI/ML";
export const HOME_DESCRIPTION = "Harsh Verma is a Principal Software Engineer at Palo Alto Networks working on AI, cybersecurity and agentic systems. Explore his keynotes, articles and media.";

/** Never turn a year or a month into an invented publication day. */
export function sourcePublicationDate(value: string): string | undefined {
  if (!/^(?:[A-Z][a-z]+ \d{1,2}, \d{4}|\d{4}-\d{2}-\d{2})$/.test(value)) return undefined;
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? undefined : new Date(timestamp).toISOString().slice(0, 10);
}

/** Harsh's other portfolio — same person, declared for search engines only. */
export const ALT_PORTFOLIO_URL = "https://www.harshverma.me/";
/** One shared Person identity across iamharshverma.com and harshverma.me so search engines merge both portfolios. */
export const PERSON_ID = "https://www.harshverma.me/#person";
export const PERSON_IDENTIFIERS = [
  "https://www.wikidata.org/wiki/Q139827028",
  "https://orcid.org/0000-0003-2134-2600",
  "https://scholar.google.com/citations?user=zSt9oRMAAAAJ",
  "https://www.imdb.com/name/nm18851523/",
];
/** Google Knowledge Graph entity id; declared as an identifier, not a profile link. */
export const KNOWLEDGE_GRAPH_ID = "/g/11njtn74r4";

export const canonical = (path: string) => {
  const href = `${SITE_URL}${path === "/" ? "/" : path}`;
  return {
    links: [{ rel: "canonical", href }],
    url: { property: "og:url", content: href },
  };
};

/** Describe only the articles visibly listed on a publisher collection page. */
export const publisherCollectionJsonLd = (
  path: string,
  name: string,
  description: string,
  articles: readonly { title: string; slug: string; href: string }[],
) => ({
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": `${SITE_URL}${path}#collection`,
  url: `${SITE_URL}${path}`,
  name,
  description,
  about: { "@id": PERSON_ID },
  isPartOf: { "@id": `${SITE_URL}/#website` },
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: articles.length,
    itemListElement: articles.map((article, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Article",
        headline: article.title,
        url: `${SITE_URL}/insights/${article.slug}`,
        sameAs: article.href,
        author: { "@id": PERSON_ID },
      },
    })),
  },
});

export const personRef = () => ({ "@type": "Person", "@id": PERSON_ID, name: "Harsh Verma", url: ALT_PORTFOLIO_URL });

export const homeProfileJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${SITE_URL}/#profilepage`,
  url: `${SITE_URL}/`,
  name: HOME_TITLE,
  isPartOf: { "@id": `${SITE_URL}/#website` },
  about: personRef(),
  mainEntity: personRef(),
  relatedLink: ALT_PORTFOLIO_URL,
};

export const personJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: "Harsh Verma",
      alternateName: ["Harsh Verma AI", "iamharshverma", "harshverma59"],
      description: "Principal Software Engineer at Palo Alto Networks working across AI, cybersecurity and agentic systems; speaker and author.",
      url: ALT_PORTFOLIO_URL,
      image: new URL(profile.portrait, SITE_URL).href,
      email: `mailto:${profile.email}`,
      jobTitle: profile.title,
      worksFor: { "@type": "Organization", name: "Palo Alto Networks", url: "https://www.paloaltonetworks.com" },
      address: { "@type": "PostalAddress", addressRegion: "CA", addressCountry: "US", addressLocality: "San Francisco Bay Area" },
      alumniOf: education.map(item => ({ "@type": "CollegeOrUniversity", name: item.school })),
      knowsAbout: ["Artificial Intelligence", "Agentic AI", "AI Security", "Machine Learning", "Cybersecurity", "Autonomous Agents", "Distributed Systems", "AI Governance"],
      memberOf: { "@type": "Organization", name: "Forbes Technology Council" },
      mainEntityOfPage: ALT_PORTFOLIO_URL,
      identifier: [
        { "@type": "PropertyValue", propertyID: "Wikidata", value: "Q139827028", url: PERSON_IDENTIFIERS[0] },
        { "@type": "PropertyValue", propertyID: "ORCID", value: "0000-0003-2134-2600", url: PERSON_IDENTIFIERS[1] },
        { "@type": "PropertyValue", propertyID: "GoogleScholar", value: "zSt9oRMAAAAJ", url: PERSON_IDENTIFIERS[2] },
        { "@type": "PropertyValue", propertyID: "IMDb", value: "nm18851523", url: PERSON_IDENTIFIERS[3] },
        { "@type": "PropertyValue", propertyID: "GoogleKnowledgeGraph", value: KNOWLEDGE_GRAPH_ID, url: `https://www.google.com/search?kgmid=${KNOWLEDGE_GRAPH_ID}` },
      ],
      sameAs: Array.from(new Set([ALT_PORTFOLIO_URL, SITE_URL + "/", ...PERSON_IDENTIFIERS, ...Object.values(links)])),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Harsh Verma",
      inLanguage: "en",
      publisher: { "@id": PERSON_ID },
      about: { "@id": PERSON_ID },
      relatedLink: ALT_PORTFOLIO_URL,
    },
  ],
};
