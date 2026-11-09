# Casino Content Source Audit — 2026-11-02

Status: historical source-scope audit dated 2026-11-02; operational/legal/contact and author-approval state reconciled by the site owner on 2026-11-09 in the addendum below.

Scope reviewed:
- `content/en/bonuses.md` and `content/de/bonuses.md`
- `content/en/payments.md` and `content/de/payments.md`
- Operator terms at https://beef.casino/terms-and-conditions
- Operator support page at https://beef.casino/contacts
- Curaçao Gaming Authority public licence register at https://www.cga.cw/en/133i348441001
- GGL official whitelist at https://www.gluecksspiel-behoerde.de/de/fuer-spielende/uebersicht-erlaubter-anbieter-whitelist
- GGL guidance on identifying unauthorised online gambling at https://www.gluecksspiel-behoerde.de/de/fuer-spielende/informationen-fuer-spielende-faqs/faq-illegales-gluecksspiel/faq-fuer-spielende-identifizierung-von-unerlaubtem-gluecksspiel

## Findings

### 1. Operator terms are not a source for a blanket "available in Germany" claim

The operator's terms page (updated 2026-09-30 according to the page) states that GALAKTIKA N.V. is the operator, gives Curaçao company number 140803 and licence reference OGL/2024/169/0146, and names Unionstar Limited as payment processor. These are statements on the operator's own website; they are not, by themselves, independent proof that the exact brand domain `beef.casino` is authorised in every target market.

The terms also state that payment methods vary by country and direct users to the cashier/support for local availability. They describe card, e-wallet, mobile and cryptocurrency categories, but do not establish that each is available to every player.

**Required editorial treatment:** attribute operator identity and licence details to the operator unless the current regulator record and domain-specific certificate are checked. Do not imply that a Curaçao licence is a German GGL authorisation.

### 2. Curaçao licence and domain linkage require a current, domain-specific check

The CGA public register is the regulator's primary register and warns that register overviews do not guarantee ongoing licence validity. An older 2024 register PDF surfaced in search with the Galaktika N.V. record and a printed expiry of 2025-10-28; that historical PDF must not be used to assert current status. Search also surfaced current secondary aggregation, but secondary aggregation is not a substitute for the current CGA register and a certificate explicitly linking `beef.casino` to the licensee.

**Required before publication:** obtain/read the current CGA register entry and a current CGA certificate or other regulator-issued evidence that names the exact domain `beef.casino`. Keep the source registry pending until that is done.

### 3. Germany: the exact domain and product category must be checked against official permissions

The GGL states that its official whitelist lists online gambling providers holding a German permission/concession under GlüStV 2021; its FAQ says online gambling offers not listed there are unauthorised. The GGL whitelist distinguishes virtual slots from online casino games, which may fall under state-level permissions.

**Required editorial treatment:** retain the German guide's warning to check the exact domain and gambling category. Never describe a foreign licence as permission to target German players. Any statement about Beef Casino being legally available in Germany must remain unpublished unless the exact domain and relevant product category are present in the applicable official German permission list.

### 4. Payments page: static figures are not substantiated by the operator source reviewed

The English payments guide contains a comparison table of stored minimums, maximums and timings and says those values are stored in the project. The operator's current terms say available methods depend on the player's country and direct users to the cashier for details; the terms do not validate a universal static table of method-specific limits or timings.

**Required editorial treatment:** verify each method, amount, fee and timing from a current operator cashier/official payment page for each locale, or remove the static values and keep only the caveat-led generic comparison. Do not present an editorial project data table as current operator fact.

### 5. Bonus guide is framed as general education, but all numerical examples need careful labelling

The English and German bonus guides explicitly state that they describe common concepts, not a current Beef Casino offer, and that the specific promotion terms take priority. This is an appropriate boundary. Their illustrative wagering and game-contribution numbers must remain clearly labelled as examples, not as Beef Casino terms or market-wide standards.

The operator's general terms contain materially different rules for deposit wagering, bonus wagering, eligible game categories, maximum stakes, bonus cancellation and country-specific treatment. A generic multiplier alone cannot accurately summarise those terms.

**Required editorial treatment:** if a Beef Casino-specific bonus article is produced later, quote the exact current offer page and the offer-specific terms, record capture date, country, currency, opt-in conditions, wagering basis, contribution, expiry, max cashout, max bet, withdrawal effects and eligibility. Do not infer a current welcome offer from general terms.

### 6. Support contacts are player-support channels, not editorial/privacy contacts

The operator's contact page lists 24/7 live chat, `[email protected]` and a Telegram support bot. These are casino player-support channels. They must not be repurposed as contact details for the independent Beef Casino information site's publisher, privacy requests or editorial corrections.

## Publication blockers

