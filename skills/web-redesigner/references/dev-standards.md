# Developer standards

Code that ships fast, ranks, and works for everyone. These standards apply to hand-written code and to what you configure in a CMS or page builder.

## Contents
- 1. Architecture and markup
- 2. Responsive and mobile-first
- 3. Tablet specifics
- 4. CSS
- 5. JavaScript
- 6. Images, video, fonts
- 7. Accessibility (WCAG 2.2 AA)
- 8. Navigation and UX patterns
- 9. Analytics and consent
- 10. Security and hosting
- 11. CMS and page-builder guidance

## 1. Architecture and markup

- Semantic HTML5 landmarks: `<header>`, `<nav>`, `<main>` (one per page), `<section>` with headings, `<article>`, `<aside>`, `<footer>`.
- Exactly one `<h1>`. Headings follow the outline, never chosen for size.
- Use `<button>` for actions and `<a href>` for navigation. No clickable `<div>`s.
- Descriptive link text ("View roof repair services"), never "click here" or "read more" alone (if the design shows "Read more", add visually hidden context).
- `<html lang="en">` (correct language), `<meta charset>`, `<meta name="viewport" content="width=device-width, initial-scale=1">` (never disable zoom).
- `<title>`, meta description, canonical, Open Graph, favicon set, theme colour, in `<head>`, in a consistent order.
- Keep the DOM small (a few thousand nodes at most) and avoid deep nesting from page builders.
- Components and sections share class names and tokens, so the design system is real in code.
- File structure for prototypes: `index.html`, `/services/…`, `/locations/…`, `/assets/css`, `/assets/js`, `/assets/img`, `sitemap.xml`, `robots.txt`.

## 2. Responsive and mobile-first

- Write base styles for the smallest screen, then add `min-width` media queries (or container queries) as content needs. Breakpoints follow the content, with sensible anchors near 600, 768, 1024, 1280 and 1536 px.
- Test continuously at **320 or 360, 390, 430, 768, 820, 1024, 1280, 1440** px, plus landscape phones.
- No horizontal scroll at any width from 320 px up. Watch fixed widths, long words, tables, and embedded iframes (`max-width: 100%`, `overflow-wrap: anywhere` for long strings).
- Fluid type and spacing with `clamp()`; layouts with CSS Grid and Flexbox; `aspect-ratio` for media.
- Use `min-height: 100dvh` rather than `100vh` for full-height hero on mobile.
- Respect safe areas for notched devices: `padding-bottom: env(safe-area-inset-bottom)` on sticky bars.
- Touch: targets at least 44 by 44 px (WCAG 2.2 AA minimum is 24 by 24 CSS px, but 44 to 48 px is the practical standard) with at least 8 px between neighbours. No hover-only features; every hover reveal has a tap or focus equivalent. Use `@media (hover: hover)` for hover-only styling.
- Menus: the mobile menu is usable one-handed, closes on route change and Escape, traps focus while open, and returns focus after closing.
- Tables become cards or scroll within a labelled container on small screens.

## 3. Tablet specifics

Tablets are their own design target, not "a big phone" or "a small desktop".
- Design for 768 to 1024 px both orientations, and test 810/820/834 and 1024/1194 widths.
- Use the 8-column grid; two-column layouts commonly work best; keep CTAs and forms reachable with thumbs near the lower corners.
- Do not show desktop hover navigation; use tap-friendly menus and larger targets.
- Ensure split-screen and Stage Manager narrow widths still work (layout should flow at any width, not only at named breakpoints).
- Check that images and typography scale smoothly rather than jumping at the breakpoint.

## 4. CSS

- Design tokens as CSS custom properties (`--c-brand`, `--space-4`, `--step-2`, `--radius-m`). One source of truth; no hard-coded colours or pixel values in components.
- Use a naming convention (BEM-like or utility-light) and keep specificity low.
- Prefer logical properties (`margin-inline`, `padding-block`) for internationalisation.
- Layout with Grid for two-dimensional structure and Flexbox for one-dimensional rows. `gap` instead of margins between siblings.
- Use `:focus-visible` with a high-contrast outline; never remove focus indicators without a replacement.
- `@media (prefers-reduced-motion: reduce)` to disable non-essential animation. Consider `prefers-color-scheme` only if a dark theme is designed and tested.
- Critical CSS inline or a lean stylesheet (target under about 50 KB compressed); remove unused CSS.
- Avoid `!important`, avoid layout-thrashing animations, keep z-index in a small documented scale.
- Print stylesheet optional but nice for location pages and quotes.

## 5. JavaScript

