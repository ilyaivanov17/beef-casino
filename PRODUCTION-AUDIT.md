# Beef Casino — production build and deployment

Last updated: 2026-11-03

## Production configuration

- Production domain: https://beef.slot-reviews.com/
- Hugo production mode is enabled.
- Public content indexing is enabled.
- Author profile indexing is enabled.
- Configured locales: German, English, Polish, Spanish, Portuguese and Japanese.

## Build and deployment

The GitHub Actions workflow validates content and SEO, builds the Hugo site, checks generated output, runs mobile smoke tests and uploads the `public/` artifact.

Cloudflare Pages can deploy the `main` branch using the build command and output directory documented in `deploy/CLOUDFLARE-PAGES-SECURITY.md`. The GitHub Actions artifact workflow and Cloudflare Pages deployment are separate processes.

## Operational notes

Keep factual claims, operator details, contact information, offer terms and affiliate disclosures accurate and current. These editorial responsibilities do not disable the technical build or deployment pipeline.

A successful build confirms technical checks; it does not independently verify third-party claims or legal information.
