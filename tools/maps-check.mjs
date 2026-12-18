#!/usr/bin/env node
// Opens a business's Google Maps link in a headless browser and reports what its listing shows.
// Usage: node tools/maps-check.mjs "<Google Maps link>" --name "<Business>" [--phone "<phone>"]
//        [--town "<Town>"] [--website "<their website>"]
// Prints ONE line of JSON. Never prints the page. Ratings and reviews are never read.
//   state: LISTINGS | NO_RESULTS | BLOCKED (captcha/consent: do not loop) | ERROR
//   match: strong (same name AND same phone or town; or same phone) | name_only | none
//   has_website: yes | possible | no | unknown     website: the listing's Website button target
//   website_is: own | social | none                same_site: true/false/null (vs --website)
//   closed, unclaimed, duplicates (listings with the same name and phone)
//   Profile details (of the chosen listing; added 18 Dec 2026): panel_loaded, temporarily_closed,
//   hours (yes/no/unknown), holiday (name of a holiday Google marks "Hours might differ", "" if it names
//   none, null if no such warning), photos (some/none/unknown), owner_photos (true/false/null),
//   owner_posts (true/false/null: a "From the owner" post is shown)
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = createRequire('/opt/node-tools/node_modules/')('playwright')); }

const argv = process.argv.slice(2);
const link = argv[0] || '';
const opt = k => { const i = argv.indexOf('--' + k); return i > 0 ? (argv[i + 1] || '') : ''; };
const want = { name: opt('name'), phone: opt('phone'), town: opt('town'), website: opt('website') };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const STOP = new Set(['llc', 'ltd', 'limited', 'inc', 'co', 'company', 'corp', 'pty', 'plc', 'llp', 'the', 'and', 'of']);
const toks = s => (s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/['’`]/g, '')
  .replace(/[^a-z0-9]+/g, ' ').split(' ').filter(t => t && !STOP.has(t));
const digits = s => (s || '').replace(/\D/g, '');
const host = u => { try { return new URL(/^https?:/.test(u) ? u : 'http://' + u).hostname.replace(/^www\./, '').toLowerCase(); } catch { return ''; } };
const SOCIAL = /(^|\.)(facebook|fb|instagram|linktr|yelp|twitter|x|linkedin|youtube|tiktok|yell|checkatrade|thumbtack|angi|homeadvisor|nextdoor|booksy|vagaro|google|g|business|goo|wa|whatsapp|messenger|bark|houzz|trustatrader|mybuilder|yellowpages|truelocal|hipages|tripadvisor|bbb|homestars|yellowpages|ohmy|kijiji|gumtree|craigslist|mapquest|manta|porch|alignable|foursquare)\.(com|org|ee|page|site|gl|me|co\.uk|com\.au|ca)$/;
function nameMatch(a, b) {
  const A = new Set(toks(a)), B = new Set(toks(b));
  if (!A.size || !B.size) return false;
  const inter = [...A].filter(t => B.has(t)).length;
  if (inter / new Set([...A, ...B]).size >= 0.6) return true;
  const small = A.size <= B.size ? A : B, big = A.size <= B.size ? B : A;
  return small.size >= 2 && [...small].every(t => big.has(t));
}
const phoneMatch = (a, b) => { const x = digits(a), y = digits(b); return x.length >= 9 && y.length >= 9 && x.slice(-9) === y.slice(-9); };
const townMatch = (town, text) => { const t = toks((town || '').split(',')[0]).join(' '); return !!t && toks(text).join(' ').includes(t); };

async function read(page) {
  return page.evaluate(() => {
    const clean = s => (s || '').replace(/\s+/g, ' ').trim();
    const cards = [...document.querySelectorAll('div[role="feed"] > div')].map(d => {
      const a = d.querySelector('a[href*="/maps/place/"]'); if (!a) return null;
      const w = d.querySelector('a[data-value="Website"]');
      const text = clean(d.innerText);
      const ph = text.match(/\+?\d[\d\s().-]{7,}\d/);
      return { name: a.getAttribute('aria-label'), href: a.getAttribute('href'), website: w ? w.getAttribute('href') : null,
               phone: ph ? ph[0] : null, text };
    }).filter(Boolean);
    if (cards.length) return { cards };
    const h1 = [...document.querySelectorAll('h1')].map(h => clean(h.innerText)).filter(t => t && t !== 'Results')[0];
    const site = document.querySelector('a[data-item-id="authority"]');
    const phone = document.querySelector('[data-item-id^="phone:"]');
    const addr = document.querySelector('[data-item-id="address"]');
    const body = clean(document.body.innerText);
    const main = document.querySelector('div[role="main"]') || document.body;
    const labels = [...main.querySelectorAll('[aria-label]')].map(e => clean(e.getAttribute('aria-label')));
    const btxt = [...main.querySelectorAll('button,a,div[role="button"]')].map(e => clean(e.innerText)).filter(Boolean);
    const mtxt = clean(main.innerText);
    const loaded = !!(site || phone || addr);
    const tempClosed = /temporarily closed/i.test(mtxt.slice(0, 1500));
    const hoursSeen = labels.some(l => /open hours/i.test(l)) || /(Open 24 hours|\bOpens? (soon|\d)|\bCloses? (soon|\d)|\bClosed ·|\bOpen ·)/.test(mtxt.slice(0, 1500));
    const differ = labels.filter(l => /hours might differ/i.test(l));
    const holiday = differ.length ? ((differ.map(l => (l.match(/\(([^)]+)\)/) || [])[1]).find(Boolean)) || '') : null;
    const photos = /Photos & videos/.test(mtxt) ? 'some' : /\bAdd a photo\b/.test(mtxt) ? 'none' : 'unknown';
    const chips = labels.includes('All') || btxt.includes('All');
    const ownerChip = labels.includes('By owner') || btxt.includes('By owner');
    const details = { panel_loaded: loaded, temporarily_closed: tempClosed,
      hours: hoursSeen ? 'yes' : (loaded && !tempClosed ? 'no' : 'unknown'), holiday,
      photos, owner_photos: photos === 'some' && chips ? ownerChip : null,
      owner_posts: /From the owner/.test(mtxt) ? true : (loaded ? false : null) };
    const claim = [...document.querySelectorAll('a,button')].some(e => /claim this business|own this business\?/i.test(e.innerText || e.getAttribute('aria-label') || ''))
      || !!document.querySelector('[data-item-id="merchant"]');
    if (h1 && (site || phone || addr)) return { place: { name: h1, website: site ? site.getAttribute('href') : null,
      phone: phone ? phone.getAttribute('data-item-id').replace(/^phone:(tel:)?/, '') : null,
      address: addr ? clean(addr.innerText).replace(/^[^A-Za-z0-9]+/, '') : '', unclaimed: claim, closed: /permanently closed/i.test(body.slice(0, 1500)), ...details } };
    return { cards: [], says: body.slice(0, 120) };
  });
}

const out = { ok: false, state: 'ERROR', match: 'none', has_website: 'unknown', website: null, website_is: 'none',
  same_site: null, listing_name: null, listing_phone: null, listing_address: null, closed: false, unclaimed: false, duplicates: 0, listings_seen: 0,
  panel_loaded: false, temporarily_closed: false, hours: 'unknown', holiday: null, photos: 'unknown', owner_photos: null, owner_posts: null };
if (!/^https:\/\/(www\.)?google\.[a-z.]+\/maps\//.test(link) || !want.name) {
  out.error = 'usage: maps-check.mjs "<Google Maps link>" --name "<Business>" [--phone ..] [--town ..] [--website ..]';
  console.log(JSON.stringify(out)); process.exit(0);
}
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
const browser = await chromium.launch(proxy ? { proxy: { server: proxy } } : {});
try {
  const ctx = await browser.newContext({ locale: 'en-US', viewport: { width: 1280, height: 900 } });
  await ctx.route(/\.(png|jpe?g|webp|gif|woff2?)(\?|$)|\/maps\/vt|\/kh\/|googleusercontent/, r => r.abort());
  const open = async url => {
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    if (/consent\.google|\/sorry\//.test(page.url())) { await page.close(); return 'BLOCKED'; }
    await page.waitForSelector('div[role="feed"], h1.DUwDvf, [data-item-id="authority"], [data-item-id^="phone:"]', { timeout: 15000 }).catch(() => {});
    await sleep(1500);
    if (/\/sorry\//.test(page.url())) { await page.close(); return 'BLOCKED'; }
    // scroll the place panel once so sections further down (photos, owner posts) are loaded
    if (await page.$('h1.DUwDvf, [data-item-id="authority"], [data-item-id^="phone:"]') && !(await page.$('div[role="feed"]'))) {
      await page.evaluate(() => { for (const d of document.querySelectorAll('div[role="main"] div')) if (d.scrollHeight > d.clientHeight + 50 && /(auto|scroll)/.test(getComputedStyle(d).overflowY)) d.scrollTop = d.scrollHeight; }).catch(() => {});
      await sleep(1200);
    }
    const d = await read(page); await page.close(); return d;
  };
  const first = await open(link);
  if (first === 'BLOCKED') { out.state = 'BLOCKED'; }
  else {
    let places = [];
    if (first.place) places = [first.place];
    else {
      // look inside the listings whose name or phone fits (at most 3) to read address and claim status
      const fit = first.cards.filter(c => nameMatch(c.name, want.name) || phoneMatch(c.phone, want.phone)).slice(0, 3);
      for (const c of fit) {
        const d = await open(c.href).catch(() => null);
        if (d && d !== 'BLOCKED' && d.place) places.push({ ...d.place, website: d.place.website || c.website, phone: d.place.phone || c.phone, closed: d.place.closed || /permanently closed/i.test(c.text) });
        else places.push({ name: c.name, website: c.website, phone: c.phone, address: '', unclaimed: false, closed: /permanently closed/i.test(c.text),
          panel_loaded: false, temporarily_closed: /temporarily closed/i.test(c.text), hours: 'unknown', holiday: null, photos: 'unknown', owner_photos: null, owner_posts: null });
      }
      out.listings_seen = first.cards.length;
    }
    out.ok = true;
    out.state = (places.length || (first.cards || []).length) ? 'LISTINGS' : 'NO_RESULTS';
    const scored = places.map(p => {
      const n = nameMatch(p.name, want.name), ph = phoneMatch(p.phone, want.phone), tw = townMatch(want.town, p.address);
      const ws = !!want.website && !!p.website && host(want.website) === host(p.website);
      return { ...p, level: ph || ws || (n && tw) ? 2 : n ? 1 : 0, ph };
    }).filter(p => p.level > 0).sort((a, b) => b.level - a.level || (b.website ? 1 : 0) - (a.website ? 1 : 0));
    if (scored.length) {
      const best = scored[0];
      const kind = w => !w ? 'none' : SOCIAL.test(host(w)) ? 'social' : 'own';
      const strong = scored.filter(p => p.level === 2);
      // any fitting listing with its own website counts
      const withSite = scored.find(p => kind(p.website) === 'own');
      const pick = withSite && (withSite.level === 2 || best.level < 2) ? withSite : best;
      out.match = pick.level === 2 ? 'strong' : 'name_only';
      out.listing_name = pick.name; out.listing_phone = pick.phone; out.listing_address = pick.address || null;
      out.website = pick.website ? pick.website.split('?')[0] : null;
      out.website_is = kind(pick.website);
      out.has_website = out.website_is === 'own' ? (pick.level === 2 ? 'yes' : 'possible') : 'no';
      if (withSite && out.has_website === 'no') { out.has_website = 'possible'; out.website = withSite.website.split('?')[0]; out.website_is = 'own'; }
      if (want.website && out.website) out.same_site = host(want.website) === host(out.website);
      out.closed = !!pick.closed; out.unclaimed = !!pick.unclaimed;
      for (const k of ['panel_loaded', 'temporarily_closed', 'hours', 'holiday', 'photos', 'owner_photos', 'owner_posts']) if (k in pick) out[k] = pick[k];
      out.duplicates = strong.filter(p => p.ph).length > 1 ? strong.filter(p => p.ph).length : 0;
    }
  }
} catch (e) { out.error = String(e).slice(0, 200); }
await browser.close();
console.log(JSON.stringify(out));