- Progressive enhancement: the page, navigation, content and forms work without JS; JS improves them.
- Budget: aim for under about 150 to 200 KB of JavaScript compressed on key pages, and keep main-thread tasks under 50 ms.
- Use `defer` or modules; load non-critical scripts on idle or interaction; code-split by page.
- Avoid heavy carousels, parallax libraries, and multiple animation libraries. Native CSS (scroll-snap, `scroll-timeline`/IntersectionObserver for reveals) goes far.
- Use event delegation, passive listeners for scroll and touch, and `requestAnimationFrame` for visual updates.
- Guard against errors: a failing third-party script must not break the page or the form.
- No `alert()`, no auto-opening modals on arrival, no sticky popups covering content on mobile (search engines can penalise intrusive interstitials, and users hate them).

## 6. Images, video, fonts

**Images**
- Format: AVIF or WebP with fallback where needed; SVG for logos, icons, diagrams.
- `<img>` with `width`, `height`, `alt`, `srcset`, `sizes`, `decoding="async"`; `loading="lazy"` for below-the-fold images; the LCP image eager with `fetchpriority="high"`.
- Serve images at the size displayed (times 2 for high-DPI), compressed, with sensible file names (`roof-repair-carmel-crew.avif`).
- Art direction with `<picture>` when crops differ on mobile.

**Video**
- Prefer a poster image plus click-to-play; if background video, muted, looped, `playsinline`, short, compressed, lazy-loaded, with a poster and without blocking LCP.
- Facades for YouTube/Vimeo embeds (load the player on click).

**Fonts**
- Self-host WOFF2; subset; at most two families and a few weights (variable fonts help); `font-display: swap`; preload the critical files; fallback stack tuned with `size-adjust` to limit layout shift.

**Maps**
- Static image or lazy iframe behind a click; include a text address and link to directions.

## 7. Accessibility (WCAG 2.2 AA)

- Text contrast 4.5:1 (3:1 for large text and UI components). Test hover, focus, disabled and text on images.
- Full keyboard access, logical focus order, visible focus, skip link, no traps.
- Landmarks and headings for screen-reader navigation; `aria-label` on repeated landmarks (for example two `<nav>`s).
- Use ARIA only when native HTML cannot do the job. Correct patterns for accordions (`<details>` or button with `aria-expanded`), menus, tabs, dialogs.
- Alt text meaningful or empty for decoration; captions or transcripts for video; no flashing content over 3 times per second.
- Forms: see forms.md section 5. Errors identified in text. Consistent help and no unnecessary redundant entry (WCAG 2.2).
- Text resizes to 200% and reflows at 320 px without loss; honour user font-size settings (use `rem`).
- Do not use overlay "accessibility widgets" as a substitute for accessible code.
- Test with axe or Lighthouse, then manually with keyboard and a screen reader.

## 8. Navigation and UX patterns

- Clear labels in the user's vocabulary ("Roof repair", not "Solutions"). 5 to 7 top-level items; dropdowns only when each parent also has a real landing page (parents remain clickable).
- Search for sites with many pages; place it in the header or the menu.
- Show the user where they are: highlighted nav item, breadcrumbs, page titles.
- Every page ends with a next step. No dead ends.
- Phone and primary CTA visible without scrolling on any device.
- Consistent patterns: the same component looks and behaves the same everywhere.
- Fast feedback: loading states, disabled-while-submitting buttons, skeletons where appropriate.
- Cookie banners that are compact, equal-weight accept/decline, and do not cover the form or CTA.
- Plain, human error and empty-state copy.

## 9. Analytics and consent

- GA4 plus Tag Manager (or the platform's equivalent); events for form steps, submits, phone clicks, CTA clicks, scroll depth on long pages.
- Mark key events as conversions; verify with DebugView or Tag Assistant.
- Respect the consent mode and regional requirements; load tags only as consent allows.
- Search Console and Bing Webmaster Tools verified. Optional: heatmap and session recording for the first 30 days (check privacy implications and masking of form inputs).

## 10. Security and hosting

The essentials are below; the full rules, header values and checks are in [security.md](security.md).

- HTTPS only, HSTS, secure cookies; headers such as `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors`.
- Keep CMS, themes and plugins updated; remove unused plugins; limit admin users; enable 2FA; backups tested.
- Rate limiting and bot protection at the CDN/WAF.
- Use a CDN, caching rules (HTML short or revalidated, hashed assets long), Brotli compression.
- Uptime monitoring and error logging.

## 11. CMS and page-builder guidance

- Match the client's tool: WordPress with Elementor/Gutenberg/theme blocks, Webflow, Shopify, Wix, Squarespace, or custom.
- Create global styles first (colours, fonts, spacing) and reusable sections/templates before building pages.
- Prefer native blocks and lightweight themes over heavy multipurpose themes; avoid nested containers and dozens of widgets per section.
- Provide for each section: purpose, structure, content slots, responsive behaviour at three widths, and SEO fields (title, meta, schema, alt text).
- Use SEO plugins correctly (titles, canonicals, sitemap, schema), and turn off duplicate features across plugins.
- Cache, image optimisation and minification plugins should be configured and tested, not just installed.
- Document how the client edits each section without breaking the layout.
