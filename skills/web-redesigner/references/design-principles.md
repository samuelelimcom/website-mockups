# Design principles for a symmetrical, logical, creative site

These rules make a layout look composed instead of assembled. They come from long-standing graphic design practice (Gestalt principles, grid systems, typographic scale, colour theory) and are all testable: you can point at a screen and say which rule a decision follows.

## Contents
- 1. Composition and symmetry
- 2. Grid and spacing
- 3. Visual hierarchy
- 4. Typography
- 5. Colour
- 6. Imagery, icons, illustration
- 7. Components and states
- 8. Motion
- 9. Creativity within the rules
- 10. Symmetry and balance audit

## 1. Composition and symmetry

Pick a strategy for each section and write it down.

- **Bilateral (mirror) symmetry**: content centred on a vertical axis. Centred hero, centred section headings, a row of equal cards. Feels stable, trustworthy, formal. This is the default for this skill.
- **Translational symmetry**: the same module repeated at equal intervals. Card grids, feature rows, logo strips. Creates rhythm.
- **Reflected alternation**: image left/text right, then swapped (zig-zag). Keeps long pages from feeling monotonous while remaining balanced.
- **Asymmetric balance**: a heavy element on one side offset by a lighter, larger-area element on the other (for example a large image against a compact text block). Use on purpose, never by accident, and keep the margins, baseline and spacing symmetrical so the page still feels ordered.
- **Radial symmetry**: elements arranged around a focal point. Rare on the web; use for a single decorative or infographic moment.

Practical rules:
- Section headings and intro paragraphs are centred or all left-aligned within a section; do not mix.
- Equal columns get equal widths and equal gutters; cards in a row get equal heights (grid `align-items: stretch`).
- Card counts of 2, 3, 4 or 6 sit evenly. For 5 items, use 3 + 2 centred, never a lonely orphan on the left.
- Top and bottom section padding match. Left and right page margins match.
- The primary CTA sits on the central axis in centred sections, or on the same edge as the headline in left-aligned sections.
- Optical balance beats mathematical balance: a heavy dark logo needs slightly more space than a light one; round shapes may overshoot edges slightly to look aligned.

## 2. Grid and spacing

- **Columns**: 12 on desktop (1200 to 1280 px content max, wider for backgrounds), 8 on tablet, 4 on mobile. Gutters 24 px desktop, 16 px mobile. Outer margins 24 px minimum on mobile.
- **Spacing scale**: multiples of 8 (4 for fine adjustments): 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. Tokens only, no one-off values.
- **Vertical rhythm**: section padding from the scale (for example 64 mobile, 96 desktop). Inside a section, related items sit closer than unrelated items (Gestalt proximity).
- **Alignment**: every element aligns to a column edge or the central axis. Stray offsets read as mistakes.
- **Proportion**: use simple ratios for image crops (1:1, 4:3, 3:2, 16:9) and apply them consistently. The golden ratio (about 1.618) or rule of thirds is a good guide for split layouts (for example 60/40 or 5/12 + 7/12) and focal points.

## 3. Visual hierarchy

Squint test: blur the screenshot. The eye should land on headline, then proof or key visual, then CTA, in that order.

Levers, strongest to weakest: size, contrast, colour, position (top and centre beat bottom corners), whitespace around an element, weight, shape. Use one or two levers per element, not all of them.

Reading patterns: long text pages follow the F-pattern (strong left edge, front-loaded lines); marketing pages with sparse content follow the Z-pattern (logo → CTA → headline → CTA). Place the key message and button on those paths.

One primary action per viewport. Secondary actions look quieter (outline or text link).

## 4. Typography

- At most **two families**: one for headings (character), one for body (legibility). A single variable family with strong weight contrast is often the most refined choice.
- **Modular scale** with a ratio such as 1.2 (minor third) for compact sites or 1.25 to 1.333 for editorial ones. Fluid sizes with `clamp()` so type scales smoothly between 360 and 1440 px.
- Body 16 to 18 px (never below 16), line height 1.5 to 1.7. Headings line height 1.1 to 1.3, tighter as they get bigger.
- **Line length** 45 to 75 characters for paragraphs. Constrain with `max-width: 65ch`.
- Left-align body copy. Centre only short text (headings, a sentence or two). Avoid justified text on the web.
- Contrast between heading and body should be clear: size ratio at least 1.5 between adjacent levels, and a weight difference when sizes are close.
- Use real italics and weights; do not fake them. Self-host fonts, subset them, load at most 2 to 3 weights.
- Sentence case for headings reads friendlier; all-caps only for short labels with added letter-spacing.

