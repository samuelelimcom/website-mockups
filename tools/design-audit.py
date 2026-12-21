#!/usr/bin/env python3
"""Quick check of one local business's homepage: design and customer navigation, on a phone.
For Samuel's web design outreach (his instruction, 21 Dec 2026). Three commands:

 1. python3 -I tools/design-audit.py <website URL> --maps "<Google Maps link>" --name "<Business>"
                                     --phone "<phone>" --town "<Town>"
    Runs Google's own test (PageSpeed Insights / Lighthouse, mobile) on the homepage and opens the
    Google Maps listing with tools/maps-check.mjs. Prints ONE line of JSON with "final": false,
    "first_screen" (a picture of the first screen of the homepage on a phone, taken by Google's
    test) and "state". Add --pages to also save the whole homepage as pictures (for a mockup build).
 2. Look at first_screen, answer four questions about it, then:
    python3 -I tools/design-audit.py --from <state> --call yes|no|unclear --button yes|no|unclear
                                     --menu yes|no|unclear --says yes|no|unclear --polished yes|no
                                     [--named <CODE>]
    Prints ONE line of JSON with "final": true: what was found and the sentences for the email.
    "email" names the approved email for the top finding (W1 to W4), "also" holds the sentences
    for up to two more findings. With --named, "followup" says whether a follow-up may be sent
    and which problem it names: the same one if it is still there today, a different strong one
    if it was fixed, none if nothing strong is left.
 3. python3 -I tools/design-audit.py --probe --name "<Business>" --region US|UK|AU|CA [--email <address>]
    For a business believed to have NO website: tests the web addresses it would most likely use
    (its email domain, unless that is a free mail service, and its name as a .com and as its
    country's address). Prints ONE line of JSON listing every address where a page loads, each
    with a picture to look at.

Every finding was measured by Google's test or seen on Google's own picture of the homepage.
The sentences in the output are the only things an email may say about the website: use them
exactly, never add to them. Never prints the page or the full report.

What may be a finding (Samuel, 20 Dec 2026, REAL PROBLEMS ONLY): only something wrong, missing or
broken on the business's own homepage, that is theirs to fix and stays until it is fixed, and that
a customer on a phone actually meets. Nothing seasonal or temporary, nothing about load speed
(Samuel, 18 Dec 2026), nothing Google adds by itself. A homepage that returns an error is skipped,
not reported: it may be back tomorrow. An owner who reads a finding should think "that is a real
problem", never "of course, so what?". Read this before adding a check.

Checks that were tried on real homepages and left out or kept small, for that reason: images
"stretched out of shape" (Google's test also flags invisible spacer images), faint text (often
only footer links or a brand colour: never enough to email about on its own, and only counted
when at least five places are clearly faint), buttons too small to tap (the dots under a photo
slider are not counted), image files that fail to load (the picture may be a hidden one).
A homepage that already looks professionally designed (--polished yes) is never emailed: a new
design is not something its owner needs to hear about.
"""
import base64, io, json, os, re, subprocess, sys, tempfile, threading, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
PSI = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?"
ANSWERS = ("yes", "no", "unclear")
# Most serious first. Only a STRONG finding can lead an email: a business with none of them is
# not emailed. The rest are real but small, and are only listed after a strong one.
ORDER = ["NOT_MOBILE_FRIENDLY", "NO_NEXT_STEP_ON_FIRST_SCREEN", "NO_CALL_ON_FIRST_SCREEN",
         "NO_SERVICE_ON_FIRST_SCREEN", "NO_MENU_ON_PHONE", "TEXT_TOO_FAINT", "TAP_TARGETS_TOO_SMALL",
         "BROKEN_IMAGES", "IMAGES_BLURRY", "ZOOM_BLOCKED"]
STRONG = ORDER[:ORDER.index("NO_MENU_ON_PHONE")]
# Samuel approved one email per STRONG finding (21 Dec 2026). The agent sends the one named here.
EMAIL = {"NOT_MOBILE_FRIENDLY": "W1", "NO_NEXT_STEP_ON_FIRST_SCREEN": "W2", "NO_CALL_ON_FIRST_SCREEN": "W3",
         "NO_SERVICE_ON_FIRST_SCREEN": "W4"}
