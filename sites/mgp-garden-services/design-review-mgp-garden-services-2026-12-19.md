# Design review: MGP Garden Services homepage (concept)

**Verdict:** Ready to build · All the findings below were fixed in this version. The open items are things only the owner can supply: real photos, suburbs served and business details.

Reviewed: the built homepage (`sites/mgp-garden-services`) at 390 × 844 (phone), 820 × 1180 (tablet) and 1440 × 900 (desktop), on 2026-12-19. That covers the hero and the three story chapters, services, recent work, Perth facts, how it works, all three form steps with their error and success states, and the footer. The figures are real measurements from the rendered page, not estimates from screenshots.
Assumed: the visitors are Perth homeowners, landlords and property managers on a phone. The key tasks are calling, or asking for a quote for one of the five services. Modules: local service business. No pricing, accounts or e-commerce.

Limits of this review: the full standard file (`references/design-standard.md`, 334 checks) was not in this session's copy of the skill. So this review used the checks the skill itself names (HOME-05, TXT-06, MOB-02, MOB-08, MOB-12, VIS-03, VIS-04, VIS-05, INT-04, INT-09, FORM-02, CRO-06, CRO-07, PSY-04, PSY-11), plus WCAG 2.2 AA contrast and target-size rules. This is not an accessibility certification.

## Findings (all fixed in this version)
| # | Problem and its effect on users | Where | Fix | Checks | Severity |
|---|---|---|---|---|---|
| 1 | White button text on the orange (#d9661f) measured 3.58:1, below 4.5:1, so the main buttons were hard to read in sun glare on a phone. | Every primary button, the header "Free quote" button and the dock | Action colour darkened to #b5501a (5.09:1), with hover #94410f | VIS-03 | Major |
| 2 | The header phone number, desktop nav links and footer links were 18 to 24 px tall, so they were easy to miss with a thumb. | Header, nav, footer | Minimum height of 44 px on each | INT-09 | Major |
| 3 | Labels, tags and the concept bar were 11.8 to 12.8 px. | Eyebrows, chapter numbers, Perth fact tags, form step labels, concept bar, 3D hint | Raised to 13 to 14 px; the inactive step labels darkened from 3.55:1 to over 4.5:1 | TXT-06, VIS-04 | Minor |
| 4 | The "Move across / Swipe sideways" hint stayed on screen over the story cards on phones while scrolling. | 3D stage | The hint hides once the story starts scrolling, or after the first touch | MOB-08 | Minor |
| 5 | Copy that promised more than is known: "a garden that still looks after itself", "one local team", "jobs that usually need three different people", "every week". | Hero, services intro, lawn card | Reworded to aspirational or general statements that make no unverified promise | CRO-06, PSY-04 | Minor |
| 6 | On desktop the 3D block ran off the right edge in the later chapters; on phones it sat low and the hero card covered its front edge. | Scroll story | Camera framing adjusted for each layout | MOB-12, HOME-05 | Minor |
| 7 | The page had no trust evidence of the business's own work. There are no reviews, by design, and no photos. | After services | Added a "Recent work" row of clearly labelled photo placeholders ("Photo to add"). Nothing is stock or invented. | CRO-06 | Minor |
| 8 | Cosmetic: the second form step was labelled "Property" (now "Garden"); a space was missing in the footer ("forMGP"); the phone number wrapped mid-number in step 1 (now kept on one line and tappable). | Form, footer, how it works | Fixed | (none) | Cosmetic |

## Missing from the design
None for a one-page concept. Hero, story, services, form steps 1 to 3, the error messages, the success screen and the footer were all present at phone and desktop width.

## What works
- The call to action is visible above the fold on every width: the hero buttons, plus a sticky Call / Free quote dock on phones and tablets (HOME-05, MOB-08: the body has bottom padding, so the dock does not hide content).
- There is one H1, the headings are in a logical order, nothing scrolls sideways at 390 px (MOB-02), and phone and desktop show the same content (MOB-12).
- The form has visible labels (FORM-02), inline errors on steps 1 and 3, a summary before sending and a clear success state (INT-04, PSY-11). It says plainly that it is a demo and sends nothing.
- Colour is never the only signal: chips change fill and weight, and the steps use both a bar and a label (VIS-05).
- Honesty: no ratings, reviews, testimonials, awards, prices, deadlines or invented facts (CRO-07, Appendix C). The concept notice and `noindex` are kept.
- The 3D scene loads only after the page has loaded, honours reduced motion and has a text label (`role="img"`).

## Early warnings for the build
- Contrast now measures 4.7:1 or better for every text pair on the page. Recheck this if the owner's own logo colours replace the palette.
- Inline phone and designer links inside sentences are smaller than 44 px. WCAG allows that for inline links, but a real site should keep the tap-to-call buttons as the main route.

## Needs your answer (owner)
- Real photos of recent jobs for the three placeholder tiles.
- Suburbs or areas served, and whether MGP does regular maintenance rounds as well as one-off jobs.
- ABN, and any licences or insurance the owner wants shown (none are claimed now).

## Not checked
- Needs a running product with people: screen-reader pass, keyboard-only pass on a real device, real form delivery and spam protection, analytics.
- Needs screens that do not exist: service pages, a contact page and a privacy page (the concept is home page only).
</content>
</invoke>
