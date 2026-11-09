#!/usr/bin/env python3
from __future__ import annotations

import argparse
import json
import glob
import os
import re
import sys
import ast
from collections import defaultdict
import tomllib

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
LANGS = ("de", "en", "pl", "es", "pt", "ja")
PRIMARY_EDITORIAL_EMAIL = "info@beef-casino.com"
REQUIRED_FRONT_MATTER = {"title", "description", "seo_title", "type"}

UNRESOLVED_PUBLIC_PLACEHOLDERS = (
    r"contact details pending verification",
    r"Los datos de contacto se publicarán después de verificarlos",
    r"Os dados de contacto serão publicados após verificação",
    r"連絡先は確認後に掲載します",
    r"\[Kontaktadresse vor Veröffentlichung ergänzen\]",
    r"\[Ladungsfähige Anschrift vor Veröffentlichung ergänzen\]",
    r"\[\s*email\s+protected\s*\]",
    r"\[email\s*@\s*protected\]",
)

HARDCODED_TEMPLATE_MARKERS = (
    'aria-label="Primary navigation"',
    '<label class="sr-only" for="language-select">Language</label>',
    'aria-label="Breadcrumb"',
    'Ready to play?',
    'Prêt à jouer ?',
    '¿Listo para jugar?',
    'Erwachsene',
    'Adultes',
    'Adultos',
)

def read_front_matter(path):
    text = open(path, encoding="utf-8").read()
    if not text.startswith("---"):
        raise ValueError(f"{path}: missing YAML front matter")
    parts = text.split("---", 2)
    data = {}
    parent = None
    for line in parts[1].splitlines():
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        indent = len(line) - len(line.lstrip())
        if indent == 0:
            key, separator, value = line.partition(":")
            if not separator:
                continue
            parent = key.strip()
            value = value.strip()
            data[parent] = yaml_scalar(value) if value else ([] if parent == "screenshots" else {})
        elif parent == "screenshots" and line.strip().startswith("- "):
            data[parent].append(yaml_scalar(line.strip()[2:].strip()))
        elif parent in {"ui", "sitemap", "build"}:
            key, separator, value = line.strip().partition(":")
            if separator:
                data[parent][key.strip()] = yaml_scalar(value.strip())
    body = parts[2]
    return data, body

def yaml_scalar(value):
    if not value:
        return ""
    if value in {"true", "false"}:
        return value == "true"
    if value in {"null", "~"}:
        return None
    if value.startswith('"') and value.endswith('"'):
        try:
            return json.loads(value)
        except json.JSONDecodeError:
            return value[1:-1]
    if value.startswith("'") and value.endswith("'"):
        return value[1:-1].replace("''", "'")
    try:
        return ast.literal_eval(value)
    except (ValueError, SyntaxError):
        return value

def load_yaml(path):
    try:
        import yaml
    except ModuleNotFoundError as exc:
        raise RuntimeError("PyYAML is required to validate release-only YAML registers") from exc
    with open(path, encoding="utf-8") as stream:
        return yaml.safe_load(stream) or {}

