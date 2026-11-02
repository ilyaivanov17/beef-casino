#!/usr/bin/env python3
"""Validate generated SEO head tags against the pre-launch production policy."""
from html.parser import HTMLParser
from pathlib import Path
import sys

BASE = "https://beef.slot-reviews.com/"
EXPECTED_ROBOTS = "noindex,follow,noarchive"

class HeadAudit(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonicals = []
        self.robots = []
        self.hreflang = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "link" and a.get("rel", "").lower() == "canonical":
            self.canonicals.append(a.get("href", ""))
        if tag == "link" and a.get("rel", "").lower() == "alternate" and a.get("hreflang"):
            self.hreflang.append(a.get("href", ""))
        if tag == "meta" and a.get("name", "").lower() == "robots":
            self.robots.append(a.get("content", "").replace(" ", "").lower())

root = Path("public")
pages = sorted(root.rglob("*.html"))
if not pages:
    sys.exit("ERROR: no generated HTML files found")

errors = []
for page in pages:
    audit = HeadAudit()
    audit.feed(page.read_text(encoding="utf-8", errors="replace"))
    rel = page.relative_to(root)
    if len(audit.canonicals) != 1 or not audit.canonicals[0].startswith(BASE):
        errors.append(f"{rel}: expected exactly one canonical under {BASE}, got {audit.canonicals}")
    if EXPECTED_ROBOTS not in audit.robots:
        errors.append(f"{rel}: expected robots={EXPECTED_ROBOTS}, got {audit.robots}")
    for href in audit.hreflang:
        if not href.startswith(BASE):
            errors.append(f"{rel}: hreflang points outside canonical domain: {href}")

headers = Path("static/_headers").read_text(encoding="utf-8")
if "X-Robots-Tag: noindex, follow" not in headers:
    errors.append("static/_headers: missing site-wide X-Robots-Tag noindex safeguard")

if errors:
    print("SEO OUTPUT AUDIT: FAIL")
    print("\\n".join(errors[:100]))
    sys.exit(1)

print(f"SEO OUTPUT AUDIT: PASS ({len(pages)} HTML pages; canonical domain and noindex verified)")
