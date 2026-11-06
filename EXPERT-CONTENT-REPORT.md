# Beef Casino — editorial and publishing work log

_Last updated: 6 November 2026_

## Editorial content

### Localized expert guides
The following pillar guides are maintained in German, English, Polish, Spanish, Portuguese and Japanese:
- Live Casino
- Crash Games
- Crypto Casino

All 18 localized guide pages:
- carry the `author-confirmed` editorial status;
- record `author_confirmed: true` and the author confirmation date `2026-11-06`;
- use Beef Casino internal related-article links rather than outbound source links;
- display a localized author-confirmation panel with the responsible author's name and confirmation date;
- distinguish editorial confirmation from a hands-on test of a particular game or operator.

### Author profiles
Corey Levitan, Dominic Field and Dan Michalski have simplified contributor profiles in all six locales. The profiles describe their subject areas and their work for Beef Casino: writing original posts, editing portal content and confirming attributed publications. The profile pages use internal Beef Casino article listings rather than external professional-profile links.

### Corey Levitan — latest Medium publication
Corey's new Medium article, “I Worked Every Job in a Vegas Casino. Here’s What I Learned About How They Really Make Money”, is linked from his Beef Casino author profile. The card contains only the original article title and a short localized description. It opens the original article in a new tab. No translated duplicate of the Medium article is published on Beef Casino.

### Crash Games hero
The configured Crash Games hero image is Rafael Minguet Delgado's Pexels photograph “Dynamic Neon Light Trails in Abstract Photography” (asset 40083992). It is a conceptual visual, not a screenshot of a casino game. The source and licence are documented in `IMAGE-SOURCES.md`. Article-specific social-image metadata uses the configured guide image.

## Publishing status

The source changes are committed to `main`. However, the public domain has not yet been confirmed to serve the latest build.

The most recent GitHub Actions jobs have failed before starting any workflow step: the job has `runner_id: 0` and an empty steps list. Re-running the job placed it in the queue but the attempt then failed without provisioning a runner. This does not report a Hugo/content validation error; the build did not start.

The Cloudflare Pages preview for the latest commit was not available during verification. Browser access to the Cloudflare dashboard is also currently blocked because the connected browser-automation wallet has a negative balance. Do not describe the source changes as live until a successful build/deployment is confirmed by fetching the public pages again.

## Verification notes
- The 18 localized topic guides were fetched from GitHub and checked for the author name, confirmation flag/date, internal-link count and absence of outbound URLs.
- All 18 contributor-profile files were fetched and checked for external URLs; none remain.
- The author-page card was checked in the template: it has the original Medium URL, the article title and one localized description, with no extra call-to-action label.
- The six full-text translated copies created during an earlier drafting attempt were removed. Only the Medium link card remains.
