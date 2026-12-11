# Interactive forms

Forms are where the redesign earns money. A good form feels like a short, friendly conversation: it asks only what it needs, tells the visitor what happens next, and never makes them guess what went wrong.

## Contents
- 1. Pick the right form for the page
- 2. Field rules
- 3. Layout and microcopy
- 4. Validation and error handling
- 5. Accessibility
- 6. Mobile behaviour
- 7. Security and spam
- 8. Privacy and consent
- 9. Tracking and attribution
- 10. After submit
- 11. Using the starter code
- 12. Platform notes
- 13. Testing

## 1. Pick the right form for the page

| Form type | Best for | Fields | Notes |
|---|---|---|---|
| **Quick lead form** | Homepage hero, landing page, service sidebar | 3 to 4: name, phone or email, service/ZIP, optional message | Highest completion; ask for one contact method, not both, unless the business needs both |
| **Multi-step quote / estimator** | Services with variables (size, type, urgency) | 5 to 9 across 2 to 4 steps, easiest question first, contact details last | Progress indicator; each step on one screen; save progress on back |
| **ZIP / service-area checker** | Homepage, location pages, service pages | 1 field | Instant yes/no, then offers the quote form with the ZIP prefilled |
| **Location-aware request form** | Location pages | 4 to 5 | Location is prefilled, hidden or locked; shows local phone |
| **Booking / appointment** | Appointments, consultations | Date, time, service, contact | Embed the booking tool or build a slot picker; confirm by email and SMS (with consent) |
| **Full contact form** | Contact page | 5 to 7 incl. topic dropdown | Reply-time promise; map and details beside it |
| **Callback request** | Mobile sticky CTA | 2: name + phone | "Call me back in 5 minutes" if staffed |
| **Newsletter** | Footer, blog | 1 (email) | Single opt-in or double opt-in per policy; do not pop up instantly |
| **Quote calculator** | Pricing-led businesses | Sliders and selects | Show an instant range; capture contact to send the detailed estimate |
| **Job application / upload** | Careers | Structured | File type and size limits; virus scan server-side |

Rule of thumb: every extra field costs conversions. Include a field only if the business cannot respond well without it. Collect the rest on the call or in a follow-up.

Placement: above the fold on landing pages, beside the hero on homepage and service pages, repeated after proof near the bottom, and reachable in one tap on mobile.

## 2. Field rules

- **Labels** are visible and sit above the input (never placeholder-only; placeholders vanish and fail accessibility). Placeholders only show format examples.
- **Required** fields marked with an asterisk and explained once ("* required"), or mark optional ones as "(optional)" when most fields are required. Do not make everything required.
- Use the right `type` and hints so phones show the right keyboard and browsers autofill:
  - Name: `autocomplete="name"` (or `given-name` + `family-name` if needed). A single full-name field is shorter and works for most cultures.
  - Email: `type="email" autocomplete="email" inputmode="email"`
  - Phone: `type="tel" autocomplete="tel" inputmode="tel"`; accept any format and normalise on the server.
  - Postal code: `autocomplete="postal-code" inputmode="numeric"` (US) with a pattern suited to the country.
  - Address: `street-address`, `address-level2` (city), `address-level1` (state).
- Selects: for 5 or fewer options, use radio cards or segmented buttons (faster than a dropdown on mobile). More options: a `<select>`.
- Textarea: optional, labelled "Anything we should know?", 3 to 4 rows, auto-grow.
- Do not ask for passwords, payment details, or government IDs in lead forms.
- Do not use CAPTCHAs that make the user solve puzzles unless spam forces it; prefer invisible methods (section 7).
- Do not pre-tick consent boxes.

## 3. Layout and microcopy

- **Single column.** Two columns only for short pairs (first/last name, city/ZIP) on wide screens.
- Group related fields; use `<fieldset>` and `<legend>` for groups and radio sets.
- Heading above the form states the benefit ("Get your free quote in 2 minutes"). Subtext sets expectations ("No obligation. We reply within 1 business day.").
- **Button copy** is a verb phrase for the outcome: "Get my free quote", "Check availability", "Book my visit". Never "Submit". Full-width on mobile, minimum height 48 px.
- Micro-reassurance next to the button: privacy line ("We never share your details."), response time, or guarantee. Link to the privacy policy.
- Show a progress bar and "Step 2 of 3" for multi-step forms; label back/next clearly.
- Put the phone number near the form for people who prefer calling.

