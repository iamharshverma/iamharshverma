# Connect both portfolios as one person for Google

## What I found
- iamharshverma.com already names harshverma.me as the same person (sameAs in the Person data and a rel="me" link).
- harshverma.me has its own separate Person identity (`harshverma.me/#person`, Wikidata Q139827028) and shows no visible link back to iamharshverma.com. Google sees two people with the same name, not one confirmed person.

## Decide one "home" profile
Google merges identities best when one site is the main profile. Recommended: harshverma.me stays the main identity (it already holds Wikidata, ORCID, Scholar IDs); iamharshverma.com becomes the extended portfolio that points to it.

## Changes on iamharshverma.com (this project)
1. Person data on every page reuses the same identity id as harshverma.me (`https://www.harshverma.me/#person`) instead of a separate one, plus matching name, photo, job title and the same identifiers (Wikidata, ORCID, Google Scholar).
2. WebSite data says it is published by that same person and lists harshverma.me as a related site.
3. Visible "Official portfolio: harshverma.me" link in the footer and About page, marked rel="me".
4. Keep each page's canonical pointing at itself — never at the other domain (that would de-index pages here).
5. Regenerate sitemap, test that the shared identity id appears, push to GitHub when you say so.

## Changes you need on harshverma.me (separate site, I can't edit it)
- Add `https://www.iamharshverma.com/` to the Person `sameAs` list.
- Add a visible footer link to iamharshverma.com with rel="me".
- Optional: add iamharshverma.com to the Wikidata entry (property "official website" or "described at URL").
I'll give you a copy-paste snippet for these.

## Outside the code
- Verify both domains in Google Search Console, submit both sitemaps, request indexing of both homepages.
- Use identical name, headshot and title on LinkedIn, X, Forbes, GitHub, and list both sites there.
- Fix the root-domain DNS issue on iamharshverma.com so both `www` and bare domain resolve.
- Avoid copying long identical text between the sites; duplicate content makes Google pick one and hide the other.

## Technical details
- Edit `src/lib/seo.ts` person JSON-LD `@id` → shared id; add `identifier`/`sameAs` for Wikidata, ORCID, Scholar; update references using `${SITE_URL}/#person`.
- Footer component: add rel="me" link.
- Test in `src/test` asserting shared `@id` and sameAs.
