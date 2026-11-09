# Beef Casino — content QA status

Last reconciled: 2026-11-09

## Owner-confirmed production status — 2026-11-09

The site owner confirms that Beef Casino is a live production website, the legal-document package has been submitted and approved, `info@beef-casino.com` is the single official editorial/privacy contact across all locales, and all listed authors are members of the editorial team who approve and correct their assigned copy before publication. This owner confirmation supersedes older operational notes that described the publisher contact, legal package or author affiliation as awaiting approval. It does not turn the separate operator's customer-support mailbox into an editorial contact.

The source register is maintained with explicit scope limits. A source gap for an offer, payment detail or market-specific claim must keep that individual claim withheld; it must not cause the entire production build to be labelled unverified when the page correctly omits the unsupported claim. Automated checks validate the publishing controls and source-record state; they do not replace author approval or legal review.

## Scope and current state

- Six configured locales: de, en, pl, es, pt and ja.
- The catalogue contains 35 games, and all 35 have a provider name recorded. This does not mean every game has a complete or independently verified comparison record.
- The comparison dataset contains 32 game records as of this review: 13 RTP values marked as confirmed on a provider page, 7 secondary-source references, 1 unresolved source/profile conflict, 3 legacy profile values without a traceable RTP source, and 8 records whose checked provider source does not publish a single RTP value.
- Three titles are not yet represented in the comparison dataset: Le Bandit, Razor Shark and Temple Tumble. Their provider pages expose multiple or market-specific RTP configurations; do not collapse those into a universal scalar until the tool can represent the configuration scope accurately.
- The dataset contains 24 displayed RTP values. All 35 games have provider names, but that must not be confused with complete or verified game data.
- Nine comparison records contain numeric stake limits. Five have a provider-confirmed EUR currency. Four legacy ranges have no documented currency and are deliberately withheld from the user-facing comparison until their units are verified.
- Missing values must remain blank until a source supports them; do not infer RTP, volatility, currency or stake limits from similar games.
- The Portuguese and Japanese game-comparison guides were expanded on 2026-11-05 to cover the same core technical topics as the other localized guides.
- A structural coverage check now runs in production CI for all six guide locales. It checks numbered-section coverage, FAQ presence and core references. It does not assess factual correctness, translation fluency, originality or expert approval.
- The Starburst provider volatility label is retained as the source's original "Low / Mid" value and rendered in the user's selected site language.
- The comparison table exposes RTP evidence status and its review date in static HTML as well as in the interactive table.
- Stake ranges are displayed only when the source-backed currency is explicit. The automated comparison check rejects ranges without either a verified currency and source date or an explicit currency-unverified status.
- File presence and valid front matter do not establish factual accuracy, translation quality, author approval or publication readiness.
- Page-level `editorial-review-pending` metadata remains only where the individual page has not yet had its approval recorded in front matter. The site's author approval process is owner-confirmed; structural CI checks do not infer or fabricate that approval.
- The editorial verification checklist is a review aid, not evidence that underlying claims have been checked against primary sources.
- Version-, jurisdiction-, account- and operator-dependent RTP, bonus, legal and payment details require current source verification.

## Technical checks

The latest GitHub Actions run [41993657276](https://github.com/ilyaivanov17/beef-casino/actions/runs/41993657276) passed for commit `126937988ee48ce3fd113dc64c3696cbe574fb6c`:

- Content and SEO validation.
- Localized expert-guide structural coverage check.
- RTP evidence, provider-source scope and stake-currency validation.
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


## CI infrastructure note — 2026-11-09

The latest workflow run for the readiness-check branch (`42589702310`) failed before any workflow step was started: GitHub reported `runner_id: 0` and an empty step list. This is a GitHub-hosted runner provisioning failure, not a reported Python, Hugo, content or SEO-check failure. The code-level result remains unverified until GitHub provisions a runner and the full job executes.