## 4. Validation and error handling

- **Validate on blur and on submit**, not on every keystroke (typing "a" should not scream "invalid email").
- Show errors **next to the field**, in text, with an icon, in colour that passes contrast. Messages say how to fix: "Enter an email like name@example.com", not "Invalid input".
- On failed submit, focus the first invalid field and announce a summary to screen readers.
- Keep entered data on error. Never clear the form.
- Inline success cues (a quiet check) are fine; avoid green-flooding the form.
- Server-side validation is mandatory. Client checks are a convenience, not security.
- Disable the submit button only while submitting (to stop double-sends), not before the form is valid, because disabled buttons give no explanation.
- Handle network failure: a clear message, retry, and a phone number fallback.

## 5. Accessibility

- Every control has a programmatic label (`<label for>` or `aria-label` where unavoidable).
- Errors are linked with `aria-describedby`, controls get `aria-invalid="true"`, and a polite live region announces step changes and submission results.
- Full keyboard operation: logical tab order, visible focus ring (at least 3:1 contrast), Enter submits, Space toggles checkboxes, no keyboard traps.
- Touch targets at least 44 px; adequate spacing between targets.
- Do not rely on colour alone. Do not use `autocomplete="off"` on personal data fields.
- Respect `prefers-reduced-motion` in step transitions.
- Test with a screen reader (VoiceOver on macOS/iOS) at least once.

## 6. Mobile behaviour

- Inputs at **16 px or larger** so iOS Safari does not zoom on focus.
- Use `inputmode` and `type` for correct keyboards; `enterkeyhint="next"` / `"done"`.
- Keep the primary button visible above the keyboard: avoid fixed elements that the keyboard covers; scroll the focused field into view.
- Sticky "Call / Get quote" bar on service-led sites; collapse it when the form is on screen.
- Prefer taps over typing: radio cards, steppers, date pickers with native inputs.
- Offer click-to-call (`tel:`) and, where relevant, WhatsApp or SMS links.

## 7. Security and spam

Client-side code can be bypassed, so the server must enforce everything. Site-wide rules (headers, email authentication, header injection) are in [security.md](security.md).

- Validate and sanitise every field on the server; limit lengths; reject unexpected fields.
- **Honeypot** field (hidden from humans and assistive tech) plus a **time check** (reject submissions faster than about 3 seconds after load) stop most basic bots.
- Add **rate limiting** per IP and per email or phone.
- If spam persists, use an invisible challenge (for example Cloudflare Turnstile or reCAPTCHA v3) rather than image puzzles.
- CSRF protection if the form posts to the same site with cookies; use POST, never GET, for submissions.
- Never expose secrets or API keys in client code; send the form to your own endpoint or a trusted form service.
- Do not put personal data in URLs or analytics events. Send `form_submit` with the form name and page only.
- File uploads: restrict types and sizes, rename files, scan, store outside the web root.
- Escape any user content in the notification email to prevent injection.
- Send the lead to two places (email and CRM or spreadsheet) so one failure does not lose it, and monitor for silent failures.

## 8. Privacy and consent

- Link to the privacy policy at the point of collection and say what you will do with the data.
- If the business will text or auto-dial the visitor, include explicit, unticked consent language with the required disclosures. These rules vary by country (for example TCPA in the US, GDPR/ePrivacy in the EU/UK, PIPEDA in Canada, Spam Act in Australia). Flag this for the client's legal review; do not invent legal text.
- Store and process only what is needed; set a retention period.
- Marketing opt-ins are separate from service enquiries.
- If you store attribution data (UTM values) in the browser, make sure it fits the site's consent banner policy.

## 9. Tracking and attribution

Plan events up front and name them consistently (GA4 / Tag Manager `dataLayer`):

