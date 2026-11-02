# Beef Casino — content QA status

Last reconciled: 2026-11-02

## Scope and current state

- Six configured locales: de, en, pl, es, pt and ja.
- The repository contains localized game and expert-guide content. File presence and valid front matter do not establish factual accuracy, translation quality, author approval or publication readiness.
- Expert-guide content retains `editorial-review-pending` status where specified.
- The editorial verification checklist is a review aid, not evidence that the underlying claims have been checked against primary sources.
- Version-, jurisdiction-, account- and operator-dependent RTP, bonus, legal and payment details require current source verification.
- Native-language review is still required. Existing language coverage must not be described as full professional translation QA.

## Technical checks

The latest recorded GitHub Actions run [41393612961](https://github.com/ilyaivanov17/beef-casino/actions/runs/41393612961) passed the Hugo production build, generated SEO checks, sitemap validation, public-output leak check and mobile Playwright smoke tests for commit `5ecc57abb06c5d2807e02318572f8f24e54410bf`.

## Publication gates

Before a page is treated as publication-ready:
1. Verify factual claims against current primary sources and record source URL plus access/review date.
2. Check jurisdiction, game/version and account-specific qualifications.
3. Review the complete page in its target language, including headings, image text, alt text, metadata, FAQs and UI labels.
4. Confirm author attribution and any required author approval; do not imply personal testing without evidence.
5. Record reviewer, date, scope and unresolved issues.

Do not infer publication approval from automated checks, the presence of an author field, or an updated `lastmod` date.