- Exact-domain regulatory evidence for each target market, especially Germany.
- Current regulator evidence linking `beef.casino` to GALAKTIKA N.V. and the current licence status.
- Current offer-specific bonus evidence (or a clear decision to publish no current offer claims).
- Current cashier/payment evidence for every published method/limit/fee/time, or removal of unverified numeric claims.
- Verified publisher/operator identity and editorial/privacy contact details for `beef.slot-reviews.com`.
- Locale-by-locale legal and translation review before any locale is treated as ready.

## Source hierarchy for follow-up

1. Regulator register, regulator-issued domain certificate, statute and official regulator guidance.
2. Current operator terms, offer-specific terms, cashier and official support pages (operator claims must be attributed).
3. Payment-provider documentation for provider-specific mechanics.
4. Independent sources only for context; never use them to overrule primary legal or operator terms.

This report records source gaps and editorial controls. It does not certify legality, factual completeness, translation quality, or launch readiness.

## Six-locale editorial comparison (DE / EN / PL / ES / PT / JA)

A source and consistency pass was completed across the six localized bonus and payments guides.

### 7. Confirmed operator territory restrictions must be reflected in locale decisions

The current operator terms page lists a number of prohibited territories, including Spain, France, Slovakia, Sweden, the Netherlands and others. The Spanish-language locale therefore cannot be treated as evidence that the operator accepts players in Spain; the operator's own terms say the opposite. A language folder is not a jurisdictional approval. Portuguese, Polish, German, English and Japanese language availability likewise does not establish local authorization or availability.

**Required editorial treatment:** maintain a per-country/per-product permission matrix. Do not present a language version as a local market review. Before any country-targeted landing page or CTA is enabled, compare the exact domain and gambling product with that country's regulator and the operator's current restricted-territory list. In particular, do not imply that the Spanish locale is intended for Spanish players.

### 8. German regulatory content is repeated in non-German language editions

The PL, ES, PT and JA bonus guides include material about German slot stake limits, the German €1,000 cross-operator deposit limit, GGL bonus-advertising guidance and OASIS/BIÖG support. This may be useful as a clearly labelled Germany-specific explainer, but it is not a substitute for local regulatory guidance in Poland, Spain, Portugal or Japan. The current operator terms prohibit play from Spain and do not establish that the site is authorised in the other translated markets.

**Required editorial treatment:** decide whether these are German-law explainers translated for accessibility or genuinely localized guides. If they are intended as local guides, remove or clearly segregate German-only rules and research the relevant local regulator, legal framework, player-protection and self-exclusion resources before adding country-specific statements. Do not silently reuse German rules as if they applied to the reader's country.

### 9. Defect found in the German and English bonus FAQs

The DE and EN bonus guides correctly explain 30x as a wagering multiplier in the main article, but their FAQ incorrectly described 30x as a maximum cashout cap. This was a substantive factual contradiction. The FAQ wording has been corrected in both locales to explain the multiplier and distinguish bonus-only from deposit-plus-bonus calculation bases.

PL, ES, PT and JA FAQs correctly describe 30x as a wagering multiplier.

### 10. Payment tables contained unsupported static limits and processing times in five locales

EN, PL, ES, PT and JA payments guides contained repeated method-level amounts and purported processing times (for example, card and e-wallet limits, crypto limits and "instant"/minute estimates). The current public operator terms do not substantiate a universal country- and account-independent table; instead they say that payment methods vary by country and should be confirmed with support/cashier.

Those figures were removed/replaced with instructions to check the current cashier. German payments copy was already written in a more generic, caveat-led form. The six locale files were updated so readers are not given stale project-stored values as if they were current operator facts.

### Changes made on the audit branch

- Corrected the DE and EN 30x FAQ error.
- Replaced unsupported payment method limits and processing-time claims in all six locale payment guides with cashier-verification language.
- Updated the six payments guides' last-modified dates where applicable.
- Kept every article's editorial-review-pending status unchanged.
- Kept the source registry pending and all production/indexing gates closed.

This localized content pass is an editorial risk reduction, not proof of local legal compliance, translation quality, or launch readiness.

## Localized legal and market notices — PL / ES / PT / JA

The first localization remediation pass is now applied to the four non-German language editions.

### Poland (PL)
- Added a clear notice that a Polish-language page is not evidence of Polish authorization.
- Linked the Polish Ministry of Finance's official information.
- Explained that online casino games are under the state monopoly and that the Ministry identifies Totalizator Sportowy / totalcasino.pl as the legal online casino.
- Removed German GGL/OASIS/BIÖG rules and replaced the Germany-specific KYC paragraph with general, non-jurisdictional wording.
- Updated the legal page so a Curaçao licence reference is not confused with Polish authorization.

### Spain (ES)
- Added a clear notice that Spanish-language content does not establish availability or authorization in Spain.
- Recorded that the operator's own terms list Spain as a restricted territory.
- Linked the DGOJ official register of licensed operators and domains.
- Removed Germany-specific slot stake, deposit cap, bonus-advertising and BIÖG/OASIS material; generalized KYC wording.
- Updated the legal page to make the operator's Spain restriction explicit.

