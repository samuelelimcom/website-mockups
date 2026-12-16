#!/usr/bin/env python3
"""Website + Google Maps audit of one local business, for Samuel's SEO outreach.

Usage: python3 -I tools/seo-audit.py <website URL> [--maps "<Google Maps link>" --name "<Business>"
                                                    --phone "<phone>" --town "<Town>"]
Prints ONE line of JSON. Every problem it reports was measured by Google's own test
(PageSpeed Insights / Lighthouse, mobile) or read off the business's Google Maps listing.
The email wording for each problem is in the output: use it exactly, never add to it.
Never prints the page or the full report.
"""
import json, os, subprocess, sys, tempfile, threading, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
PSI = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?"
ORDER = [  # most serious first
    "BLOCKED_FROM_GOOGLE", "PAGE_ERROR", "NOT_SECURE", "NOT_MOBILE_FRIENDLY", "NO_TITLE",
    "VERY_SLOW_MOBILE", "REAL_VISITORS_SLOW", "INSECURE_CONTENT", "NO_HTTPS_REDIRECT",
    "NO_META_DESCRIPTION", "LINKS_GOOGLE_CANT_FOLLOW", "BROKEN_CANONICAL", "ROBOTS_TXT_ERRORS",
    "SLOW_SERVER", "PAGE_FREEZES", "PAGE_JUMPS", "HEAVY_PAGE", "SLOW_MOBILE",
    # from here on: real, but too small to lead an email with. They only count as "more problems".
    "NO_SITEMAP", "IMAGES_NO_DESCRIPTION", "BROWSER_ERRORS", "TAP_TARGETS_TOO_SMALL",
    "TEXT_HARD_TO_READ", "ZOOM_BLOCKED", "OVERSIZED_IMAGES", "VAGUE_LINK_TEXT",
]
HEADLINE = ORDER[:ORDER.index("NO_SITEMAP")]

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

def n_of(n, one, many): return f"{n} {one if n == 1 else many}"

