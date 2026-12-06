# Fix "Invalid object type for field mainEntity" (Profile page)

## What's wrong
Google requires a Profile page's `mainEntity` to be a Person (or Organization) with its type stated. Two pages break or risk this:

- **About page** — its `mainEntity` points to `https://www.iamharshverma.com/#person`, an identity that is defined nowhere on the site. Google sees an object with no type, which is exactly the reported error. This is the most likely cause.
- **Homepage** — `mainEntity` is only a reference (`{"@id": PERSON_ID}`) with no type. It works only if Google links it to the Person block in a separate script; stating the type directly removes that risk.
- The professional profile page (`/harsh-verma-ai-speaker`) is already correct (full Person object) and stays as is.

## Fix
1. Add one shared helper in the SEO library that returns a typed Person reference: `{"@type": "Person", "@id": PERSON_ID, name, url}` using the shared identity (harshverma.me `#person`), so both portfolios keep pointing at the same person.
2. Homepage ProfilePage: use that helper for `mainEntity` (and `about`). No visual change to the homepage.
3. About page: replace the wrong `iamharshverma.com/#person` reference with the same helper, and add the page's `@id`, name and `isPartOf` to match the homepage.
4. Update the existing search-discovery test to check that every ProfilePage `mainEntity` has `@type: "Person"` and the shared ID.
5. After you approve and the changes are pushed live, use Search Console "Validate fix" on the Profile page report (or I can check the live HTML and re-submit the sitemap).

## Technical details
- Files: `src/lib/seo.ts`, `src/routes/about.tsx`, `src/test/search-discovery.test.ts`.
- Verify in rendered HTML of `/` and `/about` that each ProfilePage JSON-LD has a typed Person `mainEntity`.
- Push to GitHub only when you say so.