SEEN = {"NO_NEXT_STEP_ON_FIRST_SCREEN", "NO_CALL_ON_FIRST_SCREEN", "NO_SERVICE_ON_FIRST_SCREEN", "NO_MENU_ON_PHONE"}
FREE_MAIL = set("""gmail googlemail yahoo ymail rocketmail hotmail outlook live msn icloud me mac aol aim btinternet
btopenworld sky virginmedia virgin talktalk ntlworld blueyonder tiscali bigpond optusnet iinet internode tpg westnet
ozemail dodo telstra shaw telus rogers sympatico bell videotron eastlink cogeco sasktel mts comcast xfinity att
sbcglobal bellsouth verizon cox charter spectrum earthlink juno frontier windstream centurylink optonline rr
roadrunner proton protonmail pm gmx mail email zoho yandex fastmail hey duck tutanota tuta inbox usa xtra""".split())
TWO_PART = {"co.uk", "org.uk", "me.uk", "ltd.uk", "com.au", "net.au", "org.au", "id.au", "co.nz", "net.nz", "org.nz", "co.za"}
SOCIAL = re.compile(r"(^|\.)(facebook|fb|instagram|linktr|yelp|twitter|x|linkedin|youtube|tiktok|yell|checkatrade|thumbtack|angi|"
                    r"homeadvisor|nextdoor|google|bark|houzz|yellowpages|truelocal|hipages|bbb|mapquest|manta|godaddy|sedo|"
                    r"dan|afternic|hugedomains|squadhelp|namecheap|bodis|parkingcrew|sedoparking)\.[a-z.]+$")
STOP = {"llc", "ltd", "limited", "inc", "incorporated", "co", "company", "corp", "corporation", "pty", "plc", "llp"}

def psi(url, cats, box, key):
    q = urllib.parse.urlencode([("url", url), ("strategy", "mobile")] + [("category", c) for c in cats]
                               + ([("key", os.environ["PSI_API_KEY"])] if os.environ.get("PSI_API_KEY") else []))
    fd, path = tempfile.mkstemp(suffix=".json"); os.close(fd)
    try:
        code = subprocess.run(["curl", "-s", "--max-time", "120", "-o", path, "-w", "%{http_code}", PSI + q],
                              capture_output=True, text=True).stdout.strip()
        try: data = json.load(open(path))
        except Exception: data = {}
    finally:
        os.remove(path)
    box[key] = (code, data)

def maps(link, name, phone, town, site, box):
    try:
        r = subprocess.run(["node", os.path.join(HERE, "maps-check.mjs"), link, "--name", name, "--phone", phone,
                            "--town", town, "--website", site], capture_output=True, text=True, timeout=150)
        box["maps"] = json.loads(r.stdout.strip().splitlines()[-1])
    except Exception as e:
        box["maps"] = {"ok": False, "state": "ERROR", "error": str(e)[:150]}

def page_image(lh):
    """Google's own picture of the whole page on a phone, or None."""
    try:
        from PIL import Image
        shot = (lh.get("fullPageScreenshot") or {}).get("screenshot") or {}
        return Image.open(io.BytesIO(base64.b64decode(shot["data"].split(",", 1)[1]))).convert("RGB")
    except Exception:
        return None

def save_first_screen(lh, path):
    """The first screen of the page on a phone. Returns (path or "", how many screens long the page is)."""
    im = page_image(lh)
    if im is not None:
        w, h = im.size; one = round(w * 823 / 412)
        im.crop((0, 0, w, min(h, one))).save(path, "PNG")
        return path, round(h / one, 1)
    try:   # no picture library: fall back to Google's ready-made first-screen picture
        fin = ((lh.get("audits") or {}).get("final-screenshot") or {}).get("details") or {}
        path = path[:-4] + ".jpg"
        open(path, "wb").write(base64.b64decode(fin["data"].split(",", 1)[1]))
        return path, None
    except Exception:
        return "", None

def save_pages(lh, d):
    """The whole homepage on a phone, cut into pictures of about two screens each (for a mockup build)."""
    im = page_image(lh); out = []
    if im is None: return out
    w, h = im.size; step = round(w * 823 / 412) * 2
    for i, top in enumerate(range(0, h, step)):
        if i >= 12: break
        p = os.path.join(d, f"page-{i + 1:02d}.png")
        im.crop((0, top, w, min(h, top + step))).save(p, "PNG"); out.append(p)
    return out

def site_dir(url):
    host = urllib.parse.urlparse(url).netloc.lower().replace("www.", "")
    d = os.path.join(tempfile.gettempdir(), "design-audit", re.sub(r"[^a-z0-9.-]", "_", host) or "site")
    os.makedirs(d, exist_ok=True)
    return d

