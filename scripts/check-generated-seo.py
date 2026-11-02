#!/usr/bin/env python3
"""Validate generated HTML SEO tags against the pre-launch policy."""
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit

BASE = "https://beef.slot-reviews.com/"
EXPECTED_ROBOTS = "noindex,follow,noarchive"

def tags(html, name):
    return re.findall(r"<" + re.escape(name) + r"\b[^>]*>", html, flags=re.IGNORECASE)

def attrs(tag):
    found = {}
    for match in re.finditer(r"""([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))""", tag):
        found[match.group(1).lower()] = next(v for v in match.groups()[1:] if v is not None)
    return found

root = Path("public")
pages = sorted(root.rglob("*.html"))
if not pages:
    sys.exit("ERROR: no generated HTML files found")

errors = []
for page in pages:
    html = page.read_text(encoding="utf-8", errors="replace")
    rel = page.relative_to(root)
    links = [attrs(t) for t in tags(html, "link")]
    metas = [attrs(t) for t in tags(html, "meta")]
    canonicals = [a.get("href", "") for a in links if a.get("rel", "").lower() == "canonical"]
    alternates = [a.get("href", "") for a in links if a.get("rel", "").lower() == "alternate" and a.get("hreflang")]
    robots = [a.get("content", "").replace(" ", "").lower() for a in metas if a.get("name", "").lower() == "robots"]
    refresh_contents = [a.get("content", "") for a in metas if a.get("http-equiv", "").lower() == "refresh"]
    redirect_targets = []
    for refresh in refresh_contents:
        match = re.search(r"(?i)url\\s*=\\s*(.*)$", refresh)
        if match:
            redirect_targets.append(match.group(1).strip().strip("'").strip('"'))
    is_redirect = bool(refresh_contents)

    rel_parts = rel.parts
    if "authors" in rel_parts:
        authors_index = rel_parts.index("authors")
        is_author_directory = (
            authors_index == len(rel_parts) - 2
            and rel_parts[-1] == "index.html"
        )
        if not is_author_directory:
            lang = rel_parts[0] if rel_parts[0] in {"en", "pl", "es", "pt", "ja"} else "de"
            expected_about_path = f"/{lang}/about" if lang != "de" else "/about"
            target = urlsplit(redirect_targets[0]) if len(redirect_targets) == 1 else None
            safe_about_redirect = (
                is_redirect
                and len(redirect_targets) == len(refresh_contents) == 1
                and target is not None
                and target.path.rstrip("/") == expected_about_path
                and target.hostname in (None, "beef.slot-reviews.com")
            )
            if not safe_about_redirect:
                errors.append(
                    f"{rel}: unverified individual author profile content was generated; "
                    f"only a redirect to {expected_about_path}/ is allowed"
                )

    if rel.as_posix() == "404.html" or is_redirect:
        continue
    if len(canonicals) != 1 or not canonicals[0].startswith(BASE):
        errors.append(f"{rel}: expected exactly one canonical under {BASE}, got {canonicals}")
    if EXPECTED_ROBOTS not in robots:
        errors.append(f"{rel}: expected robots={EXPECTED_ROBOTS}, got {robots}")
    for href in alternates:
        if not href.startswith(BASE):
            errors.append(f"{rel}: hreflang points outside canonical domain: {href}")

headers = Path("static/_headers").read_text(encoding="utf-8")
if "X-Robots-Tag: noindex, follow" not in headers:
    errors.append("static/_headers: missing site-wide X-Robots-Tag noindex safeguard")

if errors:
    print("SEO OUTPUT AUDIT: FAIL")
    print("\n".join(errors[:100]))
    sys.exit(1)

print(f"SEO OUTPUT AUDIT: PASS ({len(pages)} HTML files scanned; canonical domain and noindex verified on content pages)")
