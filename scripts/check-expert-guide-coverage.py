#!/usr/bin/env python3
"""Guard the structure of the six localized expert slot-comparison guides.

This is a structural regression check, not a substitute for native-language
editing or factual review. It prevents a locale from silently losing most of
the core sections, FAQ coverage, or its essential references.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GUIDE = "game-comparison.md"

LOCALES = {
    "de": (r"^#{2,3}\s+Häufige Fragen\s*$", r"^#{2,3}\s+Quellen und weiterführende Informationen\s*$"),
    "en": (r"^#{2,3}\s+Frequently asked questions\s*$", r"^#{2,3}\s+Sources and further reading\s*$"),
    "pl": (r"^#{2,3}\s+Najczęstsze pytania\s*$", r"^#{2,3}\s+Źródła\s*$"),
    "es": (r"^#{2,3}\s+Preguntas frecuentes\s*$", r"^#{2,3}\s+Fuentes\s*$"),
    "pt": (r"^#{2,3}\s+Perguntas frequentes\s*$", r"^#{2,3}\s+Fontes e leitura adicional\s*$"),
    "ja": (r"^#{2,3}\s+よくある質問\s*$", r"^#{2,3}\s+出典・参考資料\s*$"),
}


def main() -> int:
    errors: list[str] = []
    for locale, (faq_pattern, source_pattern) in LOCALES.items():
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
        heading_lines = [line.strip() for line in lines if re.match(r"^#{2,6}\s+", line.strip())]
        numbered = [
            line for line in heading_lines
            if re.match(r"^#{2,6}\s+\d{1,2}[.)]\s+", line)
        ]
        if len(numbered) < 7:
            errors.append(f"{locale}: expected at least 7 numbered expert sections, found {len(numbered)}")

        faq_re = re.compile(faq_pattern)
        source_re = re.compile(source_pattern)
        faq_index = next((i for i, line in enumerate(lines) if faq_re.match(line.strip())), None)
        source_index = next((i for i, line in enumerate(lines) if source_re.match(line.strip())), None)
        if faq_index is None:
            errors.append(f"{locale}: FAQ section heading not found")
        elif source_index is None or source_index <= faq_index:
            errors.append(f"{locale}: source section must follow the FAQ section")
        else:
            questions = [
                line for line in lines[faq_index + 1:source_index]
                if re.match(r"^###\s+", line.strip())
            ]
            if len(questions) < 3:
                errors.append(f"{locale}: expected at least 3 FAQ questions, found {len(questions)}")

        if not re.search(r"\]\(https://www\.gamblingcommission\.gov\.uk/", body):
            errors.append(f"{locale}: missing UK Gambling Commission reference")
        if not re.search(r"\]\(https://developers\.google\.com/search/docs/fundamentals/creating-helpful-content", body):
            errors.append(f"{locale}: missing Google Search Central people-first content reference")
        if re.search(r"(?m)^\\s*(?:[-*]\\s*)?(?:TODO|TBD|Lorem ipsum)\\b", body):
            errors.append(f"{locale}: unresolved editorial placeholder found")

        print(f"{locale}: {len(numbered)} numbered sections; " +
              ("FAQ/reference checks passed" if not any(e.startswith(locale + ":") for e in errors)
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