NUM = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"]
def n_of(n, one, many): return f"{NUM[n] if n < len(NUM) else n} {one if n == 1 else many}"

def measure(url, a, opt):
    d = site_dir(url)
    for old in os.listdir(d): os.remove(os.path.join(d, old))   # never leave an older result to be read by --from
    box = {}
    jobs = [threading.Thread(target=psi, args=(url, ["SEO", "PERFORMANCE", "BEST_PRACTICES", "ACCESSIBILITY"], box, "main"))]
    if opt("maps"):
        jobs.append(threading.Thread(target=maps, args=(opt("maps"), opt("name"), opt("phone"), opt("town"), url, box)))
    for j in jobs: j.start()
    for j in jobs: j.join()

    m = box.get("maps")
    verify = {"checked": bool(m), "ok": True, "hold_reason": ""}
    if m:
        if m.get("state") in ("BLOCKED", "ERROR"): verify.update(ok=False, hold_reason="Google Maps could not be opened")
        elif m.get("closed"): verify.update(ok=False, hold_reason="listing says permanently closed")
        elif m.get("temporarily_closed"): verify.update(ok=False, hold_reason="listing says temporarily closed")
        elif m.get("match") == "strong" and m.get("website_is") == "own" and m.get("same_site") is False:
            verify.update(ok=False, hold_reason="Google Maps listing shows a different website: " + str(m.get("website")))
    code, data = box["main"]
    fail = lambda msg, **kw: dict({"ok": False, "url": url, "error": msg, "maps": m, "verify": verify}, **kw)
    if code != "200" or "lighthouseResult" not in data:
        return fail((data.get("error") or {}).get("message", "")[:200] or "no result", http=code)
    lh = data["lighthouseResult"]; au = lh.get("audits", {})
    if lh.get("runtimeError", {}).get("code"):
        return fail(lh["runtimeError"].get("message", "")[:200])
    score = lambda k: (au.get(k) or {}).get("score")
    rows = lambda k: ((au.get(k) or {}).get("details") or {}).get("items") or []
    final = lh.get("finalDisplayedUrl") or lh.get("finalUrl") or url
    status = str((au.get("http-status-code") or {}).get("displayValue") or "")
    if score("http-status-code") == 0:
        if status in ("401", "403", "429", "503"):
            return fail("site refused Google's test (status " + status + "): skip this business")
        return fail("homepage returns an error (status " + status + "): its design cannot be checked, skip this business")

    f, found = {}, []
    def add(c, n=None):
        found.append(c)
        if n is not None: f[c] = n
    if score("viewport-insight") == 0 or score("viewport") == 0: add("NOT_MOBILE_FRIENDLY")
    # image files from the business's own website that come back "not found" or with a server error
    site = urllib.parse.urlparse(final).netloc.replace("www.", "")
    broken = {i.get("url") for i in rows("network-requests")
              if isinstance(i.get("statusCode"), int) and (i["statusCode"] in (404, 410) or 500 <= i["statusCode"] < 600)
              and i.get("resourceType") == "Image"
              and urllib.parse.urlparse(i.get("url") or "").netloc.replace("www.", "") == site
              and not re.search(r"favicon|apple-touch-icon|\.ico(\?|$)", i.get("url") or "", re.I)}
    if broken: add("BROKEN_IMAGES", len(broken))
    # faint text: only places with less than 3:1 contrast (Google asks for 4.5:1), and only when there are five or more
    faint = 0
    for i in rows("color-contrast") if score("color-contrast") == 0 else []:
        mt = re.search(r"insufficient color contrast of ([\d.]+)", ((i.get("node") or {}).get("explanation") or ""))
        if mt and float(mt.group(1)) < 3.0: faint += 1
    if faint >= 5: add("TEXT_TOO_FAINT", faint)
    # buttons and links too small to tap: the dots under a photo slider are not counted; three or more
    small = [i for i in (rows("target-size") if score("target-size") == 0 else [])
             if not re.search(r"slide|bullet|pagination|carousel|swiper|slick|owl-|[-_ ]dots?\b", ((i.get("node") or {}).get("snippet") or "") + " " +
                              ((i.get("node") or {}).get("nodeLabel") or ""), re.I)]
    if len(small) >= 3: add("TAP_TARGETS_TOO_SMALL", len(small))
    if score("image-size-responsive") == 0 and rows("image-size-responsive"): add("IMAGES_BLURRY", len(rows("image-size-responsive")))
    if score("meta-viewport") == 0 and "NOT_MOBILE_FRIENDLY" not in found: add("ZOOM_BLOCKED")

    shot, screens = save_first_screen(lh, os.path.join(d, "first-screen.png"))
    pages = save_pages(lh, d) if "--pages" in a else []
    state = {"url": final, "checked": lh.get("fetchTime", "")[:10], "measured": found, "f": f,
             "maps": m, "verify": verify, "first_screen": shot, "page_screens": screens}
    sp = os.path.join(d, "state.json")
    json.dump(state, open(sp, "w"))
    out = {"ok": True, "final": False, "url": final, "first_screen": shot, "page_screens": screens, "state": sp,
           "verify": verify, "maps": m,
           "next": "Look at first_screen. If it does not show their homepage (a security check, an error, a parked or blank page), "
                   "skip this business. Otherwise answer the four questions and run: python3 -I tools/design-audit.py --from " + sp +
                   " --call yes|no|unclear --button yes|no|unclear --menu yes|no|unclear --says yes|no|unclear --polished yes|no"}
    if pages: out["pages"] = pages
    return out

