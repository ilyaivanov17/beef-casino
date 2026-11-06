#!/usr/bin/env python3
"""Check the structure and internal navigation of localized expert guides.

This is a structural regression check, not a substitute for native-language
editing, factual review, or confirmation by the named author.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GUIDE = "game-comparison.md"

LOCALES = {
    "de": ("Häufige Fragen", "Weiterlesen im Beef Casino"),
    "en": ("Frequently asked questions", "More from Beef Casino"),
    "pl": ("Najczęstsze pytania", "Przeczytaj także w Beef Casino"),
    "es": ("Preguntas frecuentes", "Más información en Beef Casino"),
    "pt": ("Perguntas frequentes", "Mais conteúdos no Beef Casino"),
    "ja": ("よくある質問", "Beef Casinoの関連記事"),
}


def main() -> int:
    errors: list[str] = []
    for locale, (faq_heading, internal_heading) in LOCALES.items():
        path = ROOT / "content" / locale / GUIDE
        if not path.is_file():
            errors.append(f"{locale}: missing {path.relative_to(ROOT)}")
            continue

        raw = path.read_text(encoding="utf-8")
        if not raw.startswith("---\n") or "\n---\n" not in raw[4:]:
            errors.append(f"{locale}: missing or malformed front matter")
            continue

        body = raw.split("\n---\n", 1)[1]
        lines = body.splitlines()
        headings = [line.strip() for line in lines if re.match(r"^#{2,6}\s+", line.strip())]
        numbered = [
            line for line in headings
            if re.match(r"^#{2,6}\s+\d{1,2}[.)]\s+", line)
        ]
        if len(numbered) < 7:
            errors.append(f"{locale}: expected at least 7 numbered sections, found {len(numbered)}")

        faq_index = next((i for i, line in enumerate(lines) if line.strip().lstrip("#").strip() == faq_heading), None)
        nav_index = next((i for i, line in enumerate(lines) if line.strip().lstrip("#").strip() == internal_heading), None)
        if faq_index is None:
            errors.append(f"{locale}: FAQ heading not found")
        elif nav_index is None or nav_index <= faq_index:
            errors.append(f"{locale}: internal navigation section must follow the FAQ")
        else:
            questions = [
                line for line in lines[faq_index + 1:nav_index]
                if re.match(r"^###\s+", line.strip())
            ]
            if len(questions) < 3:
                errors.append(f"{locale}: expected at least 3 FAQ questions, found {len(questions)}")

        if not any(f'{{{{< relref "{target}" >}}}}' in body
                   for target in ("slots", "bonus-calculator", "responsible-gaming")):
            errors.append(f"{locale}: missing internal Beef Casino guide links")
        if re.search(r"https?://", body):
            errors.append(f"{locale}: outbound source URL found; use an internal Beef Casino article instead")
        if re.search(r"(?m)^\s*(?:[-*]\s*)?(?:TODO|TBD|Lorem ipsum)\b", body):
            errors.append(f"{locale}: unresolved editorial placeholder found")

        print(f"{locale}: {len(numbered)} numbered sections; " +
              ("checks passed" if not any(e.startswith(locale + ":") for e in errors)
               else "review required"))

    if errors:
        print("\nExpert-guide coverage check failed:")
        for item in errors:
            print(f" - {item}")
        return 1
    print("All six localized expert guides pass the structural coverage check.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