def wording(code, f):
    """(problem, why, short, fix steps). Plain English, urgent, and only what was measured."""
    x = f.get("lcp_whole"); n = f.get(code, 0)
    T = {
    "BLOCKED_FROM_GOOGLE": ("your homepage is telling Google not to show it in search results",
        "That is a serious red flag. While that setting is switched on, Google is being told to keep your homepage out of its results, no matter how good your business is.",
        "the setting that tells Google not to show your homepage",
        ["Log in to your website builder and look for a setting called \"hide from search engines\", \"discourage search engines\" or \"noindex\" (WordPress: Settings > Reading; Wix and Squarespace: the page's SEO settings).", "Switch it off and save.", "Ask your web person to check the robots.txt file isn't blocking the whole site.", "In Google Search Console, ask Google to check the homepage again."]),
    "PAGE_ERROR": ("your homepage sent back an error when Google's test tried to open it",
        "That is a serious red flag. If Google gets an error instead of your page, it has nothing to show the people searching for you.",
        "your homepage sending back an error",
        ["Open your website on a phone and a computer and note the error you see.", "Check your hosting and your domain name are both paid up and haven't expired.", "Send the error to your host or web person and ask them to fix it today.", "Once it loads, ask Google to check the page again in Google Search Console."]),
    "NOT_SECURE": ("your website has no working security certificate, so Chrome marks it \"Not secure\" right next to your address",
        "That warning is a red flag for customers. Many leave the moment they see it, and Google has said for years that it favours secure websites.",
        "the \"Not secure\" warning on your website",
        ["Log in to your hosting account and turn on the free security certificate (often called SSL or Let's Encrypt).", "Set the website to always use the https version of your address.", "Open the site and check the padlock shows.", "Update the address on your Google listing and social pages to the https version."]),
    "NOT_MOBILE_FRIENDLY": ("your homepage isn't built for phones, so it shows up tiny on a mobile screen",
        "That is a red flag, because most local searches happen on a phone and Google judges your whole site by its phone version.",
        "a homepage that isn't built for phones",
        ["Switch to a mobile-friendly theme or template in your website builder.", "Or ask your web person to add the mobile setting (the \"viewport\" tag) and make the layout fit small screens.", "Open the site on your own phone and check you can read and tap everything without zooming."]),
    "NO_TITLE": ("your homepage has no title, the headline Google shows for you in search results",
        "That is a red flag. The title is one of the first things Google reads to work out what you do and where, and yours is empty.",
        "the missing title on your homepage",
        ["Open your homepage's SEO settings in your website builder.", "Add a title that names your main service and town, for example \"<Trade> in <Town> | <Business>\".", "Keep it under about 60 characters and save."]),
    "VERY_SLOW_MOBILE": (f"Google's own speed test clocked your homepage at about {x} seconds to load on a phone",
        "That is a red flag. Google's limit for a good page is 2.5 seconds, and it rates anything over 4 seconds as poor. People on phones tap back and call the next business long before a slow page finishes loading.",
        f"a homepage that takes about {x} seconds to load on a phone",
        ["Shrink large photos before uploading them (under about 200 KB each).", "Remove plugins, apps and widgets you don't use.", "Turn on caching if your website builder or host offers it.", "If it is still slow, ask your host about a faster plan."]),
    "SLOW_MOBILE": (f"Google's own speed test clocked your homepage at about {x} seconds to load on a phone",
        "Google's target is under 2.5 seconds and yours misses it. People on phones tap back and call the next business before a slow page finishes loading.",
        f"a homepage that takes about {x} seconds to load on a phone",
        ["Shrink large photos before uploading them (under about 200 KB each).", "Remove plugins, apps and widgets you don't use.", "Turn on caching if your website builder or host offers it."]),
    "REAL_VISITORS_SLOW": ("Google's records of real visitors to your website rate it as slow",
        "That is a red flag. This isn't a lab test: it is what Google measured from real people using your site, and Google uses those measurements when it ranks pages.",
        "Google rating your website as slow for real visitors",
        ["Shrink large photos before uploading them.", "Remove plugins, apps and widgets you don't use.", "Turn on caching, and ask your host about a faster plan if it stays slow.", "Google's rating updates over about a month once the site is faster."]),
    "INSECURE_CONTENT": (f"{n_of(n, 'part', 'parts')} of your homepage still load{'s' if n == 1 else ''} over an old, insecure connection",
        "That is a red flag. Browsers can block those parts or warn your visitors about them, which makes a site look broken or unsafe.",
        "parts of your homepage loading over an insecure connection",
        ["Ask your web person to change every image, script and link on the homepage from http to https.", "On WordPress, a plugin such as Really Simple SSL does this for you.", "Reload the page and check the padlock shows with no warning."]),
    "NO_HTTPS_REDIRECT": ("the old unsecured version of your address still opens, so anyone who types or clicks it sees \"Not secure\" in Chrome",
        "That warning is a red flag for customers, and it takes one setting to remove it.",
        "the unsecured version of your website that still opens",
        ["Log in to your hosting or website builder and turn on \"force HTTPS\" or \"always use https\".", "Type your address starting with http and check it jumps to the secure version.", "Update any old http links on your Google listing and social pages."]),
    "NO_META_DESCRIPTION": ("your homepage has no description for Google to show under your name in search results",
        "So Google fills that space with whatever text it finds on your page, which gives people no reason to pick you over the next result.",
        "the missing description under your name in Google",
        ["Open your homepage's SEO settings in your website builder.", "Write one or two sentences saying what you do, where, and why to call you.", "Paste it into the description box (under about 155 characters) and save."]),
    "LINKS_GOOGLE_CANT_FOLLOW": (f"{n_of(n, 'link', 'links')} on your homepage {'is' if n == 1 else 'are'} built in a way Google can't follow",
        "That is a red flag. Google finds your other pages by following links, so pages behind links it can't follow may never show up in search.",
        "links on your homepage that Google can't follow",
        ["Ask your web person to turn buttons that only work with scripts into normal links with a real page address.", "Check every menu item and button on the homepage leads to its own page address.", "Ask Google to check the homepage again in Google Search Console."]),
    "BROKEN_CANONICAL": ("your homepage has a faulty \"canonical\" tag, the line of code that tells Google which address is the real one for your page",
        "That is a red flag. When that line is wrong, Google can end up ignoring the page you want customers to find.",
        "the faulty tag that tells Google your real address",
        ["Open the homepage's SEO settings and find the \"canonical URL\" box.", "Set it to your full homepage address, starting with https.", "Make sure there is only one canonical tag on the page, then save."]),
    "ROBOTS_TXT_ERRORS": (f"your robots.txt file, the instructions your site gives to Google, has {n_of(n, 'error', 'errors')} in it",
        "That is a red flag. Google reads that file before anything else on your site, and with errors in it Google may not follow your instructions the way you meant.",
        "the errors in your site's instructions to Google",
        ["Open yourwebsite/robots.txt in a browser to see the file.", "Ask your web person to fix or remove the lines with errors.", "Check it again with the robots.txt report in Google Search Console."]),
    "SLOW_SERVER": (f"your web server takes about {f.get('ttfb')} seconds just to start answering, before anything shows on screen",
        "That is a red flag. Google recommends under 0.8 seconds, and a slow server drags down every page on your site, not only the homepage.",
        f"a server that takes about {f.get('ttfb')} seconds to respond",
        ["Turn on caching in your website builder or with a caching plugin.", "Remove plugins you don't use.", "Ask your host why the server is slow, and consider a faster plan or host."]),
    "PAGE_FREEZES": (f"your homepage freezes for about {f.get('tbt')} seconds while it loads on a phone, so taps do nothing",
        "Google's test rates that as poor. People assume the site is broken and leave.",
        "a homepage that freezes while it loads on a phone",
        ["Remove chat widgets, sliders, pop-ups and tracking codes you don't need.", "Remove plugins and apps you don't use.", "Ask your web person to delay the remaining scripts until the page has loaded."]),
    "PAGE_JUMPS": ("your homepage jumps around while it loads on a phone, so the page shifts under people's fingers as they try to tap",
        "Google measures this and rates yours as poor. It is one of the three signals Google uses to judge how a page feels to use.",
        "a homepage that jumps around while it loads",
        ["Ask your web person to set a fixed width and height for every image and banner.", "Avoid pop-ups and bars that push the page down after it loads.", "Reload the page on a phone and check nothing moves as it loads."]),
    "HEAVY_PAGE": (f"your homepage weighs about {f.get('mb')} MB, which is very heavy for a phone connection",
        "Google's test flags pages this heavy. They load slowly on mobile data, and people leave before they see anything.",
        f"a homepage that weighs about {f.get('mb')} MB",
        ["Resize and compress every photo on the homepage (under about 200 KB each).", "Replace any auto-playing video with a photo or a link.", "Remove plugins and widgets you don't use."]),
    "BROWSER_ERRORS": (f"your homepage threw {n_of(n, 'error', 'errors')} in the browser when Google's test loaded it",
        "Errors like these mean something on the page isn't loading or working the way it was built to, and that can include forms and buttons.",
        "the errors your homepage throws when it loads",
        ["Ask your web person to open the page with the browser's console and read the errors.", "Fix or remove whatever is failing (often an old plugin, a missing file or a dead tracking code).", "Test your contact form and buttons afterwards."]),
    "NO_SITEMAP": ("your website has no sitemap at the standard address, the file that hands Google the list of your pages",
        "Without it, Google has to find your pages on its own, and it can miss some of them.",
        "the missing sitemap on your website",
        ["Turn on the sitemap in your website builder or SEO plugin (most create one for you).", "Check it opens at yourwebsite/sitemap.xml.", "Submit that address in Google Search Console under Sitemaps."]),
    "IMAGES_NO_DESCRIPTION": (f"{n_of(n, 'image', 'images')} on your homepage {'has' if n == 1 else 'have'} no description, so Google can't tell what {'it shows' if n == 1 else 'they show'}",
        "Google reads those descriptions to understand your photos and your work. Without them, those photos can't help you show up in search.",
        "images with no description for Google",
        ["Open each image on the homepage in your website builder.", "Fill in the \"alt text\" box with a short, plain description of what the photo shows.", "Mention your service and town where it reads naturally, then save."]),
    "TAP_TARGETS_TOO_SMALL": ("buttons and links on your homepage are too small or too close together to tap on a phone",
        "Most people looking for a local business are on a phone. If tapping is a struggle, they move on.",
        "buttons and links that are too small to tap on a phone",
        ["Make buttons and menu links bigger on mobile in your theme or builder settings.", "Leave clear space between links that sit next to each other.", "Test it with your thumb on your own phone."]),
    "TEXT_HARD_TO_READ": ("some of the text on your homepage is too faint to read easily against its background",
        "If people have to squint to read what you offer, they leave. It also fails the readability check in Google's own test.",
        "text that is too faint to read easily",
        ["Find the pale or low-contrast text on the homepage (often grey on white, or text over a photo).", "Make the text darker or the background plainer.", "Check it outdoors on a phone screen."]),
    "ZOOM_BLOCKED": ("your website stops people from zooming in on a phone",
        "Anyone who needs larger text can't read your page, and it fails the accessibility check in Google's own test.",
        "zooming being blocked on your website",
        ["Ask your web person to remove \"user-scalable=no\" and \"maximum-scale\" from the site's viewport setting.", "Check on your phone that you can pinch to zoom."]),
    "OVERSIZED_IMAGES": (f"the photos on your homepage are about {f.get('img')} bigger than they need to be",
        "Every visitor on a phone has to download that extra weight before they see your page, which is exactly what makes a site feel slow.",
        "oversized photos on your homepage",
        ["Resize each photo to the size it is shown at (rarely more than 1600 pixels wide).", "Compress it with a free tool such as TinyPNG or Squoosh before uploading.", "Replace the old photos on the homepage with the smaller ones."]),
    "VAGUE_LINK_TEXT": (f"{n_of(n, 'link', 'links')} on your homepage use{'s' if n == 1 else ''} vague text like \"click here\" or \"learn more\"",
        "Google reads link text to understand what each page is about, and vague links tell it nothing.",
        "vague link text on your homepage",
        ["Find the links that say things like \"click here\" or \"learn more\".", "Rewrite each one to say where it goes, for example \"See our roofing services\"."]),
    }
    return T[code]