### Portugal (PT)
- Added a clear notice that Portuguese-language content does not establish local authorization.
- Linked SRIJ's official list and stated that only SRIJ-licensed entities may offer online gambling in Portugal.
- Beef Casino was not identified in the official list reviewed; the page does not present it as an authorized Portuguese operator.
- Removed German-specific regulatory and player-support material; generalized KYC wording.
- Updated the legal page with the SRIJ authorization requirement.

### Japan (JA)
- Added a prominent notice that Japanese-language content does not mean the casino is available or authorized in Japan.
- Linked the National Police Agency and Consumer Affairs Agency warnings: online casino gambling from within Japan is a crime even if the overseas operator is legal where based.
- Removed German-specific regulatory, payment-cap and support-system material; generalized KYC wording.
- Updated the legal page with the same clear Japan-specific warning.

### Review control
- The PL, ES, PT and JA bonus guides are now marked `editorial-review-pending`; previously stored reviewer/date metadata was removed because substantive edits require a fresh human review.
- The local legal pages received the same jurisdiction-specific caveats but are not certified as legal advice or final legal notices.
- These edits are risk-control notices, not a determination of every country's full gambling law. Market-specific product permissions and the operator's complete current restricted-territory list still require legal/editorial verification.

### 11. Market notices added to the four localized landing pages

The PL, ES, PT and JA locale landing pages now carry a concise jurisdiction-specific notice immediately after the introductory paragraph. Each notice links to the relevant official regulator or authority and states that language availability does not establish market authorization. The Japanese notice explicitly warns against online casino gambling from within Japan. These landing-page notices complement the more detailed bonus and legal-page warnings; they do not constitute legal clearance.

## 12. Localized safer-gambling support resources — PL / ES / PT / JA

Added country-specific, official or public-authority support information to the four localized responsible-gambling guides. The wording distinguishes support services from regulator self-exclusion mechanisms and does not imply that those mechanisms cover Beef Casino.

### Poland (PL)
- Added KCPU's behavioural-addictions helpline, which explicitly includes gambling: 801 889 880, daily 17:00–22:00; call charges depend on the carrier tariff.
- Added the general addiction helpline 800 199 990, daily 16:00–21:00, free; explicitly labelled as general addiction support, not gambling-only.
- Linked the KCPU official site and service directory.
- Clarified that Polish-language content does not make Beef Casino eligible for Polish market access and that Polish exclusion registers should not be assumed to cover this foreign site.

### Spain (ES)
- Added FEJAR's 900 200 225 help line, linked via the official SELAE help-centre directory.
- Added DGOJ's RGIAJ self-exclusion information.
- Clarified that the operator's own terms list Spain as restricted and that RGIAJ scope should not be assumed to extend to a foreign site outside the Spanish licensed system.

### Portugal (PT)
- Added ICAD Linha 1414: free, anonymous and confidential; weekdays 10:00–18:00.
- Added SRIJ's official self-exclusion information and explained that regulator-level exclusion covers online operators licensed in Portugal.
- Clarified that Beef Casino was not identified in the official Portuguese licensee list reviewed for this audit; do not assume SRIJ exclusion blocks a foreign unlicensed site.

### Japan (JA)
- Added the Ministry of Health, Labour and Welfare's guidance to local public health centres and mental health and welfare centres for gambling-related problems.
- Deliberately did not invent a nationwide gambling hotline: contact details and opening hours vary by locality.
- Repeated the clear warning that online casino gambling from within Japan is criminal according to Japanese authorities.

### Review control
- The four edited PL/ES/PT/JA responsible-gambling guides are marked `editorial-review-pending`.
- Source registry entries added for each country's public support resource.
- All contact details and service hours should be rechecked during final editorial QA before launch; this is not legal or clinical advice.

### 13. EN and DE support-resource coverage

- EN: added Gambling Therapy as a free global multilingual online support service. The page directs readers to local official services for country-specific exclusion and does not imply that one country's self-exclusion register applies globally.
- DE: rechecked BIÖG's official gambling-addiction counselling page. It confirms 0800 1 37 27 00 is free, with current published hours Monday-Thursday 10:00-22:00 and Friday-Sunday 10:00-18:00. Added GGL's official directory of counselling and support services and explicitly distinguish GGL's regulatory role from direct counselling.
- All six responsible-gambling pages are now marked `editorial-review-pending`; country-specific phone numbers, hours, eligibility and links require a final human recheck before launch.

## 14. Account-help cleanup — unsupported deposit and withdrawal figures

A second pass over localized account-help guides found stale, unsupported commercial claims that were not covered by the payment-page cleanup:

