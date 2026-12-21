# SEO and design audit: LEAP Managed IT (leapmanagedit.com)

Checked 21 Dec 2026. Every address in the site's three sitemaps was read (239 pages), plus Google's own test of the homepage on a phone (PageSpeed Insights, Lighthouse 13.8) and four pages of the new site being built in the `/staging/` folder. This is the full list behind the email sent to info@leapmanagedit.com that day.

## 1. The new site in /staging/ (as it stood on 21 Dec 2026)

The live site runs a custom WordPress theme with Yoast SEO. The staging copy is a rebuild in Elementor (Hello Elementor theme) with new wording and a new `/indianapolis/` page.

| Staging page | Title | Meta description | Structured data | H1 headings |
|---|---|---|---|---|
| /staging/ | LEAP Managed IT Services Indianapolis – Managed IT Services for Indianapolis Businesses | none | image gallery only | 1 |
| /staging/indianapolis-it-services/managed-it-services/ | Managed IT – LEAP Managed IT Services Indianapolis | none | none | 9 |
| /staging/it-support-fishers/ | Fishers IT Support – LEAP Managed IT Services Indianapolis | none | none | 9 |
| /staging/indianapolis/ | Indianapolis – LEAP Managed IT Services Indianapolis | none | none | 9 |

- The live homepage carries FAQ, business (ProfessionalService with the Market Street address), organisation and breadcrumb markup. 14 live pages carry FAQ markup. None of the four staging pages has any of it.
- `/staging/resources/wassons-nursery/` returns 404, so that case study has no page in the new build yet.
- The staging pages have no `noindex` tag. `robots.txt` has `Disallow: /staging/`, which stops crawling but not listing, and the folder opens for anyone.
- The live homepage title starts with "IT Support Indianapolis"; the staging title does not.

## 2. Live site: main findings

### Case study pages
All eight share the title "Industries - LEAP Managed IT Services Indianapolis". Seven have no meta description. Each has a canonical tag pointing to an `/indy-tech-news/resources/...` address that only redirects (six back to the page itself, two to an old PDF or image). Each has about 180 words, nearly all of it menu and sidebar. No page in the sitemap links to them; the homepage links to `/resources/#...` instead.

| Page | H1 | Words | Canonical points to |
|---|---|---|---|
| /resources/case-study-tipton-utilities/ | Critical Infrastructure | 181 | /indy-tech-news/resources/case-study-tipton-utilities/ |
| /resources/first-united-methodist-church/ | Non-Profit | 180 | /indy-tech-news/resources/first-united-methodist-church/ |
| /resources/makuta-micro-molding/ | Manufacturing and Advanced Agriculture | 183 | /indy-tech-news/resources/makuta-micro-molding/ |
| /resources/westminster-village/ | Medical & Dental | 182 | /indy-tech-news/resources/westminster-village/ |
| /resources/wassons-nursery/ | Professional Service Companies | 182 | /indy-tech-news/resources/wassons-nursery/ |
| /resources/case-study-2/ | Service-Based Companies | 181 | /indy-tech-news/resources/case-study-2/ |
| /resources/local-government/ | Local Government | 181 | /indy-tech-news/resources/local-government/ |
| /resources/case-study/ | Financial Services | 181 | /indy-tech-news/resources/case-study/ |

### Blog posts blocked in robots.txt but listed in the sitemap (20)
Each still returns a normal page marked `index, follow`. Blocking in robots.txt does not remove a page from Google; it only stops Google reading it.

- /indy-tech-news/2025-indiana-local-government-conferences/
- /indy-tech-news/congratulations-class-of-2020-the-best-is-yet-to-come/
- /indy-tech-news/cyber-security-risk-management-indianapolis/
- /indy-tech-news/david-boudia-olympic-gold-medalist-joins-pivot-2020-quest-of-going-for-gold/
- /indy-tech-news/finding-the-right-financial-advisor-to-help-your-business-grow-and-prosper-a-specialist-who-understands-the-importance-of-seeing-the-whole-picture/
- /indy-tech-news/happy-holidays-form-leap-managed-it/
- /indy-tech-news/indianapolis-business-journal-cfo-of-the-year-event/
- /indy-tech-news/insights-from-pivot-indiana-2016/
- /indy-tech-news/join-cyber-experts-in-a-cyber-security-101-webinar/
- /indy-tech-news/join-us-indianapolis-for-a-cyber-security-101-webinar/
- /indy-tech-news/leap-into-your-future-join-us-at-our-career-open-house/
- /indy-tech-news/leap-managed-it-helps-companies-in-indianapolis-and-the-surrounding-areas-with-all-their-it-needs-being-ridiculously-helpful-is-our-top-priority/
- /indy-tech-news/leap-managed-services-provider-partners-for-givingtuesday/
- /indy-tech-news/leap-now-offers-paper-shredding-services/
- /indy-tech-news/mikes-favorite-tech-things-2022-it-indianapolis/
- /indy-tech-news/non-profit-change-management/
- /indy-tech-news/pivot-2016-heres-what-you-need-to-know-about-the-upcoming-conference/
- /indy-tech-news/pivot-2016-speakers-interview-with-jim-ittenbach-president-of-smari-research/
- /indy-tech-news/pivot-2017-speaker-spotlight-katie-simmermon-smari-research/
- /indy-tech-news/ridiculously-helpful-tech-leader-helps-you-perfect-your-elevator-pitch/

