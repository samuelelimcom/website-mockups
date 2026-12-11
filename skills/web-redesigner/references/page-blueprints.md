# Page blueprints

Each blueprint gives the section order, the job of every section, the form, and the SEO elements. Treat them as a skeleton: adapt copy and sections to the client, keep the logic. Every blueprint assumes the grid, spacing, and symmetry rules in design-principles.md.

## Contents
- Global header and footer
- Homepage
- Service page (and services hub)
- Landing page
- Location page (and locations hub)
- About page
- Contact page
- Blog index and post
- Thank-you page
- 404 page

## Global header and footer

**Header** (sticky, 64 to 72 px on mobile, not taller):
- Logo on the left, linked to home. Primary nav centred or right, 5 to 7 items maximum. One distinct CTA button ("Get a free quote") at the far right. Phone number as `tel:` link visible on desktop and as an icon button on mobile.
- Mobile: hamburger or bottom-sheet menu, big touch targets, the CTA and phone remain reachable.
- Skip-to-content link as the first focusable element.

**Footer** (the sitewide trust and SEO anchor):
- Four balanced columns on desktop (brand/NAP, services, locations or company, resources), stacked on mobile.
- NAP exactly as in Google Business Profile, hours, social links, licences/certifications, privacy and terms, sitemap link, copyright.
- A final slim CTA band above the footer on pages without their own closing CTA.

**Sticky mobile CTA bar** (optional but recommended for service-led sites): two equal buttons pinned at the bottom, "Call" and "Get quote", honouring the safe-area inset. Hide when the form is in view.

## Homepage

Goal: tell a new visitor in five seconds what, for whom, where, and the next step; route them to the right service or location.

1. **Hero**: H1 stating the outcome plus the service and place ("Reliable Roof Repair in Central Indiana"), one-sentence subhead, primary CTA, secondary CTA (call), real photo or short muted video, and a **short lead form** (3 to 4 fields) in a 50/50 split or centred stack on mobile. Trust line directly underneath (rating source, years, licence).
2. **Proof strip**: 4 equal logos or stats (certifications, review score from a real source, years in business, warranty). Real data only.
3. **Services overview**: 3 or 6 equal cards, each with icon, benefit-led title, one line, link. Cards link to service pages (internal linking).
4. **Why choose us / differentiators**: 3 or 4 points with specifics, not adjectives.
5. **How it works**: 3 steps (request → plan → done) as a symmetrical stepper. Good place for the signature creative moment.
6. **Service-area ZIP checker or interactive estimator**: lets visitors self-qualify, captures a lead (see forms.md).
7. **Testimonials and case studies**: 3 real testimonials with names and context; one case study with before/after.
8. **Locations**: map or grid of location cards linking to location pages.
9. **FAQ**: 5 to 8 real questions with answers; expandable.
10. **Closing CTA band**: restate the offer with the form or phone number.

SEO: title with brand + primary service + region; H1 as above; Organization/LocalBusiness + WebSite schema; internal links to all main services and locations.

## Service page

Goal: convince someone searching a specific service that this company is the right choice, and capture the enquiry.

1. **Hero**: H1 = service (+ place if relevant), benefit line, primary CTA, **service-specific quote form** at the side (desktop) or immediately below (mobile). Breadcrumbs above.
2. **Quick answer**: 2 to 3 sentences defining the service, who it is for, typical timeline and price guidance (or how pricing works).
3. **What's included / problems solved**: 3 or 6 equal feature cards.
4. **Process**: numbered steps.
5. **Proof**: relevant testimonials, gallery or before/after, certifications.
6. **Detail content**: types, materials, comparison table, cost factors, common mistakes. This is the depth competitors lack.
7. **Pricing or financing** (if applicable) with transparent ranges.
8. **FAQ** specific to the service.
9. **Related services and areas served**: internal links.
10. **Closing CTA** with the form repeated or a "Book a call" button.

Form: pre-select the service, ask for ZIP/city and contact details, one optional message field. Sticky mobile CTA.
SEO: unique title/H1, `Service` + `BreadcrumbList` (+ FAQ) schema, 800 to 1,500 words of useful copy as a guide (length follows need, not a target).

**Services hub**: grid of service cards with short descriptions linking to each service page, plus an intro paragraph and a quote form.

## Landing page (campaign, paid or email traffic)

Goal: one conversion. Remove every distraction.

1. **Minimal header**: logo and phone number only. No site navigation.
2. **Hero**: headline echoing the ad or email promise word for word, subhead with the offer, **the form above the fold** (short, or two-step), a trust badge row.
3. **Three benefits** with icons, equal columns.
4. **Social proof**: one strong testimonial and a rating or logo row.
5. **How it works** (3 steps) and what happens after submitting.
6. **Objection handling**: guarantee, pricing clarity, FAQ (3 to 4 items).
7. **Repeat CTA** with the same form (or button scrolling to it).
8. Footer: minimal, privacy and terms only.

Form: 3 to 5 fields, or two-step with the easy question first. Button copy is the offer ("Get my free estimate"). After submit go to a dedicated thank-you page for conversion tracking.
SEO: if the page is paid-only, set `noindex` or consolidate with a canonical to the organic equivalent, and avoid duplicating an organic page.
Match message to source: one landing page per ad group or offer.

## Location page

Goal: be the best answer for "service + place" and make local action easy.

1. **Hero**: H1 "Service in City, State", local photo, address + phone + hours snippet, primary CTA, **location-aware form** ("Request service in City", location prefilled and locked or defaulted).
2. **Local trust bar**: local reviews (real), years serving this area, local licence/insurance.
3. **Services available here**: cards linking to service pages, each with a local angle.
4. **Why locals choose us / about the local team**: names, photos, local knowledge.
5. **Areas served**: neighbourhoods and nearby towns as text links (and to nearby location pages).
6. **Local project gallery or case study** with place names.
7. **Map and directions**: embedded map (lazy-loaded facade), address, parking, hours, "Get directions".
8. **Local FAQ**: weather, permits, regulations, typical costs in this area.
9. **ZIP checker** (if service areas are irregular) and the **closing CTA**.

SEO: unique copy per location, `LocalBusiness` schema with geo and hours, NAP identical to Google Business Profile, links from the locations hub and the footer. See seo-playbook section 5.

**Locations hub**: map plus location cards (city, address, phone, hours, CTA), grouped by region.

## About page

Story and people: mission, founding story, team photos with roles, values, certifications, community involvement, timeline, and a CTA to contact. Real photos. Supports E-E-A-T.

## Contact page

1. H1 and a one-line promise ("We reply within 1 business day").
2. Two balanced columns: **full form** (name, email, phone, topic dropdown, message, preferred contact method) and **contact details** (phone, email, address, hours, map).
3. Per-location contact cards if multi-location.
4. FAQ about response times and what to prepare.

## Blog index and post

Index: featured post, category chips, grid of equal cards, pagination or load more (with real links), newsletter form. Post: H1, author and date, table of contents for long posts, answer-first intro, scannable body, inline CTA, related posts, author box, `Article` schema, comments or share only if useful.

## Thank-you page

Confirm what happens next and when ("We'll call you within 2 hours"), show the phone number, offer a helpful next step (download, guide, booking link), and fire the conversion event here. `noindex`. Never leave the user at a blank success screen.

## 404 page

Friendly message, search box, links to popular services and the homepage, phone number. Return a real 404 status.
