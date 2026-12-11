# QA and launch checklist

Report each item as **Pass / Fail / Not tested**, with evidence (screenshot, tool output, number) for anything that matters. "Not tested" is an honest answer. A silent skip is not.

## Contents
- A. Visual and responsive
- B. Content and conversion
- C. Forms
- D. SEO on-page
- E. SEO technical and migration
- F. Performance
- G. Accessibility
- H. Cross-browser and device
- I. Analytics
- J. Security
- K. Launch day
- L. Post-launch
- M. Report format

## A. Visual and responsive

- [ ] Reviewed at 320, 390, 430, 768, 820, 1024, 1280, 1440 and 1920 px, plus phone landscape
- [ ] No horizontal scroll, clipped text, or overlapping elements at any width
- [ ] Symmetry and balance audit passed (design-principles.md section 10)
- [ ] Spacing and type use tokens only; no stray one-off values
- [ ] Images sharp, correct crop ratios, no stretched or blurry assets
- [ ] Sticky header and mobile CTA bar behave and never cover content or the keyboard
- [ ] All hover, focus, active, disabled, loading, error and success states exist
- [ ] Print and dark-mode behaviour intentional (or explicitly out of scope)

## B. Content and conversion

- [ ] Each page's H1 and first screen answer: what, for whom, where, next step
- [ ] Primary CTA visible without scrolling on mobile and desktop
- [ ] Phone number clickable on mobile; address and hours present
- [ ] No placeholder or lorem text left, except marked `[CLIENT TO PROVIDE]` items (listed in handoff)
- [ ] No invented testimonials, ratings, awards, or statistics
- [ ] Trust signals present near the CTA
- [ ] Spelling, grammar, tone consistent with the brand voice
- [ ] Legal pages linked: privacy, terms, cookies, accessibility statement where required

## C. Forms

- [ ] Each key page has the planned form (homepage, service, landing, location, contact)
- [ ] Labels visible, correct types, `autocomplete`, `inputmode`
- [ ] Inline validation on blur, error messages helpful, focus moves to first error
- [ ] Multi-step: back/next, progress, data kept when going back
- [ ] ZIP checker handles valid, invalid, and out-of-area cases
- [ ] Honeypot and time trap work; server validates and rate-limits
- [ ] Success state or thank-you page; auto-reply and team notification delivered
- [ ] Lead appears in CRM/email with UTM, landing page, and form name
- [ ] Works with keyboard only, with VoiceOver, with JS disabled (basic POST), and on a real phone
- [ ] No double submissions; works on slow network and shows a useful failure message

## D. SEO on-page

- [ ] Unique title and meta description on every page; lengths sensible
- [ ] Exactly one H1; heading order logical
- [ ] Keyword-to-page map implemented, no cannibalisation
- [ ] Descriptive URLs; internal links with descriptive anchors; breadcrumbs on deep pages
- [ ] Image alt text and file names; width/height attributes
- [ ] Open Graph and Twitter tags with a share image
- [ ] Schema validates (Rich Results Test and Schema Markup Validator) and matches visible content
- [ ] Location pages have unique content, correct NAP, map, and `LocalBusiness` schema
- [ ] No duplicate or near-duplicate pages

## E. SEO technical and migration

- [ ] Protected pages' URLs, H1s and core content preserved (or changes documented)
- [ ] Redirect map implemented: 301 to closest match, no chains, no mass homepage redirects; top 50 old URLs tested
- [ ] `noindex` and authentication removed from production; `noindex` only on thank-you and similar pages
- [ ] robots.txt correct and does not block CSS, JS or key sections
- [ ] XML sitemap lists canonical 200 URLs only; submitted in Search Console
- [ ] Canonicals self-referencing and consistent with host/protocol/trailing slash
- [ ] Custom 404 returns a real 404 status
- [ ] HTTPS everywhere, no mixed content
- [ ] Hreflang correct if multiple languages/regions
- [ ] Broken-link crawl clean (internal and external)
- [ ] Indexable content present in the initial HTML (check "view source" or fetch without JS)

## F. Performance

Lab (Lighthouse or equivalent, mobile profile) on homepage and one page of each template; field data when available.
- [ ] LCP 2.5 s or less; INP 200 ms or less; CLS 0.1 or less (record values)
- [ ] Performance score target 90+ on mobile where feasible, or documented reasons
- [ ] LCP image not lazy-loaded, preloaded or high priority
- [ ] Images in modern formats, responsive, within byte budgets
- [ ] JS and CSS budgets met; no render-blocking third-party scripts
- [ ] Fonts self-hosted, preloaded, limited weights, no flash of invisible text
- [ ] Caching headers and compression verified
- [ ] No layout shift from banners, embeds, or late fonts