### Location pages
Only the homepage has address markup (10 West Market Street). `/it-support-fishers/`, `/it-support-muncie/`, `/it-support-fort-wayne/`, `/it-support-dayton/` and `/locations/` have none.

### Pages competing for the same search phrase
- `/indianapolis-it-outsourcing/` (last changed 2019, 173 words, no H1, no links to it) and `/indianapolis-it-services/it-outsourcing/`.
- Blog post `/indy-tech-news/managed-it-services/` (title "Managed IT Services Indianapolis", two H1s) and the service page `/indianapolis-it-services/managed-it-services/` (title "Managed IT Services - Leap Managed IT").
- Blog post `/indy-tech-news/it-support-indianapolis-how-to/` and the homepage both lead their titles with "IT Support Indianapolis".
- `/it-services/` (2024) and `/indianapolis-it-services/`.

### Other technical points
- Blog archive pages 2 and up (`/indy-tech-news/page/2/`, `/page/3/`) have a canonical tag pointing to page 1.
- `/internal-forms/` ("Protected: Internal Forms") is linked from every page and is marked `index, follow`.
- Not linked from any page in the sitemap: `/indianapolis-it-outsourcing/`, `/pivot/`, `/people/`, `/ai-readiness/`.
- Google's test of the homepage: eight links say only "Read More"; one "Expand" link is `javascript:void(0)`; heading levels skip; no `main` landmark. Scores on a phone: SEO 85, performance 81, accessibility 94, best practices 96. Google has no real-visitor speed data for the site.

### Homepage on a phone (design)
- FAQ questions break in the middle of words (the stylesheet sets `word-break: break-all` on `.faq-section` headers).
- The contact form has ten fields: first name, last name, email, company name, company street address, city, state, zip code, phone number and message, plus a reCAPTCHA.
- Google's test flags text contrast in 20 places, including white text on the teal panels (3.53:1).
- The first screen itself is sound: phone number, Contact Us button, menu and a clear headline.

## 3. Every page: title, description, heading

| Page | Title (length) | Description length | H1 | Words | Images without alt |
|---|---|---|---|---|---|
| / | IT Support Indianapolis - Managed IT Services Indianapolis (58) | 151 | Indianapolis IT Support & Managed IT Services Company | 1590 | 8/25 |
| /about/ | Leading Indianapolis IT Consulting Company - LEAP Managed IT (60) | 155 | About Us | 616 | 0/15 |
| /ai-readiness/ | AI Readiness - LEAP Managed IT Services Indianapolis (52) | none | Find Out if Your Organization Is Ready for AI | 394 | 5/12 |
| /contact-tech-support/ | Indiana Based Technical Support - We are here to help! (54) | 157 | Need Tech Support? | 216 | 0/3 |
| /indianapolis-ai-as-a-service/ | AI as a Service - LEAP Managed IT Services Indianapolis (55) | none | AI as a Service: Enterprise AI Power Without the Complexity | 1084 | 14/24 |
| /indianapolis-ai-consulting-services/ | Indianapolis AI Consulting & Services \| LEAP Managed IT (55) | 133 | Indianapolis AI Consulting Services by LEAP Managed IT | 2498 | 13/16 |
| /indianapolis-it-outsourcing/ | Indianapolis IT Outsourcing - LEAP Managed IT (45) | 230 | none | 173 | 0/2 |
| /indianapolis-it-services/ | Indianapolis IT Services - LEAP Managed IT (42) | 146 | Our Services | 677 | 0/10 |
| /indianapolis-it-services/cloud-services/ | Advanced Cloud Services for Secure and Efficient Data Management (64) | 165 | Ridiculously Convenient IT Solutions | 1337 | 0/3 |
| /indianapolis-it-services/cyber-security/ | Cybersecurity Solutions to Safeguard Your Indianapolis Business (63) | 115 | Ridiculously Secure IT Solutions | 909 | 0/7 |
| /indianapolis-it-services/help-desk/ | Efficient and Reliable Help Desk Services for Seamless IT Support (65) | 154 | Ridiculously Convenient Help Desk | 916 | 0/7 |
| /indianapolis-it-services/it-consulting/ | Top Rated IT Consulting Services in Indianapolis, IN (52) | 156 | Indianapolis's Top IT Consulting Firm | 1423 | 0/9 |
| /indianapolis-it-services/it-outsourcing/ | Tailored IT Outsourcing Services for Your Unique Business Needs (63) | 155 | Ridiculously Helpful IT Outsourcing | 1642 | 0/15 |
| /indianapolis-it-services/managed-it-services/ | Managed IT Services - Leap Managed IT (37) | 158 | Managed IT Services in Indianapolis | 1361 | 0/9 |
| /indianapolis-it-services/network-server-support/ | Computer Network Support Services for Indianapolis Organizations (64) | 157 | Ridiculously Helpful Network Server Support | 757 | 1/4 |
| /indianapolis-it-services/voip/ | VoIP Phone Services for Indianapolis based Organizations (56) | 100 | Ridiculously Useful VoIP | 918 | 0/12 |
| /indianapolis-managed-ai-services/ | Expert Indianapolis Managed AI Services (39) | 137 | Indianapolis Managed AI Services: Your Partner for AI Excellence | 1413 | 4/35 |
| /indianapolis-tech-events/ | Indianapolis Tech Events - LEAP Managed IT (42) | 198 | Our Events | 456 | 0/11 |
| /indy-tech-news/ | Indianapolis Tech News - IT Insights for Carmel, Fishers, & Indy (64) | 101 | Ridiculously Helpful Blog | 982 | 0/12 |
| /it-services/ | IT services - LEAP Managed IT Services Indianapolis (51) | 132 | Ridiculously Helpful IT Services | 806 | 6/23 |
| /it-support-dayton/ | IT Support Services Dayton, Vandalia, Huber Heights, Beavercreek (64) | 155 | IT Support Services in Dayton, OH \| Managed IT & Tech Support | 1524 | 0/29 |
| /it-support-fishers/ | Fishers IT Support - IT Consultants (35) | 133 | IT Support & Managed IT Services in Fishers & Carmel, IN | 1831 | 0/42 |
| /it-support-fort-wayne/ | IT Support in Fort Wayne: Top Tech Support for Businesses (57) | 139 | Managed IT Services & IT Support in Fort Wayne, IN | 1748 | 0/41 |
| /it-support-muncie/ | IT Support Services Muncie, Anderson, Pendleton, Marion, Portland (65) | 107 | Managed IT Services & IT Support in Muncie, IN | 1786 | 0/42 |
| /locations/ | Find Indiana Based IT Support Near Me (37) | 108 | Locations | 194 | 0/2 |
| /people/ | People - LEAP Managed IT Services Indianapolis (46) | none | About Us | 357 | 0/8 |
| /pivot/ | Pivot Page - LEAP Managed IT Services Indianapolis (50) | 193 | none | 284 | 3/5 |
| /secure-ai-platform/ | Secure Business Ready AI Platform (33) | 121 | Intelligent Automation That Transforms How You Work | 1422 | 38/51 |

