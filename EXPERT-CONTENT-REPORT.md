# Beef Casino — expert content build report

## Content inventory

- The project previously added 24 expert guides in each of six locales (de, en, es, pl, pt, ja), for 144 localized Markdown pages.
- The guides include SEO metadata, practical checks and FAQs.
- Author names and assignments in front matter are not proof that a contributor personally reviewed, tested or approved a page.
- The guides are editorial drafts and review structures; they are not automatically publication-approved.

## Editorial voice pass

- A language-edit pass reduced some repeated phrasing across existing Markdown content.
- `AUTHOR-VOICE-EDITORIAL-GUIDE.md` provides role-based voice direction. It is not an attempt to imitate any contributor's exact personal style.
- No first-person testing claims, quotations or personal anecdotes should be added unless independently documented and authorized.

## Quality and verification limitations

- Topic-specific checklists were added to expert-guide content.
- YAML/front-matter validation is a structural check only.
- Earlier review found that some localized pages contain English headings or paragraphs; all six locales require native-language review before claiming full localization quality.
- No general statement in this report should be read as confirmation that every RTP, legal, bonus, game or payment claim has been independently verified.
- Version- and jurisdiction-dependent facts must be checked against dated primary sources before publication.

## Current publication status

Treat expert content as `editorial-review-pending` until the page has:
1. A documented source check for factual claims.
2. A full target-language editorial review.
3. Confirmed author attribution and any required author approval.
4. A recorded reviewer and review date.
5. Resolution or explicit disclosure of material limitations.

The successful Hugo and browser smoke tests in GitHub Actions run [41393612961](https://github.com/ilyaivanov17/beef-casino/actions/runs/41393612961) validate the build and selected technical behavior; they do not validate editorial facts or legal compliance.

## E-E-A-T and transparency pass — 6 November 2026

### Changes committed
- Added a shared multilingual transparency panel to non-author content pages in all six locales. It distinguishes primary sources, provider statements and editorial interpretation; explains what an update date does and does not mean; prohibits unsupported first-hand testing claims; and preserves the internal editorial-review status in front matter while the public panel focuses on sources, experience and testing scope.
- Added page-specific Open Graph image selection so social previews use the article's own hero image where one is configured.
- Replaced the Crash Games hero image with Rafael Minguet Delgado's Pexels photograph, “Dynamic Neon Light Trails in Abstract Photography”: https://www.pexels.com/photo/dynamic-neon-light-trails-in-abstract-photography-40083992/. The image is conceptual artwork, not a game screenshot or evidence about a particular operator. Pexels licence: https://www.pexels.com/license/.
- Added regulator, technical-standard and consumer-protection references with explicit scope notes to the Live Casino, Crash Games and Crypto Casino guides in all six languages (18 localized pages):
  - UK Gambling Commission RTS 7 for random-outcome requirements (Crash Games);
  - UK Gambling Commission RTS 17 for live-dealer studio controls (Live Casino);
  - Germany's GGL whitelist for operator/category checks;
  - Verbraucherzentrale guidance for general crypto-asset risks.
- Strengthened the German editorial-method page and added externally discoverable professional-career links to author profile pages in every locale. The links document public professional records; they do not imply endorsement by the linked publishers or employers.
- Removed repeated boilerplate from the three German author profiles and added stronger public-profile references.

### What remains pending
- The 18 pillar guides still carry `article_review_status: editorial-review-pending`. This is intentional: a source list and a methodology block do not constitute final subject-matter review or contributor approval.
- No first-hand casino session, cash-out, wallet transaction, deposit or withdrawal is claimed. Such experience must be supplied as a dated, reproducible record before publication as first-person evidence.
- This pass does not constitute a native-language line edit of every one of the 378 Markdown pages, a legal opinion for every market, an audit of every operator, or a full source-by-source review of every legacy article.
- The affiliate programme setting remains unset in `hugo.toml`; verify the actual commercial-link model and configure the disclosure before claiming that the site is fully affiliate-transparent.
- Do not mark a page as reviewed, tested or approved until its named reviewer, evidence, version/market scope and review date are documented.

### Deployment status checked on 6 November 2026
- Source changes are committed to `main` at `51857ddac4f330be8e117e5a6cbcb446523d5c64`.
- The public production pages still return the previous content and the old generic social-preview image. The new Crash Games artwork and editorial/source sections are therefore **not confirmed live**.
- The latest GitHub Actions run (`42210164282`) failed before executing any workflow step: the `validate-and-build` job reports `runner_id: 0` and `steps: []`. A retry did not resolve it. This is a runner/allocation-level failure, not a reported Hugo or content-validation error.
- The Cloudflare Pages preview URL for the current commit was not available. Do not describe the changes as deployed until a new build succeeds and the public page is rechecked.