## 5. Colour

- **Roles**: neutral ink and background (about 60%), brand colour (about 30%), one **action accent** (about 10%) used only for buttons and key links. Semantic colours for success, warning, error, info.
- Harmony options: analogous (calm), complementary (energetic, good for CTA contrast), split-complementary (vivid but safer than complementary), triadic (playful). Choose from the Design DNA, not from taste alone.
- **Contrast**: text 4.5:1 minimum (3:1 for large text 24 px or 19 px bold), UI components and focus indicators 3:1. Check every pair, including text on images and on the accent colour.
- Never use colour as the only signal (add icon or text for errors and status).
- Define tints and shades (for example 50 to 900) so backgrounds, borders and hovers come from the same family.
- Dark sections: use for emphasis (one or two per page), keep the same type scale, and re-check contrast.
- Use gradients and shadows sparingly and consistently (one shadow style for elevation, one radius scale).

## 6. Imagery, icons, illustration

- Prefer real photography of the actual business, team, work and location. Stock only as a fallback, and with consistent treatment.
- **Art direction**: same colour grade, same crop ratio per component, same lighting feel. Faces and key subjects should sit near thirds lines; leave breathing room on the side where text overlays.
- Icons from one family with one stroke width and one corner style, sized on the 8 px grid. Icons support labels; they do not replace them.
- Illustration or pattern can carry the creative signature. Keep it simple enough to load fast (inline SVG).
- Every image has a job (show the result, build trust, explain a step). Remove images that do not.
- Alt text describes function and content; decorative images get `alt=""`.

## 7. Components and states

Define once, reuse everywhere: header (with sticky behaviour), nav and mobile menu, hero variants, buttons (primary, secondary, tertiary, sizes), cards (service, location, testimonial, blog), accordions (FAQ), tabs, badges, tables, breadcrumbs, forms, alerts, modals (rarely), footer, sticky mobile CTA bar.

Every interactive component needs: default, hover, focus-visible, active, disabled, loading, error, success. Buttons are at least 44 px tall on touch, with a clear verb label ("Get my free quote", not "Submit").

## 8. Motion

- Purpose: show cause and effect, guide attention, or add a small moment of delight. Never to slow the user down.
- Durations 150 to 300 ms for UI feedback, up to 500 to 700 ms for section reveals. Ease-out for entrances, ease-in for exits.
- Animate `transform` and `opacity` only (cheap on the GPU); avoid animating layout.
- Honour `prefers-reduced-motion: reduce` by removing non-essential movement.
- No autoplay audio. Autoplay video only if muted, short, lazy-loaded, and not the LCP element on mobile.
- Do not hide content behind scroll animations that fail without JavaScript.

## 9. Creativity within the rules

Creativity here means a distinctive, coherent idea, not noise. Give each page one **signature moment**, for example:

- A hero where the headline is set in an expressive display face against a calm symmetrical layout.
- A hand-drawn or geometric divider shape repeated between sections as a brand motif.
- A map or process diagram drawn as inline SVG that animates in once.
- A before/after slider, an interactive price estimator, or a service-area map that responds to the ZIP checker.
- A repeated shape language derived from the logo (arcs, hexagons, notches) used for image masks, buttons and dividers.

Test the idea: does it support the message, load fast, work on touch, and survive reduced motion? If any answer is no, simplify it.

Avoid the generic template look: default purple-to-blue gradients, floating blob shapes without meaning, identical three-icon rows on every page, stock handshake photos, tiny grey text on pastel backgrounds.

## 10. Symmetry and balance audit

Run before presenting. Mark each pass or fix.

- [ ] A visible central axis or consistent left edge in every section
- [ ] Equal gutters and equal column widths in each row
- [ ] Cards in a row have equal height; no orphaned last item
- [ ] Top and bottom section padding match; page margins left = right
- [ ] Zig-zag or alternating rows use identical image dimensions
- [ ] Every intentional asymmetry is counter-balanced and explained
- [ ] Spacing values all come from the scale; type sizes all from the type scale
- [ ] Only one primary CTA per viewport, on the reading path
- [ ] Squint test passes: headline, proof, button in that order
- [ ] Colour roles respected; accent used only for actions
- [ ] Mobile 390 and tablet 820 preserve the same order and balance (stacking keeps the logical sequence)
- [ ] One signature creative moment per page and it passes the reduced-motion and speed test
