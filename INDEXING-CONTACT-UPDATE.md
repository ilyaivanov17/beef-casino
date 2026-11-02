# Indexing and contact status — current

Last reconciled: 2026-11-02

The older notes in this file describing indexing as enabled are superseded.

## Current configuration

- Production domain: `https://beef.slot-reviews.com/`
- `params.productionReady = false`
- `params.indexingEnabled = false`
- `params.authorProfilesIndexable = false`
- HTML robots metadata remains `noindex,follow,noarchive`.
- Static hosting headers include a site-wide `X-Robots-Tag: noindex, follow`.
- The production site is not approved for search indexing.

## Contact and operator verification

Localized editorial settings currently leave operator name, email, phone and address blank and retain `verification_status: pending_verification` plus `contact_verification_required: true`.

These values must be verified against authoritative records before publication. Do not populate them from guesses, historical audit notes or generic templates.

## Release rule

Do not enable indexing, submit the sitemap for indexing, or describe the site as launch-approved until operator/legal/contact verification and editorial review are complete and the site owner explicitly approves launch. A technical configuration flag or successful build is not evidence of factual or legal verification.