def maps_finding(m):
    """One red-flag sentence about the Google Maps listing, only when the listing is surely theirs."""
    if not m or m.get("state") != "LISTINGS" or m.get("match") != "strong" or m.get("closed"): return None, ""
    if m.get("unclaimed"):
        return "GBP_UNCLAIMED", "There is a red flag on Google Maps too: your listing is unclaimed (Google shows a \"Claim this business\" link on it), so you don't control your own details there."
    if m.get("website_is") == "none":
        return "GBP_NO_WEBSITE_LINK", "There is a red flag on Google Maps too: your listing has no link to your website, so people who find you there have no button to reach it."
    if m.get("website_is") == "social":
        return "GBP_LINKS_ELSEWHERE", "There is a red flag on Google Maps too: the Website button on your listing doesn't go to your own website."
    if m.get("duplicates", 0) > 1:
        return "GBP_DUPLICATE", f"There is a red flag on Google Maps too: there are {m['duplicates']} separate listings for your business with the same phone number."
    return None, ""

def main():
    a = sys.argv[1:]
    if not a or a[0].startswith("--"):
        print(json.dumps({"ok": False, "error": "usage: seo-audit.py <url> [--maps <link> --name <business> --phone <phone> --town <town>]"})); return
    url = a[0] if a[0].startswith("http") else "https://" + a[0]
    opt = lambda k: a[a.index("--" + k) + 1] if "--" + k in a and a.index("--" + k) + 1 < len(a) else ""
    pu = urllib.parse.urlparse(url)
    box = {}
    jobs = [threading.Thread(target=psi, args=(url, ["SEO", "PERFORMANCE", "BEST_PRACTICES", "ACCESSIBILITY"], box, "main")),
            threading.Thread(target=psi, args=("http://" + pu.netloc + "/", ["SEO"], box, "http")),
            threading.Thread(target=psi, args=("https://" + pu.netloc + "/sitemap.xml", ["SEO"], box, "sitemap"))]
    if opt("maps"):
        jobs.append(threading.Thread(target=maps, args=(opt("maps"), opt("name"), opt("phone"), opt("town"), url, box)))
    for j in jobs: j.start()
    for j in jobs: j.join()

    m = box.get("maps")
    verify = {"checked": bool(m), "ok": True, "hold_reason": ""}
    if m:
        if m.get("state") in ("BLOCKED", "ERROR"): verify.update(ok=False, hold_reason="Google Maps could not be opened")
        elif m.get("closed"): verify.update(ok=False, hold_reason="listing says permanently closed")
        elif m.get("match") == "strong" and m.get("website_is") == "own" and m.get("same_site") is False:
            verify.update(ok=False, hold_reason="Google Maps listing shows a different website: " + str(m.get("website")))
    code, data = box["main"]
    if code != "200" or "lighthouseResult" not in data:
        msg = (data.get("error") or {}).get("message", "")[:200]
        print(json.dumps({"ok": False, "url": url, "http": code, "error": msg or "no result", "maps": m, "verify": verify})); return
    lh = data["lighthouseResult"]; au = lh.get("audits", {})
    if lh.get("runtimeError", {}).get("code"):
        print(json.dumps({"ok": False, "url": url, "error": lh["runtimeError"].get("message", "")[:200], "maps": m, "verify": verify})); return
    score = lambda k: (au.get(k) or {}).get("score")
    num = lambda k: (au.get(k) or {}).get("numericValue")
    items = lambda k: len(((au.get(k) or {}).get("details") or {}).get("items") or [])
    final = lh.get("finalDisplayedUrl") or lh.get("finalUrl") or url
    lcp = num("largest-contentful-paint"); lcp_s = round(lcp / 1000, 1) if lcp else None
    cats = lh.get("categories", {})
    pct = lambda k: round(cats[k]["score"] * 100) if (cats.get(k) or {}).get("score") is not None else None

    f = {"lcp_whole": int(lcp_s + 0.5) if lcp_s else None}
    found = []
    def add(c, n=None):
        found.append(c)
        if n is not None: f[c] = n
    if score("is-crawlable") == 0: add("BLOCKED_FROM_GOOGLE")
    status = str((au.get("http-status-code") or {}).get("displayValue") or "")
    if score("http-status-code") == 0:
        if status in ("401", "403", "429", "503"):   # the site turned the test away: nothing can be said about it
            print(json.dumps({"ok": False, "url": url, "error": "site refused Google's test (status " + status + "): skip this business", "maps": m, "verify": verify})); return
        add("PAGE_ERROR")
    if final.startswith("http://"): add("NOT_SECURE")
    if score("viewport-insight") == 0 or score("viewport") == 0: add("NOT_MOBILE_FRIENDLY")
    if score("document-title") == 0: add("NO_TITLE")
    if lcp_s and lcp_s >= 4.0: add("VERY_SLOW_MOBILE")
    if (data.get("loadingExperience") or {}).get("overall_category") == "SLOW": add("REAL_VISITORS_SLOW")
    if final.startswith("https://") and score("is-on-https") == 0 and items("is-on-https"): add("INSECURE_CONTENT", items("is-on-https"))
    hc, hd = box.get("http", ("", {}))
    hfinal = (hd.get("lighthouseResult") or {}).get("finalDisplayedUrl", "")
    if final.startswith("https://") and hc == "200" and hfinal.startswith("http://") and \
       urllib.parse.urlparse(hfinal).netloc.replace("www.", "") == pu.netloc.replace("www.", ""): add("NO_HTTPS_REDIRECT")
    if score("meta-description") == 0: add("NO_META_DESCRIPTION")
    if score("crawlable-anchors") == 0 and items("crawlable-anchors"): add("LINKS_GOOGLE_CANT_FOLLOW", items("crawlable-anchors"))
    if score("canonical") == 0: add("BROKEN_CANONICAL")
    if score("robots-txt") == 0 and items("robots-txt"): add("ROBOTS_TXT_ERRORS", items("robots-txt"))
    ttfb = num("server-response-time")
    if ttfb and ttfb >= 1000: add("SLOW_SERVER"); f["ttfb"] = round(ttfb / 1000, 1)
    tbt = num("total-blocking-time")
    if tbt and tbt >= 600: add("PAGE_FREEZES"); f["tbt"] = round(tbt / 1000, 1)
    cls = num("cumulative-layout-shift")
    if cls and cls >= 0.25: add("PAGE_JUMPS")
    tb = num("total-byte-weight")
    if tb and tb >= 5_000_000: add("HEAVY_PAGE"); f["mb"] = round(tb / 1_000_000)
    if score("errors-in-console") == 0 and items("errors-in-console"): add("BROWSER_ERRORS", items("errors-in-console"))
    sc, sd = box.get("sitemap", ("", {}))
    s_status = str((((sd.get("lighthouseResult") or {}).get("audits") or {}).get("http-status-code") or {}).get("displayValue") or "")
    if sc == "200" and s_status in ("404", "410"): add("NO_SITEMAP")   # the address answers "not found"; an XML sitemap makes the test refuse (NOT_HTML)
    if score("image-alt") == 0 and items("image-alt"): add("IMAGES_NO_DESCRIPTION", items("image-alt"))
    if score("target-size") == 0: add("TAP_TARGETS_TOO_SMALL")
    if score("color-contrast") == 0: add("TEXT_HARD_TO_READ")
    if score("meta-viewport") == 0 and "NOT_MOBILE_FRIENDLY" not in found: add("ZOOM_BLOCKED")
    waste = sum((i.get("wastedBytes") or 0) for i in (((au.get("image-delivery-insight") or {}).get("details") or {}).get("items") or []))
    if waste >= 500_000:
        add("OVERSIZED_IMAGES"); f["img"] = f"{round(waste / 1_000_000, 1)} MB" if waste >= 1_000_000 else f"{round(waste / 1000, -1):.0f} KB"
    if lcp_s and 2.5 < lcp_s < 4.0: add("SLOW_MOBILE")
    if score("link-text") == 0 and items("link-text"): add("VAGUE_LINK_TEXT", items("link-text"))
    found.sort(key=ORDER.index)
    if "PAGE_ERROR" in found:
        found = ["PAGE_ERROR"]   # everything else was measured on the error page, not on their site
        if not (m and m.get("match") == "strong" and m.get("same_site") is True) and verify["ok"]:
            verify.update(ok=False, hold_reason="website returns an error (" + status + ") and Google Maps does not confirm it is their current website")
    if not found or found[0] not in HEADLINE:
        found = []   # nothing serious enough to email about

    out = {"ok": True, "url": final, "top_problem": found[0] if found else "NONE", "all_problems": found,
           "mobile_load_seconds": lcp_s, "speed_score": pct("performance"), "seo_score": pct("seo"),
           "checked": lh.get("fetchTime", "")[:10]}
    if found:
        p, w, s, fx = wording(found[0], f)
        rest = found[1:]
        more = ""
        if len(rest) == 1: more = "It isn't the only problem. The same check also found " + wording(rest[0], f)[2] + "."
        elif rest: more = f"It isn't the only problem. The same check found {len(rest)} more, including " + wording(rest[0], f)[2] + "."
        out.update(problem=p, why=w, short=s, more=more, fix=fx,
                   shorts={c: wording(c, f)[2] for c in found}, fixes={c: wording(c, f)[3] for c in found[:4]})
    gcode, gline = maps_finding(m)
    out.update(maps_problem=gcode or "NONE", maps_line=gline, maps=m, verify=verify)
    print(json.dumps(out))

main()