## G. Accessibility

- [ ] axe or Lighthouse accessibility pass with no critical issues
- [ ] Keyboard-only navigation of header, menus, forms, accordions, modals
- [ ] Visible focus on every interactive element; skip link works
- [ ] Contrast: all text and UI pairs at 4.5:1 / 3:1
- [ ] Alt text, labels, landmarks, headings verified; screen reader spot-check
- [ ] Zoom to 200% and 320 px reflow OK; reduced-motion honoured
- [ ] Touch targets at least 44 px

## H. Cross-browser and device

- [ ] Latest Chrome, Safari (macOS and iOS), Firefox, Edge
- [ ] Android Chrome on a mid-range device if available
- [ ] iPad portrait and landscape
- [ ] Safari form quirks (autofill, input zoom), sticky positioning, `100dvh` behaviour

## I. Analytics

- [ ] GA4 and Tag Manager firing once per event
- [ ] `form_start`, `form_step`, `form_submit`, `phone_click`, CTA events verified
- [ ] Conversions set up; thank-you page tracked
- [ ] Consent mode respected
- [ ] Search Console and Bing Webmaster verified for the new property

## J. Security

Run only against the client's own staging and production, with permission ([security.md](security.md) section 1).

- [ ] securityheaders.com and Mozilla Observatory grade A or better (or the gap is explained)
- [ ] SSL Labs grade A or better; certificate auto-renews
- [ ] HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and frame protection set at the server
- [ ] Content Security Policy in place (report-only is acceptable at launch, with a date to enforce); no violations on key pages
- [ ] Third-party script inventory complete; nothing unexplained loads; versioned CDN files use SRI
- [ ] No outdated libraries with known high or critical vulnerabilities (`npm audit` if npm is used)
- [ ] Exposed-file check returns 404/403: `/.git/`, `/.env`, `*.sql`, backup archives, `wp-config.php.bak`, `phpinfo.php`; directory listing off
- [ ] Error pages reveal no stack traces, server paths or versions
- [ ] Form endpoint rejects line breaks in header fields; notifications sent from the site's domain with visitor email in Reply-To
- [ ] No API keys or secrets in HTML, JavaScript or the repository
- [ ] CMS: every admin is a named person with 2FA; ex-staff and old agency accounts removed; core, theme and plugins updated; unused ones deleted
- [ ] WordPress: file editor disabled; XML-RPC blocked if unused; `/?author=1` and `/wp-json/wp/v2/users` do not reveal usernames; login attempts limited
- [ ] 2FA on registrar, DNS, host, CDN, tag manager, analytics and form service; registrar lock on
- [ ] SPF, DKIM and DMARC set for every service that sends mail as the domain; test lead lands in the inbox
- [ ] No personal data in URLs, analytics events, logs or the browser console; session recording masks form inputs
- [ ] Backups run off-server and a restore has been tested
- [ ] `/.well-known/security.txt` published with `Contact:` and `Expires:`

## K. Launch day

- [ ] Backup of the old site and database
- [ ] DNS/hosting changes planned with low TTL; rollback plan written
- [ ] Redirects live; spot-check 50 URLs
- [ ] Noindex/auth removed; robots.txt and sitemap live and submitted
- [ ] Old site, its admin login and database shut down (not left running on another URL or IP); staging deleted or kept behind auth
- [ ] DNS reviewed: records pointing at services the client no longer uses deleted
- [ ] Forms tested live with a real submission, delivery confirmed
- [ ] SSL valid; www/non-www and http/https redirect properly
- [ ] Monitoring and uptime alerts on
- [ ] Stakeholders told what changed and where to report problems

## L. Post-launch

Follow the 2/4/8-week plan in seo-playbook.md section 11. Compare traffic, rankings, conversions and CWV against the baseline snapshot, and list fixes. Review CSP reports and form-spam levels in the first month, and enforce the CSP once reports are clean.

## M. Report format

```
# QA report: <site>, <date>
Summary: X passed, Y failed, Z not tested. Blockers: <list or none>

| Area | Item | Result | Evidence / note |
|---|---|---|---|

Metrics: LCP __ s, INP __ ms, CLS __, Lighthouse mobile P/A/BP/SEO = __/__/__/__
Security: headers __, Observatory __, SSL Labs __, CSP enforced/report-only, DMARC policy __
Client must still do (security): ... (e.g. 2FA on accounts only they can reach)
Open issues (ranked by impact): ...
Not tested and why: ...
Client to provide: ... (placeholders)
```
