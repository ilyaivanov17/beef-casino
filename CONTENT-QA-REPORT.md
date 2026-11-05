# Beef Casino — content QA status

Last reconciled: 2026-11-05

## Scope and current state

- Six configured locales: de, en, pl, es, pt and ja.
- The catalogue contains 35 games, and all 35 have a provider name recorded. This does not mean every game has a complete or independently verified comparison record.
- The comparison dataset contains 23 game records as of this review: 8 RTP values marked as confirmed on a provider page, 7 secondary-source references, 1 unresolved source/profile conflict, 3 legacy profile values without a traceable RTP source, and 4 records whose checked provider page does not publish RTP.
- Twelve catalogue titles currently have no dedicated record in the comparison dataset. Missing values must remain blank until a source supports them; do not infer RTP, volatility or stake limits from similar games.
- The Portuguese and Japanese game-comparison guides were expanded on 2026-11-05 to cover the same core technical topics as the other localized guides.
- A structural coverage check now runs in production CI for all six guide locales. It checks numbered-section coverage, FAQ presence and core references. It does not assess factual correctness, translation fluency, originality or expert approval.
- The Starburst provider volatility label is retained as the source's original "Low / Mid" value and rendered in the user's selected site language.
- The comparison table exposes RTP evidence status and its review date in static HTML as well as in the interactive table.
- File presence and valid front matter do not establish factual accuracy, translation quality, author approval or publication readiness.
- Expert-guide content retains `editorial-review-pending` status where specified. Native-language review is still required.
- The editorial verification checklist is a review aid, not evidence that underlying claims have been checked against primary sources.
- Version-, jurisdiction-, account- and operator-dependent RTP, bonus, legal and payment details require current source verification.

## Technical checks

The latest GitHub Actions run [41992209816](https://github.com/ilyaivanov17/beef-casino/actions/runs/41992209816) passed for commit `bc040cca21402926b4699f94171e059dc545995c`:

- Content and SEO validation.
- Localized expert-guide structural coverage check.
- Hugo production build.
- Generated sitemap validation.
- Canonical, hreflang and public-indexing tag validation.
- Public-output leak check.
- Mobile Playwright smoke tests, including static comparison-table checks and localized volatility labels across all six locales.

Production HTML was separately checked for the updated Portuguese and Japanese guide content, the RTP evidence review dates, and the localized Starburst volatility label.

## Publication gates

Before a page or data point is treated as publication-ready:

1. Verify factual claims against current primary sources and record source URL, access date and the exact scope supported by that source.
2. Check jurisdiction, game/version, operator and account-specific qualifications.
3. Review the complete page in its target language, including headings, image text, alt text, metadata, FAQs and UI labels.
4. Confirm author attribution and any required author approval; do not imply personal testing without evidence.
5. Record reviewer, date, scope and unresolved issues.

Do not infer publication approval from automated checks, the presence of an author field, a source link alone, or an updated `lastmod` date.
