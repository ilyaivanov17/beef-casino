# Beef Casino — production audit and launch readiness

Last reconciled: 2026-11-02  
Scope: repository configuration, Hugo templates, generated production build, six configured locales, SEO metadata, mobile smoke tests, and release controls.

## Current release status

**Pre-launch; not approved for indexing or public launch.**

The repository configuration is authoritative for the current state:
- `productionReady = false`
- `indexingEnabled = false`
- `authorProfilesIndexable = false`
- Operator name, contact email, phone and address are blank in localized editorial settings.
- Editorial settings use `verification_status: pending_verification` and `contact_verification_required: true`.
- Affiliate URLs are blank; partner CTAs must remain hidden when no destination is configured.
- The approved production canonical domain is `https://beef.slot-reviews.com/`.

Older statements in this file claiming owner approval of legal/operator details, promotional codes or source records are **superseded and must not be relied on**. No approval is inferred from historical notes, prior build flags, placeholder content, or the existence of a page.

## Verified technical work

- Six configured locales: German, English, Polish, Spanish, Portuguese and Japanese.
- Hugo production build and generated SEO checks passed in GitHub Actions run [41393612961](https://github.com/ilyaivanov17/beef-casino/actions/runs/41393612961) for commit `5ecc57abb06c5d2807e02318572f8f24e54410bf`.
- Mobile Playwright smoke tests passed in that run.
- Generated content pages use the approved canonical host and remain `noindex,follow,noarchive`.
- Cloudflare preview HTML-head checks passed on all six locale homepages and `/en/bonuses/`: canonical, robots meta and absolute hreflang values matched the expected production domain.
- The production homepage returned the expected canonical and noindex meta directive during the latest spot check.
- A live preview check did not independently establish the exact Cloudflare deployment commit SHA.

## Outstanding release gates

### Operator, legal and contact verification
- Confirm the legal entity responsible for the website and its jurisdiction.
- Verify operator identity and licence claims only against authoritative registers and current official records.
- Confirm legal notice, privacy policy, responsible-gambling information and contact channels with the responsible entity.
- Verify affiliate relationships and disclosures; do not publish partner links until destination and commercial relationship are confirmed.
- Remove or correct any placeholder, unsupported or contradictory statements.

### Editorial and factual verification
- Verify bonus values, wagering rules, expiry, game contribution, payment methods, limits and processing times against dated primary sources.
- Check jurisdiction and account-specific limitations.
- Verify game metadata and RTP against the correct game version/provider documentation.
- Complete native-language editorial review for all six locales. Existing editorial checklists are not proof of source verification or professional translation.
- Confirm author identity, profile accuracy, permissions and approval before presenting contributors as authors or reviewers of specific work. A profile or byline is not proof of personal testing or approval.

### Technical release checks
- Complete route-level desktop, tablet and mobile visual review in all locales.
- Check response headers, redirects, 404 behavior, canonical/hreflang consistency and sitemap output on the deployed build.
- Measure Core Web Vitals and verify caching, compression, image sizing and security headers.
- Configure monitoring, backups and a tested rollback procedure.

## Release rule

Keep the production branch unchanged, keep indexing disabled, and do not merge the pre-launch PR or change author indexability until the outstanding factual/legal checks are complete and the site owner explicitly approves the launch. A successful build is a technical result, not legal or editorial approval.
