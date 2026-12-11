# SEO playbook for a redesign

A redesign touches everything search engines use to understand and rank a site: URLs, content, headings, links, speed and markup. Most traffic losses after a redesign come from avoidable mistakes, so protect first, then improve.

## Contents
- 1. Baseline and audit
- 2. Migration safety (URLs and redirects)
- 3. On-page SEO
- 4. Content that ranks and converts
- 5. Local SEO and location pages
- 6. Structured data
- 7. Technical SEO
- 8. Performance and Core Web Vitals
- 9. Authority and trust (E-E-A-T)
- 10. AI-search visibility
- 11. Post-launch monitoring

## 1. Baseline and audit

Before changing anything, capture:

- Full URL list from a crawl (Screaming Frog, Sitebulb, or a script) and from the sitemap, merged with Search Console "Pages" and Analytics landing-page data.
- For every URL: title, meta description, H1, canonical, status code, indexability, word count, internal links in and out, backlinks (Search Console Links report or a link tool).
- Top 20 to 50 pages by clicks, impressions and conversions: these are **protected pages**. Their URL, H1, primary topic and core copy should survive the redesign unless there is a documented reason.
- Top queries per protected page, and current average positions.
- Core Web Vitals field data (Search Console, CrUX) and Lighthouse lab results for the homepage and one page of each template.
- Conversion baseline: form submissions, calls, bookings, per page and per device.
- Existing structured data, robots.txt, sitemap, redirect rules, hreflang.

Save this as the "before" snapshot in the brief. Without it you cannot show improvement.

## 2. Migration safety (URLs and redirects)

- **Keep URLs the same wherever possible.** A new design does not require new URLs.
- When a URL must change, create a **1:1 redirect map**: old URL → closest equivalent new URL, using permanent redirects (301 or 308). Never send everything to the homepage; that is treated like a soft 404.
- Avoid redirect chains (A → B → C). Point each old URL straight to the final destination. Update internal links to the final URL so they do not rely on redirects.
- Preserve or consolidate: if two thin pages become one stronger page, redirect both to it.
- If the domain changes: use redirects at the server level, verify both properties in Search Console, use Change of Address, and keep old-domain redirects live for at least a year.
- **Staging**: block with HTTP auth (preferred) and `noindex`. At launch, remove the noindex and the auth. Checking this twice is not excessive.
- Keep the same canonical host (www vs non-www), HTTPS, and trailing-slash style, unless intentionally unifying them with redirects.
- Do not launch during the client's peak season unless the plan is rehearsed.

## 3. On-page SEO

Each indexable page needs:

- **One primary topic and search intent** mapped to it (avoid two pages competing for the same query). Keep a keyword-to-page table: URL, primary keyword, secondary terms, intent (informational, commercial, transactional, local), and the page's CTA.
- **Title tag**: roughly 50 to 60 characters, primary keyword near the front, benefit or brand at the end, unique per page. Search engines may rewrite it, so make the H1 consistent with it.
- **Meta description**: roughly 120 to 160 characters, a compelling summary with a reason to click and a soft CTA. It does not rank, but it affects clicks.
- **One H1** that states the page's topic in natural language and matches intent. H2s for main sections, H3s for sub-points. Do not skip levels for styling; style with CSS.
- **URL**: short, lowercase, hyphenated, descriptive (`/services/roof-repair/`, `/locations/indianapolis/`). No dates, IDs, or parameters in permanent pages.
- **Internal links**: from the homepage and hubs to key pages with descriptive anchors ("emergency roof repair"), between related services, and from blog posts to the money pages. Each important page within three clicks of the homepage. Breadcrumbs on deep pages.
- **Images**: descriptive file names, meaningful alt text, dimensions set, modern formats (see section 8).
- **Open Graph and Twitter card** tags with a branded share image.
- **Fresh, unique, useful copy**. Never duplicate text across pages.

## 4. Content that ranks and converts

- **Answer first**: state the answer or offer in the first screen of copy, then expand. This serves readers, featured snippets and AI summaries.
- **Scannable**: short paragraphs (2 to 4 lines), descriptive subheads, lists and tables where they clarify, bold sparingly for key terms.
- **Depth over length**: cover the questions a buyer asks (cost factors, process, timeline, warranties, who it is for, comparisons). Competitor gap analysis tells you what is missing.
- **FAQ sections** with real customer questions (from calls, emails, People Also Ask). Answer in 40 to 80 words, then link deeper.
- **Proof near claims**: reviews, case studies, certifications, before/after photos, numbers. Only real proof (see SKILL.md content honesty).
- **One clear CTA per section**, using the language the visitor uses.
- Plain language, reading level around grade 7 to 9 for consumer services, unless the audience is technical.
- Keep **E-E-A-T** signals visible: named authors or reviewers with credentials on advice content, about page with real people, physical address, licences.
- Do not stuff keywords. Use the primary term in the title, H1, first 100 words, one or two subheads, a URL, and naturally elsewhere.

## 5. Local SEO and location pages

Location pages earn local rankings when each is genuinely useful for that place.

Each location or service-area page needs unique, specific content:
- H1 with service + place ("Roof Repair in Carmel, Indiana").
- Local specifics: neighbourhoods served, common local problems or regulations, local project examples with photos, team members for that office, local reviews (real ones), directions and parking, hours.
- Name, Address, Phone exactly matching Google Business Profile and citations (NAP consistency).
- Embedded map and "Get directions" link; click-to-call; local form.
- Links to the relevant services and to nearby location pages.
- `LocalBusiness` (or a specific subtype) schema with address, geo, opening hours, phone, `sameAs` links.