def wording(code, f):
    """(sentence for the email, short phrase). Plain English, calm, and only what was measured or seen."""
    n = f.get(code, 0)
    T = {
    "NOT_MOBILE_FRIENDLY": ("Your homepage isn't built for phones. It opens as a shrunken desktop page, so people have to pinch and zoom to read it.",
        "a homepage that isn't built for phones"),
    "NO_NEXT_STEP_ON_FIRST_SCREEN": ("When your homepage opens on a phone, the first screen has no phone number and no button to call, book or ask for a quote, so a visitor isn't shown how to reach you.",
        "no phone number or contact button on the first screen of your homepage on a phone"),
    "NO_CALL_ON_FIRST_SCREEN": ("When your homepage opens on a phone, there's no phone number or call button on the first screen, so someone who wants to call has to go looking for it.",
        "no phone number or call button on the first screen of your homepage on a phone"),
    "NO_SERVICE_ON_FIRST_SCREEN": ("On a phone, the first screen of your homepage doesn't say what kind of work you do, so a new visitor can't tell at a glance that they're in the right place.",
        "a first screen that doesn't say what kind of work you do"),
    "NO_MENU_ON_PHONE": ("On a phone, the first screen of your homepage shows no menu or menu button, so there's no clear way to get to your services or contact details from there.",
        "no menu or menu button on the first screen of your homepage on a phone"),
    "TEXT_TOO_FAINT": (f"Some of the text on your homepage is too faint to read easily against its background. Google's test flagged it in {n} places.",
        "text on your homepage that is too faint to read easily"),
    "TAP_TARGETS_TOO_SMALL": (n_of(n, "button or link on your homepage is", "buttons or links on your homepage are") + " too small or too close to the next one to tap easily on a phone.",
        "buttons or links that are too small to tap easily on a phone"),
    "BROKEN_IMAGES": (n_of(n, "image file on your homepage fails", "image files on your homepage fail") + " to load: your own website answers \"not found\" for " + ("it." if n == 1 else "them."),
        "an image file on your homepage that fails to load" if n == 1 else "image files on your homepage that fail to load"),
    "IMAGES_BLURRY": (n_of(n, "image on your homepage is", "images on your homepage are") + " lower resolution than a phone screen needs, so " + ("it" if n == 1 else "they") + " can look blurry.",
        "low-resolution images on your homepage"),
    "ZOOM_BLOCKED": ("Your homepage stops people from zooming in on a phone, which makes it hard for anyone who needs larger text.",
        "zooming being blocked on your homepage"),
    }
    return T[code]

def seen_findings(ans):
    """What the answers about Google's picture of the first screen add. Only a clear "no" counts."""
    out = []
    if ans["call"] == "no":
        out.append("NO_NEXT_STEP_ON_FIRST_SCREEN" if ans["button"] == "no" else "NO_CALL_ON_FIRST_SCREEN")
    if ans["says"] == "no": out.append("NO_SERVICE_ON_FIRST_SCREEN")
    if ans["menu"] == "no": out.append("NO_MENU_ON_PHONE")
    return out

