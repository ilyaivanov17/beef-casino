# Production and indexing configuration

- `params.productionReady` is set to `true`.
- `params.indexingEnabled` is set to `true`.
- Public content pages are eligible for search indexing.
- The `/go/` redirect path remains excluded from indexing.
- `robots.txt` disallows crawling `/go/`; redirect endpoints should also send `X-Robots-Tag: noindex` at the hosting/CDN layer where supported.
- Hugo sitemap generation contains content pages, not redirect endpoints.

Indexing configuration is independent of the technical build and deployment workflow. Keep published factual information and commercial disclosures accurate and update them when source information changes.
