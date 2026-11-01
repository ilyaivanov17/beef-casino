#!/usr/bin/env python3
"""Validate the single-source bonus data file without asserting live validity."""
from pathlib import Path
import sys
import tomllib
try:
    import yaml
except ImportError:
    sys.exit("ERROR: PyYAML is required (python -m pip install PyYAML).")

path = Path("data/bonuses.yaml")
if not path.is_file():
    sys.exit("ERROR: data/bonuses.yaml is missing.")
items = yaml.safe_load(path.read_text(encoding="utf-8"))
if items is None:
    items = []
if not isinstance(items, list):
    sys.exit("ERROR: data/bonuses.yaml must be a YAML list.")
config = tomllib.loads(Path("hugo.toml").read_text(encoding="utf-8"))
production_ready = bool(config.get("params", {}).get("productionReady", False))
if production_ready and len(items) != 3:
    sys.exit("ERROR: productionReady=true requires exactly three verified offer records.")
if not production_ready and not items:
    print("OK: no bonus records are published while the project is in pre-launch mode.")
    raise SystemExit(0)
if len(items) != 3:
    sys.exit("ERROR: provide exactly three offer records or leave the list empty before launch.")
seen = set()
for item in items:
    if not isinstance(item, dict):
        sys.exit("ERROR: each bonus must be a YAML mapping.")
    for key in ("code", "amount", "status", "source_url", "expires"):
        if key not in item:
            sys.exit(f"ERROR: bonus record missing '{key}'.")
    if not item["code"] or not item["amount"]:
        sys.exit("ERROR: each bonus needs a code and display amount.")
    if item["code"] in seen:
        sys.exit(f"ERROR: duplicate promo code '{item['code']}'.")
    seen.add(item["code"])
    if item["status"] == "verified" and not item["source_url"]:
        sys.exit(f"ERROR: verified bonus '{item['code']}' needs a source_url.")
print(f"OK: {len(items)} bonus records validated; verification status is not inferred.")
