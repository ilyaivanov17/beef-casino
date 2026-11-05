#!/usr/bin/env python3
"""Validate slot comparison data and enforce traceable RTP evidence."""
from __future__ import annotations

from datetime import date
from decimal import Decimal, InvalidOperation
from pathlib import Path
from urllib.parse import urlparse

import yaml

ROOT = Path(__file__).resolve().parents[1]
CATALOG_PATH = ROOT / "data" / "slot_catalog.yaml"
COMPARISON_PATH = ROOT / "data" / "slot_comparison.yaml"

class UniqueKeyLoader(yaml.SafeLoader):
    """Safe YAML loader that rejects duplicate keys instead of silently overwriting them."""


def construct_unique_mapping(loader, node, deep=False):
    loader.flatten_mapping(node)
    mapping = {}
    for key_node, value_node in node.value:
        key = loader.construct_object(key_node, deep=deep)
        try:
            duplicate = key in mapping
        except TypeError as exc:
            raise yaml.constructor.ConstructorError(
                "while constructing a mapping", node.start_mark,
                "found an unhashable mapping key", key_node.start_mark
            ) from exc
        if duplicate:
            raise yaml.constructor.ConstructorError(
                "while constructing a mapping", node.start_mark,
                f"found duplicate key ({key!r})", key_node.start_mark
            )
        mapping[key] = loader.construct_object(value_node, deep=deep)
    return mapping


UniqueKeyLoader.add_constructor(
    yaml.resolver.BaseResolver.DEFAULT_MAPPING_TAG, construct_unique_mapping
)


VALID_STATUSES = {
    "confirmed_on_provider_page",
    "conflict",
    "secondary_reference_only",
    "operator_rules_only",
    "operator_listing_only",
    "not_published_on_provider_source",
    "legacy_value_unverified",
    "multiple_provider_configurations",
    "market_specific_provider_value",
}

# A provider page can support mechanics, stake limits or release details without
# publishing an RTP. Keep the scope precise while allowing all valid non-RTP
# evidence types.
VALID_NON_RTP_PROVIDER_SCOPES = {
    "mechanics_only",
    "mechanics_and_stakes_only",
    "release_announcement_mechanics_only",
    "portfolio_listing_only",
}


def error(errors: list[str], slug: str, message: str) -> None:
    errors.append(f"{slug}: {message}")


def https_url(value: object) -> bool:
    if not isinstance(value, str) or not value.strip():
        return False
    parsed = urlparse(value.strip())
    return parsed.scheme == "https" and bool(parsed.netloc)


def valid_date(value: object) -> bool:
    if not isinstance(value, str):
        return False
    try:
        date.fromisoformat(value)
        return True
    except ValueError:
        return False


def decimal_value(value: object) -> Decimal | None:
    if isinstance(value, bool) or value is None:
        return None
    try:
        number = Decimal(str(value))
    except (InvalidOperation, ValueError):
        return None
    return number if number.is_finite() else None