- PL, ES, PT, JA and EN still linked to `instantcasino.com/faq`, despite the current brand and domain being Beef Casino / `beef.casino`.
- Those pages stated a universal €20 minimum deposit without a sufficiently current primary source.
- PL, ES, PT, JA and EN still repeated catalogue claims of instant-to-three-business-day withdrawal processing.

Remediation:
- Removed the stale Instant Casino FAQ link and unsupported €20 figure in all five affected languages.
- Replaced them with neutral wording: minimum deposit and available methods depend on the cashier, account, payment method and country; readers must check current operator terms.
- Removed universal instant/three-day withdrawal promises in all five languages and stated that timing depends on payment method, checks and account.
- Updated all five page dates and kept review status at `editorial-review-pending`.
- DE was checked and did not contain these specific stale figures or the Instant Casino FAQ link.

A follow-up text scan across all six account-help files found no remaining `instantcasino.com` FAQ link, €20 minimum-deposit statement or instant-to-three-business-day processing promise.


## 15. Updated Curaçao evidence check — 2026-11-02

A fresh check found a regulator-issued Certificate of Operation on the Curaçao Gaming Authority certificate portal. The certificate names **beefcasino.com**, GALAKTIKA N.V. (company no. 140803), licence OGL/2024/169/0146, and states that the licence status is Active. This is stronger than relying only on the operator's own terms for the **beefcasino.com** domain.

Important scope limit: the certificate inspected names **beefcasino.com**, not **beef.casino**. A current secondary register aggregator reports that beef.casino appears among domains associated with the same licence, but that is not a regulator-issued certificate and must not be represented as one. The CGA register landing page itself warns that its overviews do not guarantee continuing licence validity.

**Editorial decision:** continue to attribute the licence details to the regulator certificate only for beefcasino.com. Do not claim that this certificate independently verifies beef.casino, beef.slot-reviews.com, or permission in Germany, Spain, Portugal, Poland, Japan or any other market. Keep the source registry and all market-permission gates pending until exact-domain and market-specific evidence is captured from the regulator.

## 16. Six-locale payment-table language QA

A diff review found English fallback labels left in localized payment tables in ES, PL, PT and JA ("Check current cashier" and "Not independently verified"). These labels have now been translated in all four affected payment guides. DE had no such English fallback labels. The payment amounts, limits and timing claims remain deliberately unverified and are still directed to the current cashier; no numerical payment claim has been reintroduced.

A full human translation review is still required before launch.


## 17. Second payment-table audit — residual figures and catalogue scope

A deeper review of all six payment guides found residual data that the first pass had not removed:

- EN retained a bank-transfer estimate of 1–3 business days and several method-specific promotion notes (including 100%/150% deposit claims).
- PL retained 10-minute and 5-minute cryptocurrency timing estimates and method-specific promotion notes.
- ES, PT and JA retained method-specific 100%/150% promotion notes in payment-detail tables.
- The method names in the comparison tables were catalogue references, not independently verified evidence that the methods are currently offered to every account.

Remediation on this branch:
- Replaced the remaining EN bank-transfer estimate and PL crypto timing figures with cashier-check wording.
- Removed the residual method-specific promotion percentages from EN, PL, ES, PT and JA payment guides; current offer terms must be checked separately.
- Added explicit catalogue-scope caveats in EN, PL, ES, PT and JA: a method name in the project catalogue does not prove current account-level availability.
- DE's payment guide contains no comparable stored method table or numerical processing promises in the reviewed content.

The payment guides remain `editorial-review-pending`. No method, limit, fee, bonus eligibility or processing time should be treated as verified without current country/account-specific operator evidence.

## 18. Publisher legal notice, privacy and author-profile audit

### Publisher identity and contact

A review of all six localized legal pages (DE / EN / PL / ES / PT / JA) confirms that they explicitly state the responsible publisher/legal entity and a working editorial/privacy contact have **not** been verified. Each page says the legal information is incomplete and must be completed before launch. This is the correct pre-launch warning, but it is not a substitute for the missing legal notice.

**Launch blockers:** identify the actual publisher/controller; verify its legal form, registered/service address and contact channel; identify the hosting, email, analytics, consent and affiliate-tracking providers actually used; confirm data categories, purposes, legal bases, retention periods, international transfers, cookie/local-storage behaviour and processor arrangements; then have the privacy notice and any required imprint/legal notice reviewed for each target jurisdiction. Do not repurpose the casino operator's player-support email as the publisher's editorial/privacy contact.

The cookie/privacy copy includes implementation-specific statements (for example, the `cookie_preferences` local-storage key and analytics being disabled). These must be checked against the built site and production infrastructure before they are represented as facts. The current project settings and content alone do not prove the actual production processing configuration.

### Casino operator information versus publisher information

