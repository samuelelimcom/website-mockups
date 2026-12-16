#!/usr/bin/env python3
"""Quick SEO audit of one home page with Google PageSpeed Insights (mobile).

Usage: python3 -I tools/seo-audit.py <url>
Prints ONE line of JSON: the single most serious problem (code + plain facts)
and the raw checks behind it. Never prints the page or the full PSI report.
"""
import json, subprocess, sys, tempfile, os, urllib.parse

ORDER = [  # most serious first
    "BLOCKED_FROM_GOOGLE", "PAGE_ERROR", "NOT_SECURE", "NOT_MOBILE_FRIENDLY",
    "NO_TITLE", "VERY_SLOW_MOBILE", "NO_META_DESCRIPTION", "TEXT_TOO_SMALL", "SLOW_MOBILE",
]

def main():
    if len(sys.argv) < 2:
        print(json.dumps({"ok": False, "error": "usage: seo-audit.py <url>"})); return
    url = sys.argv[1]
    q = urllib.parse.urlencode([("url", url), ("strategy", "mobile"), ("category", "SEO"),
                                ("category", "PERFORMANCE"), ("category", "BEST_PRACTICES")]
                               + ([("key", os.environ["PSI_API_KEY"])] if os.environ.get("PSI_API_KEY") else []))
    fd, path = tempfile.mkstemp(suffix=".json"); os.close(fd)
    try:
        code = subprocess.run(["curl", "-s", "--max-time", "120", "-o", path, "-w", "%{http_code}",
                               "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?" + q],
                              capture_output=True, text=True).stdout.strip()
        try:
            data = json.load(open(path))
        except Exception:
            data = {}
    finally:
        os.remove(path)
    if code != "200" or "lighthouseResult" not in data:
        msg = (data.get("error") or {}).get("message", "")[:200]
        print(json.dumps({"ok": False, "url": url, "http": code, "error": msg or "no result"})); return

    lh = data["lighthouseResult"]
    a = lh.get("audits", {})
    score = lambda k: (a.get(k) or {}).get("score")
    final = lh.get("finalDisplayedUrl") or lh.get("finalUrl") or url
    if lh.get("runtimeError", {}).get("code"):
        print(json.dumps({"ok": False, "url": url, "error": lh["runtimeError"].get("message", "")[:200]})); return
    lcp = (a.get("largest-contentful-paint") or {}).get("numericValue")
    lcp_s = round(lcp / 1000, 1) if lcp else None
    cats = lh.get("categories", {})
    pct = lambda k: round((cats.get(k) or {}).get("score", 0) * 100) if (cats.get(k) or {}).get("score") is not None else None

    found = []
    if score("is-crawlable") == 0: found.append("BLOCKED_FROM_GOOGLE")
    if score("http-status-code") == 0: found.append("PAGE_ERROR")
    if final.startswith("http://"): found.append("NOT_SECURE")
    if score("viewport") == 0: found.append("NOT_MOBILE_FRIENDLY")
    if score("document-title") == 0: found.append("NO_TITLE")
    if lcp_s and lcp_s >= 4.0: found.append("VERY_SLOW_MOBILE")
    if score("meta-description") == 0: found.append("NO_META_DESCRIPTION")
    if score("font-size") == 0: found.append("TEXT_TOO_SMALL")
    if lcp_s and 2.5 < lcp_s < 4.0: found.append("SLOW_MOBILE")
    found.sort(key=ORDER.index)

    print(json.dumps({
        "ok": True, "url": final, "top_problem": found[0] if found else "NONE",
        "all_problems": found, "mobile_load_seconds": lcp_s,
        "speed_score": pct("performance"), "seo_score": pct("seo"),
        "checked": lh.get("fetchTime", "")[:10],
    }))

main()