Rules:
- One page per **real** location or meaningful service area. Do not generate dozens of near-identical pages that only swap the city name; these are doorway pages and can be demoted.
- For service-area businesses without a storefront, avoid fake addresses. Describe the area, show coverage, and link the Google Business Profile.
- Build a **locations hub** page listing all locations with links, and include location links in the footer.
- Add the Google Business Profile link, and embed or link to reviews where the platform's terms allow.

## 6. Structured data

Use JSON-LD, valid, and consistent with what users can see on the page. Validate with Google's Rich Results Test and the Schema Markup Validator.

| Page | Types |
|---|---|
| Sitewide | `Organization` (or `LocalBusiness`), `WebSite`, `BreadcrumbList` |
| Homepage | Organization/LocalBusiness with logo, `sameAs`, contact point |
| Service | `Service` (with `provider`, `areaServed`), `BreadcrumbList`, optionally `FAQPage` |
| Location | `LocalBusiness` subtype with `address`, `geo`, `openingHoursSpecification`, `telephone`, `hasMap` |
| Blog | `Article` with author and dates |
| Product | `Product` with `offers` (and `AggregateRating` only with real, visible reviews) |

Cautions:
- FAQ rich results are now shown only for a small set of authoritative sites, so markup is for semantics and AI understanding, not for guaranteed rich snippets. Mark up only FAQs visible on the page.
- Star ratings for a business's own `LocalBusiness`/`Organization` reviews are not eligible for rich results (self-serving). Never fabricate ratings.
- `HowTo` rich results are no longer shown; do not add it expecting visibility.
- Do not mark up content that is not on the page.

## 7. Technical SEO

- **Crawlability**: robots.txt allows important sections and assets (CSS, JS, images); XML sitemap lists only canonical, indexable, 200-status URLs; submit in Search Console.
- **Indexability**: correct `<link rel="canonical">` (self-referencing by default); `noindex` only on thank-you pages, internal search, and similar; no accidental noindex from staging.
- **Rendering**: indexable content in the initial HTML (server-rendered or static). If you must use client-side rendering for parts, make sure the content, links and titles appear without needing interaction.
- **Links**: real `<a href>` elements for navigation, not click handlers. Content inside accordions and tabs is fine if it is in the DOM on load.
- **Status codes**: 200 for live pages, 301 for moved, 404/410 for gone, a useful 404 page with search and key links, no soft 404s.
- **HTTPS everywhere**, HSTS once stable, no mixed content.
- **Mobile**: responsive design with the same content and structured data on mobile and desktop (mobile-first indexing). Viewport meta tag set.
- **International**: `hreflang` pairs with self-reference and reciprocal links if multiple languages or regions.
- **Pagination and filters**: crawlable pagination links; avoid indexing infinite parameter combinations (canonicalise or noindex filters).
- **Duplicates**: one canonical version of each page; consolidate www/non-www, http/https, trailing slash, and uppercase variants by redirect.
- **Log or crawl errors** monitored from week one.

## 8. Performance and Core Web Vitals

Targets (75th percentile, field data where possible):
- **LCP** 2.5 s or less. **INP** 200 ms or less. **CLS** 0.1 or less.

How:
- Identify the LCP element (usually the hero image or heading). Make it discoverable in HTML, not injected by JS, with `fetchpriority="high"`. Never lazy-load it.
- Images: AVIF or WebP with a JPEG/PNG fallback if needed, `srcset` and `sizes`, explicit `width` and `height` (or `aspect-ratio`), `loading="lazy"` below the fold, compressed (hero under about 200 KB at its display size where practical).
- CSS: inline critical CSS or keep a small stylesheet; avoid large frameworks you barely use.
- JS: ship little; defer non-critical scripts; no long tasks over 50 ms on interaction; avoid heavy sliders and page-builder bloat.
- Fonts: self-host, `font-display: swap` (or `optional`), preload the one or two critical files, subset to the needed glyphs.
- Third parties (chat, tag managers, heatmaps, review widgets, maps): load after interaction or idle, use facades for video and maps, audit each for its cost.
- Reserve space for embeds, ads, banners and late-loading components to prevent layout shift.
- Use a CDN, Brotli/gzip compression, long-lived caching for hashed assets, HTTP/2 or HTTP/3.

## 9. Authority and trust (E-E-A-T)

- About page with real people, credentials, history, and an address.
- Visible contact paths, privacy policy, terms, refund/warranty policy.
- Case studies and testimonials with specifics and permission.
- Media mentions, awards, memberships, certifications (verifiable).
- Author and reviewer bylines for advice content.
- Links earned from relevant, reputable sites: preserve existing ones by keeping or redirecting URLs.

## 10. AI-search visibility

AI assistants and search summaries favour clear, well-structured, attributable sources.
- Use explicit headings and direct answers; define terms; include concise "what, who, where, how much, how long" statements.
- Keep entity facts consistent everywhere (name, address, services, founding date, service areas).
- Use structured data and `sameAs` links for the organisation.
- Decide deliberately which crawlers to allow in robots.txt, according to the client's preference, and document that choice.
- Do not hide key facts in images or scripts.

## 11. Post-launch monitoring

| When | Check |
|---|---|
| Launch day | Noindex removed, robots.txt correct, sitemap submitted, redirect spot-check of top 50 URLs, forms and call tracking firing, analytics events verified |
| Week 1 | Search Console Coverage/Pages for spikes in errors or "Excluded", crawl for broken links and redirect chains, 404 report, form submissions vs baseline |
| Weeks 2 to 4 | Rankings and impressions for protected pages, CWV field data starting to appear, fix soft 404s, add redirects for missed URLs |
| Weeks 4 to 8 | Compare traffic, conversions and rankings to baseline; iterate on titles, CTAs and form copy; add content for gaps |

Expect some volatility for a few weeks. Large, sustained drops after two to four weeks signal a missed redirect, noindex, lost content or rendering problem. Diagnose in that order.