def page_key(filename, content_root):
    relative = os.path.relpath(filename, content_root).replace(os.sep, "/")
    parts = relative.split("/")
    if len(parts) > 1 and parts[0] in LANGS:
        lang = parts[0]
        stem = "/".join(parts[1:])
        return stem[:-3] if stem.endswith(".md") else stem, lang
    stem = relative[:-3] if relative.endswith(".md") else relative
    return stem, "de"

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", default=ROOT)
    args = parser.parse_args()
    root = os.path.abspath(args.root)

    errors = []
    warnings = []

    with open(os.path.join(root, "hugo.toml"), "rb") as f:
        cfg = tomllib.load(f)

    settings = {}
    for lang in LANGS:
        suffix = "" if lang == "de" else f".{lang}"
        settings_path = os.path.join(root, "content", lang, "editorial", "settings.md")
        if not os.path.exists(settings_path):
            errors.append(f"Missing content/editorial/settings{suffix}.md")
            continue
        try:
            settings[lang], _ = read_front_matter(settings_path)
        except Exception as exc:
            errors.append(str(exc))
            continue
        for key in ("brand", "description", "author", "affiliate_cta", "affiliate_cta_bonus", "locale", "ui", "verification_status"):
            if not settings[lang].get(key):
                errors.append(f"{settings_path}: missing {key}")
        if settings[lang].get("layout_variant") not in {"proof-first", "editorial", "compact"}:
            errors.append(f"{settings_path}: invalid layout_variant")

    # The information portal has one canonical editorial/privacy contact across all locales.
    for lang, locale_settings in settings.items():
        if locale_settings.get("email") != PRIMARY_EDITORIAL_EMAIL:
            errors.append(
                f"content/{lang}/editorial/settings.md: email must be the single official contact {PRIMARY_EDITORIAL_EMAIL}"
            )

    if "de" in settings:
        reference_keys = set(settings["de"].get("ui", {}))
        for lang in ("en", "pl", "es", "pt", "ja"):
            if lang in settings:
                missing = sorted(reference_keys - set(settings[lang].get("ui", {})))
                if missing:
                    errors.append(f"content/editorial/settings.{lang}.md: missing ui keys {missing}")

    configured = tuple(cfg.get("languages", {}).keys())
    missing_lang_config = [lang for lang in LANGS if lang not in configured]
    if missing_lang_config:
        errors.append(f"Missing language config: {missing_lang_config}")

    pages = defaultdict(dict)
    for path in glob.glob(os.path.join(root, "content", "**", "*.md"), recursive=True):
        # Editorial settings are configuration records rendered with build.render=never, not public pages.
        if os.path.basename(os.path.dirname(path)) == "editorial" and os.path.basename(path).startswith("settings"):
            continue
        try:
            fm, body = read_front_matter(path)
        except Exception as exc:
            errors.append(str(exc))
            continue
        source_text = open(path, encoding="utf-8").read()
        # Report repeated long paragraphs as editorial warnings rather than failing the production build.
        paragraph_counts = defaultdict(int)
        for paragraph in re.split(r"\n\s*\n", body):
            normalized_paragraph = re.sub(r"\s+", " ", paragraph).strip()
            if len(normalized_paragraph) >= 160 and not normalized_paragraph.startswith(("|", "```", "<")):
                paragraph_counts[normalized_paragraph] += 1
        for paragraph, count in paragraph_counts.items():
            if count > 1:
                warnings.append(f"{path}: repeated paragraph appears {count} times: {paragraph[:120]}...")
        for placeholder in UNRESOLVED_PUBLIC_PLACEHOLDERS:
            if re.search(placeholder, source_text, flags=re.IGNORECASE):
                errors.append(f"{path}: unresolved public-facing placeholder: {placeholder}")
        # All editorial mail links must resolve to the single official site contact.
        for mailto_address in re.findall(r"""mailto:([^"'\s)>]+)""", source_text, flags=re.IGNORECASE):
            normalized_mailto = mailto_address.split("?", 1)[0].strip().lower()
            if normalized_mailto != PRIMARY_EDITORIAL_EMAIL:
                errors.append(
                    f"{path}: non-primary editorial mailto address {normalized_mailto}; use {PRIMARY_EDITORIAL_EMAIL}"
                )

        # Validate every local screenshot reference against Hugo's static directory.
        screenshots = fm.get("screenshots", [])
        if isinstance(screenshots, str):
            screenshots = [screenshots]
        for image_ref in screenshots or []:
            if isinstance(image_ref, str) and image_ref.startswith("/"):
                asset_path = os.path.join(root, "static", image_ref.lstrip("/"))
                if not os.path.isfile(asset_path):
                    errors.append(f"{path}: screenshot asset is missing: {image_ref}")

        # Non-rendered author profiles remain source content and must still pass locale/content checks.
        # Other build.render=never files are configuration records, not public pages.
        build_settings = fm.get("build", {})
        if (
            isinstance(build_settings, dict)
            and str(build_settings.get("render", "")).strip("'\"") == "never"
            and fm.get("type") != "author"
        ):
            continue
        key, lang = page_key(path, os.path.join(root, "content"))
        pages[key][lang] = path

        missing = REQUIRED_FRONT_MATTER - set(fm)
        if missing:
            errors.append(f"{path}: missing front matter keys {sorted(missing)}")

        if lang in ("en", "pl", "es", "pt", "ja") and re.search(r"\]\(/(?:en/|pl/|es/|pt/|ja/|de/)", open(path, encoding="utf-8").read()):
            errors.append(f"{path}: hardcoded language-prefixed internal link")

    for key, variants in sorted(pages.items()):
        for lang in LANGS:
            if lang not in variants:
                errors.append(f"{key}: missing {lang} translation")
        bodies = {}
        for lang, path in variants.items():
            try:
                _, body = read_front_matter(path)
                normalized = re.sub(r"\s+", " ", body).strip()
                bodies[lang] = normalized
            except Exception:
                continue
        for a in LANGS:
            for b in LANGS:
                if a < b and a in bodies and b in bodies and bodies[a] == bodies[b] and len(bodies[a]) > 80:
                    warnings.append(f"{key}: {a}/{b} bodies are identical; review translation")

    production_ready = bool(cfg.get("params", {}).get("productionReady", False))
    indexing_enabled = bool(cfg.get("params", {}).get("indexingEnabled", False))
    if production_ready and not indexing_enabled:
        errors.append("indexingEnabled must be true when productionReady=true")
    elif not indexing_enabled:
        warnings.append("Public indexing is disabled; enable indexingEnabled before publishing")
    author_profiles_indexable = bool(cfg.get("params", {}).get("authorProfilesIndexable", False))
    show_external_ratings = bool(cfg.get("params", {}).get("showExternalRatings", False))
    if production_ready:
        for lang, locale_settings in settings.items():
            if locale_settings.get("verification_status") != "verified":
                errors.append(f"productionReady=true requires verification_status=verified for locale {lang}")
            if locale_settings.get("contact_verification_required") is not False:
                errors.append(f"productionReady=true requires contact_verification_required=false for locale {lang}")
            if not locale_settings.get("email") or not locale_settings.get("address"):
                errors.append(f"productionReady=true requires verified email and address for locale {lang}")
        # This project is an independent information portal, not the casino operator.
        # operator_name is intentionally empty; publisher/legal details live on the approved legal page.
        affiliate_policy = cfg.get("params", {}).get("affiliatePolicy", "")
        affiliate_path = cfg.get("params", {}).get("affiliatePath", "")
        if affiliate_policy not in {"affiliate-links", "no-affiliate-links"}:
            errors.append("productionReady=true requires params.affiliatePolicy to be explicitly set to affiliate-links or no-affiliate-links")
        elif affiliate_policy == "affiliate-links":
            if affiliate_path != "/go/bonus":
                errors.append("affiliatePolicy=affiliate-links requires params.affiliatePath to be exactly /go/bonus")
        elif affiliate_policy == "no-affiliate-links":
            if affiliate_path:
                errors.append("affiliatePolicy=no-affiliate-links requires params.affiliatePath to remain empty")
        registry_path = os.path.join(root, "data", "site", "source-registry.yaml")
        registry = load_yaml(registry_path) if os.path.exists(registry_path) else {}
        registry_status = registry.get("status")
        if registry_status not in {"verified", "reviewed_with_scoped_limits"}:
            errors.append(
                "productionReady=true requires source-registry.yaml status=verified or reviewed_with_scoped_limits"
            )
        records = registry.get("records", [])
        if not records:
            errors.append("productionReady=true requires documented source-registry records")
        seen_record_keys = set()
        for record in records:
            if not isinstance(record, dict):
                errors.append("source-registry.yaml contains a non-object record")
                continue
            record_key = str(record.get("key", "unknown"))
            if record_key in seen_record_keys:
                errors.append(f"source-registry.yaml contains duplicate record key: {record_key}")
            seen_record_keys.add(record_key)
            publication_status = record.get("publication_status", "source_reviewed")
            if publication_status == "withheld":
                if not record.get("verification_note"):
                    errors.append(f"source-registry.yaml record {record_key}: withheld records need an explanatory note")
                warnings.append(f"source-registry.yaml record {record_key}: claim intentionally withheld pending a current source")
                continue
            if publication_status != "source_reviewed":
                errors.append(f"source-registry.yaml record {record_key}: unsupported publication_status {publication_status}")
                continue
            source_url = str(record.get("source_url", "")).strip()
            if not source_url.startswith("https://") or not record.get("last_verified"):
                errors.append(
                    f"source-registry.yaml record {record_key}: source_reviewed entries require an HTTPS source_url and last_verified date; mark intentionally unpublished entries as withheld"
                )
    if author_profiles_indexable:
        unconfirmed = []
        for lang in LANGS:
            author_files = glob.glob(os.path.join(root, "content", lang, "authors", "*.md"))
            for author_path in author_files:
                if os.path.basename(author_path).startswith("_"):
                    continue
                author_data, _ = read_front_matter(author_path)
                if (
                    not author_data.get("contributor_confirmed")
                    or not author_data.get("profile_permission_verified")
                    or author_data.get("noindex") is True
                ):
                    unconfirmed.append(f"{lang}/{author_data.get('title', os.path.basename(author_path))}")
        if unconfirmed:
            errors.append("authorProfilesIndexable=true requires contributor confirmation and profile_permission_verified=true for every localized author profile: " + ", ".join(unconfirmed[:30]))
    if show_external_ratings:
        reviews_path = os.path.join(root, "data", "site", "reviews.yaml")
        reviews_data = load_yaml(reviews_path) if os.path.exists(reviews_path) else {}
        editorial = reviews_data.get("editorial", {})
        if not editorial.get("score") or not reviews_data.get("sources"):
            errors.append("showExternalRatings=true requires a documented score and at least one source in data/site/reviews.yaml")

    # Keep quicklink card label/description text separate for screen readers and search text extraction.
    quicklink_template = os.path.join(root, "layouts", "_default", "index.html")
    if os.path.exists(quicklink_template):
        quicklink_text = open(quicklink_template, encoding="utf-8").read()
        if "</strong><small>" in quicklink_text:
            errors.append("layouts/_default/index.html: quicklink label and description must have a whitespace separator")

    for path in glob.glob(os.path.join(root, "layouts", "**", "*.html"), recursive=True):
        text = open(path, encoding="utf-8").read()
        for marker in HARDCODED_TEMPLATE_MARKERS:
            if marker in text:
                errors.append(f"{path}: hardcoded UI marker remains: {marker}")

    if os.path.exists(os.path.join(root, "public")):
        warnings.append("public/ exists; existing generated output is left untouched")

    # Legal/privacy/cookie pages are intentionally indexable in this build.
    for base in ("cookies", "datenschutz", "impressum"):
        for lang in LANGS:
            fn = f"content/{lang}/{base}.md"
            path = os.path.join(root, fn)
            if os.path.exists(path):
                fm, _ = read_front_matter(path)
                if fm.get("noindex") is True:
                    errors.append(f"{fn}: must not be noindex in indexable build")
                if isinstance(fm.get("sitemap"), dict) and fm["sitemap"].get("disable") is True:
                    errors.append(f"{fn}: must not disable sitemap in indexable build")

    print(f"Checked {len(pages)} logical pages x {len(LANGS)} languages")
    if warnings:
        print("\nWarnings:")
        for item in warnings:
            print(" -", item)

    if errors:
        print("\nErrors:")
        for item in errors:
            print(" -", item)
        return 1

    print("\nPASS")
    return 0

if __name__ == "__main__":
    sys.exit(main())