def compose(state, ans, polished, named):
    f = state["f"]; m = state["maps"]; verify = state["verify"]
    has_shot = bool(state.get("first_screen"))
    found = list(state["measured"]) + (seen_findings(ans) if has_shot else [])
    found = sorted(set(found), key=ORDER.index)
    out = {"ok": True, "final": True, "url": state["url"], "checked": state["checked"], "first_screen_answers": ans,
           "polished": polished, "page_screens": state.get("page_screens")}
    lead = found if found and found[0] in STRONG else []   # nothing strong: no email
    why_none = ""
    if polished == "yes" and lead: lead, why_none = [], "homepage already looks professionally designed"
    elif not lead: why_none = "no strong finding"
    out.update(top_problem=lead[0] if lead else "NONE", why_none=why_none, all_problems=lead,
               minor_problems=[] if lead else found, count=len(lead))
    if lead:
        shown = lead[:3]; rest = len(lead) - len(shown)
        words = {1: "One thing", 2: "Two things", 3: "Three things"}
        out.update(intro=words[len(shown)] + " stood out:", findings=[wording(c, f)[0] for c in shown],
                   more=("The same check found " + ("one more smaller thing." if rest == 1 else f"{NUM[rest].lower() if rest < len(NUM) else rest} more smaller things.")) if rest else "",
                   short=wording(lead[0], f)[1], shorts={c: wording(c, f)[1] for c in lead},
                   email=EMAIL[lead[0]], also=[wording(c, f)[0] for c in lead[1:3]])
    if named:
        if named not in ORDER: still = None
        elif named in found: still = True
        elif named in ("NO_NEXT_STEP_ON_FIRST_SCREEN", "NO_CALL_ON_FIRST_SCREEN"):
            # either of the two means the phone number is still missing from the first screen
            if not has_shot or ans["call"] == "unclear": still = None
            else: still = ans["call"] == "no"
        elif named in SEEN:
            key = "says" if named == "NO_SERVICE_ON_FIRST_SCREEN" else "menu"
            still = None if (not has_shot or ans[key] == "unclear") else False
        else: still = False
        hit = named if named in found else next((c for c in ("NO_NEXT_STEP_ON_FIRST_SCREEN", "NO_CALL_ON_FIRST_SCREEN")
                                                 if c in found and named in ("NO_NEXT_STEP_ON_FIRST_SCREEN", "NO_CALL_ON_FIRST_SCREEN")), "")
        try: s = wording(hit or named, f)[1]
        except Exception: s = ""
        out["named"] = {"code": named, "still_there": still, "found_as": hit, "short": s}
        # The follow-up names a problem only if this check found it today. Fixed: name a different
        # STRONG one if there is one, otherwise send nothing.
        if still is None: fu = {"send": False, "why": "could not re-check"}
        elif not lead: fu = {"send": False, "why": why_none if polished == "yes" else "fixed"}
        elif still and hit in lead: fu = {"send": True, "kind": "same", "problem": wording(hit, f)[1]}
        else:
            other = next((c for c in lead if c in STRONG and c not in (named, hit)), "")
            fu = ({"send": True, "kind": "different", "code": other, "problem": wording(other, f)[1]} if other
                  else {"send": False, "why": "fixed"})
        out["followup"] = fu
    out.update(maps=m, verify=verify)
    return out

def likely_addresses(name, region, email):
    """Web addresses a business without a known website would most likely use."""
    out = []
    dom = email.split("@")[-1].strip().lower() if "@" in email else ""
    if dom:
        labels = dom.split(".")
        own = labels[-3] if len(labels) >= 3 and ".".join(labels[-2:]) in TWO_PART else (labels[-2] if len(labels) >= 2 else "")
        if own and own not in FREE_MAIL: out.append(dom)
    words = re.sub(r"['’`]", "", name.lower())
    toks = [t for t in re.split(r"[^a-z0-9&]+", words.replace("&", " & ")) if t]
    while toks and toks[-1] in STOP - {"co", "company"}: toks = toks[:-1]   # drop "Ltd", "LLC", "Inc" at the end
    with_co = list(toks)
    while toks and toks[-1] in STOP: toks = toks[:-1]                        # "Smith Plumbing Co" -> smith plumbing
    no_the = toks[1:] if toks and toks[0] == "the" else None
    forms = []
    for base in (no_the or toks, toks if no_the else None, with_co if with_co != toks else None):
        if not base: continue
        plain = "".join(t for t in base if t != "&" and t != "and")
        with_and = "".join("and" if t == "&" else t for t in base)
        for s in (plain, with_and):
            if 4 <= len(s) <= 40 and s not in forms: forms.append(s)
    tlds = {"US": ["com"], "UK": ["co.uk", "com"], "AU": ["com.au", "com"], "CA": ["ca", "com"]}.get(region.upper(), ["com"])
    for s in forms:
        for t in tlds:
            if f"{s}.{t}" not in out: out.append(f"{s}.{t}")
    return out[:6]