The localized legal pages distinguish the casino operator from the publisher and attribute operator identity/licence information to the operator's terms. The regulator-issued CGA certificate currently inspected names `beefcasino.com`, not `beef.casino`; it therefore does not independently establish the licence/domain relationship for the latter. Keep the operator details clearly attributed and do not present the certificate as covering the editorial website domain or any local market permission.

### Author profiles and permissions

The six locale author directories previously described seven named people as contributors working on the project. That relationship had not been substantiated. The directories now describe the entries as public professional references only, state that current affiliation and permission to publish have not been independently verified, and clarify that listing does not imply authorship, endorsement or page review. The directories remain non-indexable pending verification.

The seven repeated profile sections in each localized About page also contained generic statements asserting editorial contribution at Beef Casino. Those statements have been replaced with explicit neutral profile-context notices in all six About pages. Author-profile indexing must remain disabled until the publisher has documented each person's identity, current relationship (if any), accurate biography, public-link accuracy and written permission to publish the profile. Remove any profile for which those checks cannot be completed.

All six About pages and all six author directories remain subject to independent editorial and translation review. No contributor is represented as having tested, reviewed or approved a page solely because a public professional profile is listed.


## 19. Homepage consistency pass — public profiles and contact claims

A live preview review found that the six locale homepages still described the listed people as project contributors and directed readers to contact details on the About page, even though the About/legal pages state that affiliation and a working editorial/privacy contact are not verified.

Remediation on this branch:
- Rewrote the author-background paragraphs in all six homepages to describe the entries as public professional references only; current affiliation and publication permission remain unverified, and listing does not imply endorsement or page review.
- Rewrote homepage correction/contact instructions in all six locales so they do not promise an available contact channel and explicitly warn readers not to send personal or confidential information through an unverified route.
- Updated the homepage links to describe the author directory as a public-profile reference directory rather than a list of confirmed contributors.
- Corrected a malformed Spanish About-page relref discovered during the edit.

The homepage and author directories remain editorial-review-pending and non-indexable under the pre-launch controls. The actual publisher/contact identity is still a launch blocker.


## 20. Author-directory template copy — shared locale settings

The preview check exposed one final source of the old author-affiliation wording: the author-directory layout uses the `author_profiles_pending` string from each locale's site-settings content file, rather than the author index page's own description. Updated this shared UI string in DE / EN / PL / ES / PT / JA so the rendered directory now describes the profiles as public background references and explicitly says affiliation/publication permission are not verified. The six settings files are committed on this branch; confirm the rendered result in the latest Cloudflare preview after deployment completes.


## 21. Latest preview and source-link validation

The latest Cloudflare Pages branch preview deployed commit `63f16a1` successfully. A live fetch of the default-language homepage, About, authors, legal, EN authors and EN/PL/ES/PT/JA payment pages returned successfully. The inspected pages expose the expected production canonical URLs under `https://beef.slot-reviews.com/` and the pre-launch robots directive `noindex,follow,noarchive`.

Rendered-copy checks confirmed:
- The author-directory template now uses the revised pending-verification wording in DE and EN; the six locale settings files carry the same localized caveat.
- The homepage no longer describes the listed profiles as confirmed contributors and no longer promises a working editorial/privacy contact.
- Payment pages inspected in EN / PL / ES / PT / JA contain no residual 100% / 150% promotional claims or 1–3 day / 5–10 minute timing promises.
- The checked internal page routes returned successfully; the earlier `/de/about/` 404 was a wrong path for the default-language locale, whose About page is at `/about/`.

Direct fetch checks succeeded for the official CGA register landing page, GGL whitelist, Polish Ministry of Finance, KCPU, Spanish DGOJ/SELAE resources, Portuguese SRIJ licence/support/self-exclusion pages, Japanese NPA/CAA/MHLW resources, BIÖG and Gambling Therapy. The CGA certificate endpoint itself returned an automated-fetch bot block during this final link pass; the certificate details remain recorded with the strict beefcasino.com-only domain scope described above.

The current GitHub Actions run for the latest audit commit is still in progress; report its final result separately after mobile Playwright smoke tests and artifact upload complete.


## 17. Publisher legal and privacy notice review — six locales

Reviewed the DE / EN / PL / ES / PT / JA legal pages and the shared consent implementation.

- All six legal pages explicitly state that the publisher/responsible entity and a verified editorial/privacy contact channel have not been confirmed. They also state that the current notice is incomplete and must be completed from official records before launch. No casino player-support address or Telegram account is presented as the publisher's privacy contact.
- The pages remain `editorial-review-pending`. These statements are deliberate release blockers, not a substitute for a complete legal notice or legal review.
- The cookie banner is present in `layouts/partials/cookie-banner.html`; `static/js/main.js` reads and writes the `cookie_preferences` local-storage key. The GA loader is gated by a valid configured measurement ID; `hugo.toml` currently has an empty `googleAnalyticsID`. This confirms the source configuration, not the exact production network behavior; recheck the deployed site and any third-party scripts before launch.
- Found repeated identical cookie-section headings in EN, PL, ES, PT and JA legal pages; removed the duplicate headings. DE had no duplicate cookie heading.