- `form_view` (form scrolled into view), `form_start` (first interaction), `form_step` (step number), `form_error` (field name only), `form_submit` (success), `phone_click`, `zip_check` (result only).
- **Hidden fields** capture `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `gclid`, landing page, referrer, form name, and page URL, so the CRM shows where leads came from.
- Count conversions on a **thank-you page** or an event fired only after the server confirms success, not on button click.
- Use call tracking numbers with dynamic swapping if the client wants call attribution, keeping the true number in schema and footer.
- Review form analytics monthly: start-to-submit rate, step drop-off, field errors. Iterate on the worst step.

## 10. After submit

- Replace the form with a clear success message, or redirect to a thank-you page. Say what happens next and when.
- Move focus to the confirmation and announce it to assistive tech.
- Send an auto-reply email: confirmation, summary of what they sent, reply-time promise, phone number.
- Notify the team immediately (email, SMS, Slack, CRM task) with the full lead details and source.
- Provide an obvious phone fallback.

## 11. Using the starter code

Files in `assets/starter/`:

- `tokens.css`: design tokens (colour roles, type scale, spacing, radii), base reset, container and grid helpers, buttons, sticky CTA bar. Replace the token values with the brand's.
- `forms.css`: field, error, step, progress, radio-card and success styles.
- `forms.js`: dependency-free progressive enhancement. Handles inline validation, accessible error messages, multi-step navigation, ZIP checker, UTM/gclid capture into hidden fields, honeypot and time trap, double-submit protection, `dataLayer` events, and a `fetch` submit with a graceful fallback.
- `form-demo.html`: a working example of the three patterns (hero quick form, ZIP checker, multi-step estimator). Open it in a browser to see them.

Attributes the script reads:

| Attribute | On | Meaning |
|---|---|---|
| `data-form="name"` | `<form>` | Enables the script; the name goes into analytics events |
| `action="/api/lead"` or `data-endpoint` | `<form>` | Where to POST. If missing or `#`, the form runs in **demo mode** and only logs to the console |
| `data-thanks="/thank-you/"` | `<form>` | Redirect here on success instead of the inline message |
| `data-steps` | `<form>` | Multi-step mode; each `<fieldset data-step>` is one step |
| `data-zip-check` + `data-areas="46032,46033"` | container | ZIP checker with the list of served postal codes (exact match; adapt matching for other postcode formats) |
| `data-cta="/quote/"` or `data-cta="#form-id"` | ZIP checker container | Where the "Get your free quote" link goes; the ZIP is passed as `?zip=` or copied into an on-page field |
| `data-prefill="zip"` | input or select | Prefilled from the matching query-string parameter (`?zip=`, `?service=`) |
| `data-attr` | hidden input | Filled with attribution values by name (`utm_source`, `gclid`, and so on) |

Production wiring checklist: set the real endpoint, confirm the server validates and rate-limits, replace the sample ZIP list, replace the privacy link and consent copy, connect `dataLayer` events to Tag Manager/GA4, test the full path to the CRM and email, and remove any demo text.

## 12. Platform notes

- **WordPress**: Gravity Forms, WPForms, Fluent Forms, Contact Form 7, or Elementor Forms. Match the field rules and microcopy above, add the hidden attribution fields, and set success redirect to a thank-you page. Avoid loading form plugin assets on pages without forms.
- **Webflow**: native forms plus hidden fields via custom code; use redirect on success; connect to a CRM via Zapier/Make or native integrations.
- **Shopify**: contact form for enquiries; use apps for quote or booking forms; keep scripts lean.
- **Wix / Squarespace**: native forms; add custom code for attribution where the plan allows.
- **Static sites**: a form service (for example Netlify Forms, Formspree) or a small serverless function that validates, forwards to email/CRM, and rate-limits.
- **HubSpot / CRM embeds**: acceptable, but style them to the design system and check performance (they load extra scripts).
- Say clearly what each platform cannot do (for example custom multi-step logic) and offer the nearest alternative.

## 13. Testing

- Submit with valid data and confirm the lead arrives in every destination (email, CRM, sheet) with correct attribution.
- Submit empty, partly filled, wrong formats, and long text; check messages and focus.
- Keyboard-only run-through, then with VoiceOver.
- Test on a real phone: keyboard types, zoom behaviour, sticky bars, autofill.
- Test with JavaScript disabled (a normal POST should still work if the server supports it).
- Test spam traps: honeypot filled, instant submit, repeated submits.
- Test slow and offline networks.
- Confirm analytics events fire once, not twice, and the conversion counts on the thank-you page.