def probe(name, region, email):
    cands = likely_addresses(name, region, email)
    d = os.path.join(tempfile.gettempdir(), "design-audit", "probe-" + (re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:40] or "x"))
    os.makedirs(d, exist_ok=True)
    for old in os.listdir(d): os.remove(os.path.join(d, old))
    box = {}
    jobs = [threading.Thread(target=psi, args=("https://" + c + "/", ["SEO"], box, c)) for c in cands]
    for j in jobs: j.start()
    for j in jobs: j.join()
    loads, errors = [], []
    for c in cands:
        code, data = box.get(c, ("", {}))
        lh = data.get("lighthouseResult") or {}
        if code != "200" or not lh:
            msg = ((data.get("error") or {}).get("message") or "")[:120]
            # Google answers a web address that does not exist or does not load with a 4xx/5xx "could not load" error
            if code in ("400", "500") and re.search(r"FAILED_DOCUMENT_REQUEST|DNS_FAILURE|ERR_|NO_FCP|Unable to process|could not|unable to reliably load", msg, re.I):
                continue
            errors.append({"address": c, "http": code, "error": msg or "no result"}); continue
        if (lh.get("runtimeError") or {}).get("code"): continue           # nothing loads there
        au = lh.get("audits") or {}
        status = str((au.get("http-status-code") or {}).get("displayValue") or "")
        if (au.get("http-status-code") or {}).get("score") == 0 and status not in ("401", "403", "429", "503"): continue
        final = lh.get("finalDisplayedUrl") or lh.get("finalUrl") or ""
        fhost = urllib.parse.urlparse(final).netloc.lower().replace("www.", "")
        shot, _ = save_first_screen(lh, os.path.join(d, re.sub(r"[^a-z0-9.-]", "_", c) + ".png"))
        loads.append({"address": c, "opens": final, "opens_elsewhere": fhost != c.replace("www.", ""),
                      "goes_to_social_or_seller": bool(SOCIAL.search(fhost)), "picture": shot,
                      "refused_test": status in ("401", "403", "429", "503")})
    return {"ok": not errors, "probe": True, "name": name, "checked": cands, "loads": loads, "errors": errors,
            "next": "Look at the picture of every address under loads. The same business (same name, or same phone or town, "
                    "and the same kind of work): it HAS a website. A page for sale, parked, 'coming soon', empty, or plainly a "
                    "different business: not theirs. Cannot tell: treat it as a possible website and do not email. "
                    "ok false: some addresses could not be tested; run it once more."}

def main():
    a = sys.argv[1:]
    opt = lambda k: a[a.index("--" + k) + 1] if "--" + k in a and a.index("--" + k) + 1 < len(a) else ""
    if "--probe" in a:
        if not opt("name"):
            print(json.dumps({"ok": False, "error": "usage: design-audit.py --probe --name <business> --region US|UK|AU|CA [--email <address>]"})); return
        print(json.dumps(probe(opt("name"), opt("region") or "US", opt("email")))); return
    if "--from" in a:
        try: state = json.load(open(opt("from")))
        except Exception as e:
            print(json.dumps({"ok": False, "error": "cannot read state file: " + str(e)[:150]})); return
        ans = {k: opt(k) for k in ("call", "button", "menu", "says")}
        if any(v not in ANSWERS for v in ans.values()) or opt("polished") not in ("yes", "no"):
            print(json.dumps({"ok": False, "error": "--call, --button, --menu and --says must each be yes, no or unclear, and --polished yes or no"})); return
        print(json.dumps(compose(state, ans, opt("polished"), opt("named")))); return
    if not a or a[0].startswith("--"):
        print(json.dumps({"ok": False, "error": "usage: design-audit.py <url> --maps <link> --name <business> --phone <phone> --town <town> [--pages], "
                          "then design-audit.py --from <state> --call .. --button .. --menu .. --says .. --polished .. [--named <CODE>]; "
                          "or design-audit.py --probe --name <business> --region <US|UK|AU|CA> [--email <address>]"})); return
    url = a[0] if a[0].startswith("http") else "https://" + a[0]
    print(json.dumps(measure(url, a, opt)))

if __name__ == "__main__":
    main()