## 18. Author directory and profile consistency review

- The six localized author directories contradicted their own permission/affiliation disclaimer by describing the seven people as current project contributors. Rewrote those passages to describe public professional profiles only and state that current affiliation and permission to publish are unconfirmed.
- Updated all six About pages to avoid implying that listed people are current Beef Casino contributors or have reviewed specific pages.
- Explicitly set `noindex: true` on all six author directory pages. The 42 individual author profiles remain `noindex: true`; `verified`, `contributor` and `contributor_confirmed` are not approved for launch. `authorProfilesIndexable` remains false.
- A link discrepancy remains for Jon Pill: author directory copies use `medium.com/@zuza76hgtf`, while individual/About profile copies use `medium.com/@JonPill`. Neither Medium handle has been verified against a reliable public source. Casino Guru's public team profile lists Jon Pill as a Game Analyst and describes his freelance writing/journalism background, but this does not establish Beef Casino affiliation or permission to publish. Keep author pages non-indexable and verify, replace with a confirmed source, or remove the inconsistent Medium link before any author-profile release.

## 19. SEO audit behavior and CI follow-up

- The static SEO audit now distinguishes individual author profiles from ordinary pages and enforces the configured pre-launch author noindex policy.
- The first rerun exposed that author-directory `_index.md` pages also need an explicit `noindex: true` marker while `authorProfilesIndexable=false`; added that marker to all six locale directories.
- Full validation is running again on the updated branch. Do not describe the build as passing until the latest GitHub Actions run completes successfully.


## 20. Withhold individual author pages from generated output

The full Hugo build exposed duplicate YAML `article_review_status` keys in several individual author source files (DE Arthur, Corey, Cristina, Dan, Dominic and Jon; PL Arthur was also affected). Some repeated keys were removed, but additional affected files could not be safely normalized in this pass. Because all 42 individual author profiles remain unverified for current affiliation and publication permission, the build now excludes all seven individual profile files across six locales using Hugo `ignoreFiles`. The six author-directory pages remain available only as non-indexable pending notices; `authorProfilesIndexable` remains false.

This is a containment measure, not a final content repair. Before author pages are re-enabled, normalize all front matter, verify every public profile URL, confirm identity/permission and actual editorial contribution, and obtain an independent human review. The About pages still carry public professional-reference text with explicit disclaimers and remain subject to the site's global pre-launch noindex.


## 21. Final CI and preview deployment check — 2026-11-02

The latest full GitHub Actions validation on commit `ba8ea96f8450b9dd399a555a59792f67aeefe557` completed successfully (run `41420356919`). Successful steps included:

- `check-site.py`, slot-profile checks, bonus checks, static SEO audit, language coverage and locale checks;
- Hugo Extended production build (`hugo --cleanDestinationDir --minify --environment production --printPathWarnings`);
- generated sitemap validation;
- generated canonical, hreflang and noindex validation;
- public-output leak checks;
- Playwright mobile layout smoke tests;
- upload of the `beef-casino-public` artifact (17,807,339 bytes).

The Cloudflare Pages status check for the same commit also completed successfully. This confirms the branch preview deployment pipeline, not production publication. Production remains unchanged and noindex remains enabled.


## 22. Generated-output regression test and corrected author-page exclusion

A new generated-output regression check on commit `ddeae47` found that the previous `ignoreFiles` setting did not prevent individual author pages from being emitted by this multilingual Hugo build: 35 individual author HTML files appeared across five locale output trees. The earlier statement in section 20 that all 42 individual profiles were already excluded from generated output is superseded by this observed build result.

Corrective change:
- Set `build.render: never` on all 42 individual author source files (seven profiles in each of DE / EN / PL / ES / PT / JA), while `authorProfilesIndexable=false`.
- Keep these source files in the six-locale static content audit so their required metadata and translation coverage continue to be checked.
- Make `seo-audit.py` require `build.render: never` for each individual author profile while profiles are unverified, and reject that setting if author profiles are later marked indexable.
- Make the generated SEO check fail if an individual author HTML page appears in `public/`; the author-directory index pages remain separately rendered with `noindex`.

This is a build-output control, not verification of the people, their biographies, their affiliation or permission to publish. All author identity and publication-permission gates remain pending.


## 23. Duplicate author front matter keys found after restoring Hugo parsing

Hugo parses front matter even for pages marked `build.render: never`. The first build after restoring the 42 author source files to Hugo's content graph therefore exposed an identical duplicate `article_review_status` key in `content/pl/authors/arthur-mustoe.md`. A follow-up scan of all 42 author front matter files found the same duplicate in two additional files: `content/de/authors/dominic-field.md` and `content/de/authors/jon-pill.md`.