## 4. Blog posts (202)

- Title longer than 60 characters: 93
- No meta description: 21
- More than one H1: 12

Posts with no meta description:

- /indy-tech-news/3-ways-hackers-are-getting-their-hands-on-your-company-data/
- /indy-tech-news/4-easy-steps-to-setting-up-your-byod-policy/
- /indy-tech-news/4-it-security-lessons-every-company-needs-to-learn/
- /indy-tech-news/5-cybersecurity-challenges-facing-local-municipalities/
- /indy-tech-news/can-sharesync-from-leap-managed-it-help/
- /indy-tech-news/how-dental-it-support-helps-dentists-improve-their-services/
- /indy-tech-news/how-to-find-the-best-dental-it-support-indianapolis-has-to-offer/
- /indy-tech-news/indianapolis-it-cybersecurity-and-it-support-center/
- /indy-tech-news/it-security-mistakes-you-dont-want-to-make/
- /indy-tech-news/it-support-indianapolis-how-to/
- /indy-tech-news/it-support-vs-cybersecurity-whats-the-difference/
- /indy-tech-news/kickball-pottery-and-the-pursuit-of-leadership/
- /indy-tech-news/michael-thomas-leap-managed-it-the-mid-size-advantage-evolving-at-light-speed/
- /indy-tech-news/new-standard-cost/
- /indy-tech-news/new-standard/
- /indy-tech-news/pivot-2016-heres-what-you-need-to-know-about-the-upcoming-conference/
- /indy-tech-news/prevent-ransomware-before-its-too-late/
- /indy-tech-news/reliable-it-solutions-for-retail-stores-in-downtown-indianapolis/
- /indy-tech-news/tech-talk-meet-the-presenters/
- /indy-tech-news/the-great-evolution/
- /indy-tech-news/the-new-standard-continued/

Posts with more than one H1:

- /indy-tech-news/5-it-trends-for-2026-is-your-company-prepared/
- /indy-tech-news/5-secrets-to-running-a-successful-dental-practice/
- /indy-tech-news/7-habits-of-highly-successful-people-leap-managed-it-leaders-in-it/
- /indy-tech-news/driving-productivity-with-sharesync/
- /indy-tech-news/it-solutions-partner-wasson-nursery/
- /indy-tech-news/managed-it-services/
- /indy-tech-news/meet-wasson-nursery/
- /indy-tech-news/network-vs-cyber-security-assessment/
- /indy-tech-news/staying-safe-in-the-cloud/
- /indy-tech-news/typing-tips-for-families-by-indianapolis-it-experts/
- /indy-tech-news/what-it-takes-to-be-a-great-leader-in-the-tech-world/
- /indy-tech-news/why-do-i-need-a-firewall-security-appliance/