def main() -> int:
    try:
        catalog = yaml.load(CATALOG_PATH.read_text(encoding="utf-8"), Loader=UniqueKeyLoader) or {}
        comparison = yaml.load(COMPARISON_PATH.read_text(encoding="utf-8"), Loader=UniqueKeyLoader) or {}
    except (OSError, yaml.YAMLError) as exc:
        print(f"ERROR: could not read slot comparison data: {exc}")
        return 1

    games = catalog.get("games", [])
    if not isinstance(games, list):
        print("ERROR: slot_catalog.yaml: games must be a list")
        return 1
    if not isinstance(comparison, dict):
        print("ERROR: slot_comparison.yaml must be a mapping")
        return 1

    errors: list[str] = []
    anchors: list[str] = []
    for index, game in enumerate(games):
        if not isinstance(game, dict):
            errors.append(f"catalogue entry {index + 1}: expected a mapping")
            continue
        anchor = game.get("anchor")
        if not isinstance(anchor, str) or not anchor.strip():
            errors.append(f"catalogue entry {index + 1}: missing anchor")
        else:
            anchors.append(anchor)

    if len(anchors) != len(set(anchors)):
        errors.append("slot_catalog.yaml: duplicate game anchors found")
    anchor_set = set(anchors)

    for slug in sorted(set(comparison) - anchor_set):
        error(errors, slug, "comparison record does not match a catalogue anchor")

    counts = {status: 0 for status in VALID_STATUSES}
    for slug, metric in comparison.items():
        if slug not in anchor_set:
            continue
        if not isinstance(metric, dict):
            error(errors, slug, "comparison record must be a mapping")
            continue

        status = metric.get("rtp_review_status")
        rtp = decimal_value(metric.get("rtp"))
        provider_rtp = decimal_value(metric.get("provider_rtp"))
        has_rtp = metric.get("rtp") is not None

        for field in ("provider_source_url", "rtp_source_url"):
            value = metric.get(field)
            if value and not https_url(value):
                error(errors, slug, f"{field} must be an absolute HTTPS URL")

        for field in ("checked", "provider_source_checked", "rtp_source_checked"):
            value = metric.get(field)
            if value and not valid_date(value):
                error(errors, slug, f"{field} must use YYYY-MM-DD")

        if has_rtp and (rtp is None or not (Decimal("0") < rtp <= Decimal("100"))):
            error(errors, slug, "rtp must be a numeric percentage greater than 0 and at most 100")
        if metric.get("provider_rtp") is not None and (
            provider_rtp is None or not (Decimal("0") < provider_rtp <= Decimal("100"))
        ):
            error(errors, slug, "provider_rtp must be a numeric percentage greater than 0 and at most 100")

        if has_rtp and not status:
            error(errors, slug, "RTP value has no rtp_review_status")
            continue
        if not status:
            continue
        if status not in VALID_STATUSES:
            error(errors, slug, f"unsupported rtp_review_status {status!r}")
            continue
        counts[status] += 1

        if status == "confirmed_on_provider_page":
            if rtp is None or provider_rtp is None:
                error(errors, slug, "provider-confirmed RTP requires both rtp and provider_rtp")
            elif rtp != provider_rtp:
                error(errors, slug, "confirmed provider_rtp must exactly match the displayed rtp")
            if metric.get("rtp_source_type") != "provider_page":
                error(errors, slug, "provider-confirmed RTP requires rtp_source_type=provider_page")
            if not https_url(metric.get("rtp_source_url")):
                error(errors, slug, "provider-confirmed RTP requires rtp_source_url")
            if not valid_date(metric.get("rtp_source_checked")):
                error(errors, slug, "provider-confirmed RTP requires rtp_source_checked")
            if not https_url(metric.get("provider_source_url")):
                error(errors, slug, "provider-confirmed RTP requires provider_source_url")
            if not valid_date(metric.get("provider_source_checked")):
                error(errors, slug, "provider-confirmed RTP requires provider_source_checked")

        elif status == "conflict":
            if rtp is None or provider_rtp is None or rtp == provider_rtp:
                error(errors, slug, "conflict status requires two different numeric RTP values")
            if metric.get("rtp_source_type") != "provider_page":
                error(errors, slug, "conflict status requires rtp_source_type=provider_page")
            if not https_url(metric.get("rtp_source_url")):
                error(errors, slug, "conflict status requires rtp_source_url")
            if not valid_date(metric.get("rtp_source_checked")):
                error(errors, slug, "conflict status requires rtp_source_checked")
            if not https_url(metric.get("provider_source_url")):
                error(errors, slug, "conflict status requires provider_source_url")
            if not valid_date(metric.get("provider_source_checked")):
                error(errors, slug, "conflict status requires provider_source_checked")
            if not str(metric.get("rtp_review_note", "")).strip():
                error(errors, slug, "conflict status requires an explanatory rtp_review_note")

        elif status in {"operator_rules_only", "operator_listing_only"}:
            if rtp is None:
                error(errors, slug, "operator-published RTP status requires an RTP value")
            if provider_rtp is not None:
                error(errors, slug, "operator-published RTP must not be labelled as provider_rtp")
            expected_source_type = (
                "operator_game_rules" if status == "operator_rules_only"
                else "operator_game_listing"
            )
            if metric.get("rtp_source_type") != expected_source_type:
                error(errors, slug, f"{status} requires rtp_source_type={expected_source_type}")
            if not https_url(metric.get("rtp_source_url")):
                error(errors, slug, f"{status} requires rtp_source_url")
            if not valid_date(metric.get("rtp_source_checked")):
                error(errors, slug, f"{status} requires rtp_source_checked")
            if not str(metric.get("rtp_review_note", "")).strip():
                error(errors, slug, f"{status} requires an explanatory rtp_review_note")
            # Operator game rules/listings are primary evidence for that
            # operator's offering, not a manufacturer-wide configuration.
            if metric.get("provider_source_url"):
                if not https_url(metric.get("provider_source_url")):
                    error(errors, slug, "operator record provider_source_url must be HTTPS")
                if not valid_date(metric.get("provider_source_checked")):
                    error(errors, slug, "operator record provider source requires provider_source_checked")
                if metric.get("provider_source_scope") not in VALID_NON_RTP_PROVIDER_SCOPES:
                    error(errors, slug, "operator record provider source must declare its non-RTP scope")

        elif status == "secondary_reference_only":
            if rtp is None:
                error(errors, slug, "secondary reference status requires an RTP value")
            if metric.get("rtp_source_type") != "secondary_database":
                error(errors, slug, "secondary reference status requires rtp_source_type=secondary_database")
            if not https_url(metric.get("rtp_source_url")):
                error(errors, slug, "secondary reference status requires rtp_source_url")
            if not valid_date(metric.get("rtp_source_checked")):
                error(errors, slug, "secondary reference status requires rtp_source_checked")
            if not str(metric.get("rtp_review_note", "")).strip():
                error(errors, slug, "secondary reference status requires an explanatory rtp_review_note")
            # A secondary RTP reference can coexist with a provider-owned source
            # for game identity or mechanics. Never imply that it confirms RTP.
            if metric.get("provider_source_url"):
                if not https_url(metric.get("provider_source_url")):
                    error(errors, slug, "secondary record provider_source_url must be HTTPS")
                if not valid_date(metric.get("provider_source_checked")):
                    error(errors, slug, "secondary record provider source requires provider_source_checked")
                if metric.get("provider_source_scope") not in VALID_NON_RTP_PROVIDER_SCOPES:
                    error(errors, slug, "secondary record provider source must declare its non-RTP scope")

        elif status == "legacy_value_unverified":
            if rtp is None:
                error(errors, slug, "legacy unverified status requires an RTP value")
            if metric.get("rtp_source_type") != "legacy_profile_record":
                error(errors, slug, "legacy unverified status requires rtp_source_type=legacy_profile_record")
            if not valid_date(metric.get("checked")):
                error(errors, slug, "legacy unverified status requires a checked date")
            if not str(metric.get("rtp_review_note", "")).strip():
                error(errors, slug, "legacy unverified status requires an explanatory rtp_review_note")
            # A provider page may support game identification or mechanics without
            # supporting the legacy RTP figure. Require that scope to be explicit.
            if metric.get("provider_source_url"):
                if not valid_date(metric.get("provider_source_checked")):
                    error(errors, slug, "legacy provider source requires provider_source_checked")
                if metric.get("provider_source_scope") not in VALID_NON_RTP_PROVIDER_SCOPES:
                    error(errors, slug, "legacy provider source must declare a non-RTP evidence scope")

        elif status == "not_published_on_provider_source":
            if has_rtp or metric.get("provider_rtp") is not None:
                error(errors, slug, "not-published status must not carry an RTP value")
            if not https_url(metric.get("provider_source_url")):
                error(errors, slug, "not-published status requires provider_source_url")
            if not valid_date(metric.get("provider_source_checked")):
                error(errors, slug, "not-published status requires provider_source_checked")
            if metric.get("provider_source_scope") not in VALID_NON_RTP_PROVIDER_SCOPES:
                error(
                    errors,
                    slug,
                    "not-published status must declare a supported non-RTP provider source scope",
                )

        elif status == "multiple_provider_configurations":
            options = metric.get("provider_rtp_options")
            if has_rtp or metric.get("provider_rtp") is not None:
                error(errors, slug, "multiple-configuration status must not select one RTP value")
            if not isinstance(options, list) or len(options) < 2:
                error(errors, slug, "multiple-configuration status requires at least two provider_rtp_options")
            else:
                for option in options:
                    value = decimal_value(option)
                    if value is None or not (Decimal("0") < value <= Decimal("100")):
                        error(errors, slug, "each provider_rtp_options item must be a percentage greater than 0 and at most 100")
            if metric.get("rtp_source_type") != "provider_page":
                error(errors, slug, "multiple-configuration status requires rtp_source_type=provider_page")
            if not https_url(metric.get("provider_source_url")) or not https_url(metric.get("rtp_source_url")):
                error(errors, slug, "multiple-configuration status requires provider_source_url and rtp_source_url")
            if not valid_date(metric.get("provider_source_checked")) or not valid_date(metric.get("rtp_source_checked")):
                error(errors, slug, "multiple-configuration status requires provider_source_checked and rtp_source_checked")
            if not str(metric.get("rtp_review_note", "")).strip():
                error(errors, slug, "multiple-configuration status requires an explanatory rtp_review_note")
            variant_context = metric.get("rtp_variant_context")
            if metric.get("provider_source_url") != metric.get("rtp_source_url") and not isinstance(variant_context, dict):
                error(errors, slug, "different provider RTP source URLs require localized rtp_variant_context")
            if variant_context is not None:
                if not isinstance(variant_context, dict):
                    error(errors, slug, "rtp_variant_context must be a localized mapping")
                else:
                    for language in ("de", "en", "pl", "es", "pt", "ja"):
                        if not str(variant_context.get(language, "")).strip():
                            error(errors, slug, f"rtp_variant_context requires non-empty {language} text")

        elif status == "market_specific_provider_value":
            if rtp is None or provider_rtp is None or rtp != provider_rtp:
                error(errors, slug, "market-specific status requires matching rtp and provider_rtp values")
            if not str(metric.get("rtp_market", "")).strip() or not str(metric.get("rtp_game_id", "")).strip():
                error(errors, slug, "market-specific status requires rtp_market and rtp_game_id")
            if metric.get("rtp_source_type") != "provider_page":
                error(errors, slug, "market-specific status requires rtp_source_type=provider_page")
            if not https_url(metric.get("provider_source_url")) or not https_url(metric.get("rtp_source_url")):
                error(errors, slug, "market-specific status requires provider_source_url and rtp_source_url")
            if not valid_date(metric.get("provider_source_checked")) or not valid_date(metric.get("rtp_source_checked")):
                error(errors, slug, "market-specific status requires provider_source_checked and rtp_source_checked")
            if not str(metric.get("rtp_review_note", "")).strip():
                error(errors, slug, "market-specific status requires an explanatory rtp_review_note")

        min_stake = decimal_value(metric.get("min_stake"))
        max_stake = decimal_value(metric.get("max_stake"))
        if metric.get("min_stake") is not None and min_stake is None:
            error(errors, slug, "min_stake must be numeric")
        if metric.get("max_stake") is not None and max_stake is None:
            error(errors, slug, "max_stake must be numeric")
        if min_stake is not None and max_stake is not None and min_stake > max_stake:
            error(errors, slug, "min_stake cannot exceed max_stake")

        has_min_stake = metric.get("min_stake") is not None
        has_max_stake = metric.get("max_stake") is not None
        stake_currency = metric.get("stake_currency")
        stake_review_status = metric.get("stake_review_status")
        if has_min_stake != has_max_stake:
            error(errors, slug, "min_stake and max_stake must be supplied together")
        if has_min_stake and has_max_stake:
            if stake_currency:
                if not (
                    isinstance(stake_currency, str)
                    and len(stake_currency) == 3
                    and stake_currency.isalpha()
                    and stake_currency.isupper()
                ):
                    error(errors, slug, "stake_currency must be a 3-letter uppercase currency code")
                if stake_review_status != "confirmed_on_provider_page":
                    error(errors, slug, "a documented stake currency requires stake_review_status=confirmed_on_provider_page")
                if not https_url(metric.get("provider_source_url")):
                    error(errors, slug, "a documented stake currency requires provider_source_url")
                if not valid_date(metric.get("provider_source_checked")):
                    error(errors, slug, "a documented stake currency requires provider_source_checked")
            elif stake_review_status != "currency_unverified" or not str(metric.get("stake_review_note", "")).strip():
                error(errors, slug, "stake values without a documented currency must be marked currency_unverified with an explanatory note")
        elif stake_currency or stake_review_status:
            error(errors, slug, "stake currency metadata requires both min_stake and max_stake")

    if errors:
        print("ERROR: slot comparison evidence checks failed:")
        for item in errors:
            print(f" - {item}")
        return 1

    populated = sum(1 for record in comparison.values() if isinstance(record, dict) and record.get("rtp") is not None)
    print(
        "OK: slot comparison evidence checks passed — "
        f"{len(anchors)} catalogue games, {len(comparison)} comparison records, "
        f"{populated} RTP values; "
        + ", ".join(f"{status}={count}" for status, count in sorted(counts.items()))
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