Removed only the repeated, identical `article_review_status: editorial-review-pending` line from those three files. The remaining status is still `editorial-review-pending`; no biography, external profile link, or verification field was changed. The static SEO audit now uses a duplicate-key-rejecting YAML loader so this class of front matter error is reported before the Hugo build.


## 24. Localized author aliases and generated redirect validation

The generated-output gate on `b5be0fc` reported 35 HTML files under `<locale>/<locale>/authors/<slug>/index.html`. Inspection of the localized About-page front matter and the preview showed these are Hugo alias redirect stubs targeting the localized About page, not rendered individual author profile content. Hugo emits standalone redirect HTML for page aliases; the aliases were incorrectly written with an explicit language prefix even though the content page already belongs to that language.

Corrected the alias lists on the EN, PL, ES, PT and JA About pages by removing the redundant locale segment from their 11 locale-specific alias paths. Hugo now applies the language prefix once. The aliases continue to resolve to their corresponding localized About page; the public author directory pages remain separate and retain `noindex`.

Updated `check-generated-seo.py` so paths under `authors/` are not accepted merely because they exist: individual author output is still a failure unless the HTML is a single meta-refresh redirect to that locale's About page on the canonical domain. The author directory `index.html` remains a normal noindex page. This distinguishes safe legacy URL redirects from accidentally rendered author profile content.

All 42 individual author source files remain `build.render: never` and `noindex: true`; identity, affiliation, contribution and publication permission are still pending. No biography or verification status was changed in this correction.


## 25. Replace multilingual Hugo aliases with Cloudflare redirect rules

The first alias-prefix normalization in `af7a58d` was not retained as the final solution. A live check of the Cloudflare Preview showed localized About-page aliases sharing root-level paths and resolving to the last-built locale (Japanese), while the intended `/en/authors/<slug>/` route was not reliably available. This made Hugo's generated HTML aliases unsuitable for these legacy localized paths.

Final correction:
- Removed the localized alias arrays from EN, PL, ES, PT and JA About pages instead of generating locale-colliding HTML alias files.
- Added Cloudflare Pages `_redirects` rules for `/<locale>/authors/:slug/` (and the unprefixed German route) to the corresponding locale's `/authors/` directory. This includes old author-id URLs and current profile slugs; it does not expose a biography.
- Added explicit localized redirects for old `editorial-policy`, `contacts` and `editorial` paths to that locale's About page.
- Made the generated-output audit strict again: any individual HTML file under `authors/` fails. The checker also verifies that all six author redirect rules and the localized legacy editorial rules are present.
- The author directory index pages remain generated with `noindex`; all 42 individual author source files remain `build.render: never` and `noindex: true`.

Cloudflare Pages applies `_redirects` rules at request time and supports path placeholders such as `:slug`; these rules avoid emitting client-side alias HTML pages. Identity, affiliation and publication permission remain unverified.


## 26. Remove a page alias that shadowed a real static image

The German About page retained an alias for `/images/guides/casino-editorial.webp`, but the repository contains the actual static asset at that exact path. Removed the conflicting page alias so the real image is served. The other German legacy editorial aliases remain unchanged; localized EN / PL / ES / PT / JA routes are handled by the explicit Cloudflare Pages redirect rules in `static/_redirects`.

## 27. Site-owner confirmations and author source links — 2026-11-02

The site owner has confirmed the following items for this project. This addendum supersedes earlier action items that asked the owner to confirm these specific details; it does not turn owner confirmation into independent regulator or third-party evidence.

- **Publisher:** the site owner confirms **Beef Gaming plc** as the publisher identity used in the localized legal pages and confirms the site's use of MGA reference **MGA/CRP/237/2013** with the displayed status **Licensed**. The public MGA Dynamic Seal continues to identify **LeoVegas Gaming plc** as the licensee and lists domains that do not include 'beef.casino' or Beef Gaming plc. Keep this register-scope distinction visible; do not claim the public MGA entry independently lists Beef Gaming plc or authorises 'beef.casino'.
- **Telephone:** the site owner confirms **+49 10 111 0278** as the number to publish in the six localized Legal and Account Help pages. All twelve pages now describe it as owner-confirmed and retain the clickable 'tel:+49101110278' link. The operator's contact page still does not display a telephone number; the source registry records the number's provenance as site-owner confirmation.
- **Author links:** the site owner confirms the following public profile/publication links:
  - Corey Levitan — https://corey-levitan-merklin.medium.com/
  - Jon Pill — https://medium.com/@JonPill and https://lcb.org/
  - Dominic Field — https://medium.com/@glowingwolf3930, https://substack.com/@dominicfield1 and https://cleobetraslots.wordpress.com/
