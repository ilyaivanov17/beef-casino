#!/usr/bin/env python3
"""Validate generated HTML SEO tags and public indexing policy."""
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit

BASE = "https://beef.slot-reviews.com/"
EXPECTED_ROBOTS = "index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1"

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
    is_redirect = any(a.get("http-equiv", "").lower() == "refresh" for a in metas)

    rel_parts = rel.parts
    if "authors" in rel_parts and not is_redirect:
        authors_index = rel_parts.index("authors")
        is_author_directory = (
            authors_index == len(rel_parts) - 2
            and rel_parts[-1] == "index.html"
        )
        if not is_author_directory:
            config_text = Path("hugo.toml").read_text(encoding="utf-8")
            if "authorProfilesIndexable = true" not in config_text:
                errors.append(
                    f"{rel}: individual author HTML output is forbidden until "
                    "authorProfilesIndexable is enabled after publisher confirmation"
                )

    if rel.as_posix() == "404.html" or is_redirect:
        continue
    if len(canonicals) != 1 or not canonicals[0].startswith(BASE):
        errors.append(f"{rel}: expected exactly one canonical under {BASE}, got {canonicals}")
    if "authors" in rel_parts and rel_parts[-1] == "index.html" and EXPECTED_ROBOTS not in robots:
        errors.append(f"{rel}: author directory must be indexable, expected robots={EXPECTED_ROBOTS}, got {robots}")
    elif EXPECTED_ROBOTS not in robots and not (rel.as_posix() == "404.html" or is_redirect):
        errors.append(f"{rel}: expected public page robots={EXPECTED_ROBOTS}, got {robots}")
    for href in alternates:
        if not href.startswith(BASE):
            errors.append(f"{rel}: hreflang points outside canonical domain: {href}")


redirects_path = Path("static/_redirects")
if not redirects_path.exists():
    errors.append("static/_redirects: missing Cloudflare Pages redirect rules")
else:
    redirect_rules = set()
    for line in redirects_path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#"):
            continue
        fields = stripped.split()
        if len(fields) >= 3:
            redirect_rules.add((fields[0], fields[1], fields[2]))
    for lang in ("de", "en", "pl", "es", "pt", "ja"):
        prefix = "" if lang == "de" else f"/{lang}"
        source = f"{prefix}/authors/:slug/"
        if any(rule[0] == source for rule in redirect_rules):
            errors.append(f"static/_redirects: published author profiles must not redirect from {source}")
    for lang in ("en", "pl", "es", "pt", "ja"):
        for legacy in ("editorial-policy", "contacts", "editorial"):
            source = f"/{lang}/{legacy}/"
            target = f"/{lang}/about/"
            if (source, target, "301") not in redirect_rules:
                errors.append(f"static/_redirects: missing localized legacy redirect {source} -> {target}")

AUTHOR_SLUGS = (
    "arthur-mustoe",
    "corey-levitan",
    "cristina-tudose",
    "dan-michalski",
    "dominic-field",
    "jon-pill",
    "marco-ibarra",
)
for lang in ("de", "en", "pl", "es", "pt", "ja"):
    lang_root = root if lang == "de" else root / lang
    for slug in AUTHOR_SLUGS:
        profile = lang_root / "authors" / slug / "index.html"
        if not profile.exists():
            errors.append(f"{lang}: missing published author profile {profile.relative_to(root)}")
            continue
        html = profile.read_text(encoding="utf-8", errors="replace")
        canonical = [attrs(t).get("href", "") for t in tags(html, "link") if attrs(t).get("rel", "").lower() == "canonical"]
        robots = [attrs(t).get("content", "").replace(" ", "").lower() for t in tags(html, "meta") if attrs(t).get("name", "").lower() == "robots"]
        expected_url = f"{BASE}{'' if lang == 'de' else lang + '/'}authors/{slug}/"
        if canonical != [expected_url]:
            errors.append(f"{profile.relative_to(root)}: expected canonical {expected_url}, got {canonical}")
        if EXPECTED_ROBOTS not in robots:
            errors.append(f"{profile.relative_to(root)}: expected indexable author profile, got robots={robots}")

for page in pages:
    html = page.read_text(encoding="utf-8", errors="replace")
    for anchor in tags(html, "a"):
        a = attrs(anchor)
        if "author" in a.get("rel", "").lower().split():
            href = a.get("href", "")
            if not href.startswith("/") and not href.startswith(BASE):
                errors.append(f"{page.relative_to(root)}: author byline must use a root-relative or canonical URL, got {href}")

headers = Path("static/_headers").read_text(encoding="utf-8")
header_lines = headers.splitlines()
root_block = []
in_root_block = False
for line in header_lines:
    if line.strip() == "/*":
        in_root_block = True
        continue
    if in_root_block and line and not line[0].isspace() and not line.lstrip().startswith("#"):
        break
    if in_root_block:
        root_block.append(line)
if re.search(r"(?im)^\s*X-Robots-Tag\s*:\s*noindex", "\n".join(root_block)):
    errors.append("static/_headers: root /* block must not set X-Robots-Tag noindex")

if errors:
    print("SEO OUTPUT AUDIT: FAIL")
    print("\n".join(errors[:100]))
    sys.exit(1)

print(f"SEO OUTPUT AUDIT: PASS ({len(pages)} HTML files scanned; canonical domain and indexability verified on public pages)")