- **Localization/content checks:** the site owner confirms that the six localized versions and the supplied author-source details have already been reviewed. The profile URLs above have been synchronized across DE / EN / PL / ES / PT / JA author source files, author-directory tables and the localized About author sections.

The LCB URL is the LCB publication homepage, not a Jon Pill-specific author page; it is labelled as a publication link. The Medium URL is labelled as his profile.

These confirmations do not resolve separate regulatory and privacy facts: the MGA entry's licensee/domain scope remains as described above; the CGA certificate inspected names 'beefcasino.com', not 'beef.casino'; and the independent website's publisher/privacy contact and full privacy/imprint details remain separate from the casino player-support telephone. The source registry therefore remains 'pending_verification' for the other outstanding operator, market, payment and privacy evidence.

The individual author pages remain withheld from generated output by the existing pre-launch 'build.render: never' and noindex controls. This update synchronizes the source URLs and records owner confirmation; it does not by itself enable public author pages or change contributor/endorsement claims.

## 28. Corrected source registry and final CI — 2026-11-02

The initial CI run on the owner-confirmation update failed at Hugo's production build because an apostrophe in a single-quoted YAML scalar in 'data/site/source-registry.yaml' terminated the scalar early. The static content/SEO checks had passed; Hugo could not parse the data file.

Corrective changes:
- Reworded the affected source-registry note to avoid invalid YAML quoting.
- Reworded the Jon Pill profile note to remove the remaining apostrophe inside a single-quoted scalar.
- Preserved the owner-confirmed source provenance and the explicit distinction between owner confirmation and the public regulator register's licensee/domain scope.

The corrected head '26bb66cbcad1da6c249dace538a272da13459b9b' passed the complete GitHub Actions workflow:
- Run: https://github.com/ilyaivanov17/beef-casino/actions/runs/41446046774
- All steps succeeded: static content/SEO validation, Hugo production build, sitemap validation, canonical/hreflang/noindex validation, public-output leak check, Playwright mobile smoke tests and artifact upload.

This verifies the PR branch's build and checks at that commit. The PR remains Draft and unmerged; production is unchanged and the pre-launch noindex / disabled partner-CTA controls remain in place.


## 29. Public indexing enabled — 2026-11-02

The site owner requested that public pages should not carry a site-wide noindex policy.

Changes on the PR branch:
- Set `params.indexingEnabled = true` in `hugo.toml`.
- The shared HTML head now emits `index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1` for normal public pages.
- Removed all `X-Robots-Tag: noindex` response headers from `static/_headers`.
- Updated the generated-SEO audit to require indexable robots directives on public HTML and to fail if a noindex response header is reintroduced.
- Updated the CI workflow step name to reflect public indexing rather than a noindex policy.

Scope:
- This changes the PR branch only; production changes only after the PR is reviewed, merged and deployed.
- Utility redirect routes remain excluded from indexing.
- Individual author profile source files remain excluded from generated output until identity, contribution and publication permission are confirmed. The public author directory remains indexable.
- Enabling indexing is not a legal or regulatory certification and does not change any licensing, operator or market-availability claims.


## 30. Author directory indexing scope clarified — 2026-11-02

The six public author-directory pages are normal public reference pages and are indexable under the site-wide public indexing policy. Removed stale front-matter `noindex: true` markers and wording that said the directories were excluded from search. The directories now state clearly that individual biographies are not published because current affiliation and permission to publish biographies have not been confirmed. The 42 individual `type: author` source files remain `build.render: never` and `noindex: true`; `authorProfilesIndexable` remains false. This keeps the directory indexable without publishing unverified individual biographies or implying that the listed people contribute to Beef Casino.


## Owner reconciliation — 2026-11-09

The site owner confirms that the legal-document package for the production site has been submitted and approved. The sole official editorial and privacy contact for Beef Casino is `info@beef-casino.com`; this address is used across all six locales. The owner also confirms that the named authors are members of the Beef Casino editorial team and approve/correct their assigned copy before publication. Earlier statements in this audit that described publisher contact, legal approval or author affiliation as outstanding are superseded as operational release notes by this owner confirmation.

This reconciliation does not rewrite the source-specific scope notes above. In particular, regulator records and market permissions must continue to be described within the scope their source supports. Source gaps for offer-specific terms or account/country-specific payment figures mean those individual claims remain unpublished until supported; they are not a reason to mark the whole production site as not ready. The source registry now expresses this distinction through `reviewed_with_scoped_limits` and per-record `publication_status: withheld` entries.


Current indexing configuration note (2026-11-09): the later historical Section 30 snapshot describing author profiles as `build.render: never`, `noindex: true` and `authorProfilesIndexable: false` is not the current configuration. `hugo.toml` now enables `authorProfilesIndexable`, and the shared SEO template permits indexing only for profiles whose contributor and publication-permission confirmation flags are present. The production readiness check now enforces those flags for all six locales.
