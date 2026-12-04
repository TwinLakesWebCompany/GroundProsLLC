# Ground Pros LLC

The regional commercial grounds-care website is in `docs/`. GitHub Pages publishes that directory from main at https://twinlakeswebcompany.github.io/GroundProsLLC/. The preview uses noindex and production canonical URLs. For a groundprosky.com cutover, switch the project path to /, remove preview noindex from indexable pages, retain noindex on 404, and deploy the social image and sitemap at the production origin.

## Receiving proposals

The Cloudflare Worker ground-pros-inquiries validates requests, rejects honeypot entries, limits submissions by IP, then saves each inquiry to the private ground-pros-inquiries D1 database before confirming receipt. In Cloudflare, open D1 → ground-pros-inquiries → Studio → proposals. The id column is the visitor's confirmation number. The relay_accepted column records whether Web3Forms accepted an email notification. Check this inbox directly for pending notifications. Active storms use (270) 505-9700.

## Analytics

D1 → ground-pros-site-counts → Studio → page_views contains aggregate page counts by UTC date. Visits with Global Privacy Control or Do Not Track enabled are excluded. The counter sets no cookie.

## Worker maintenance

The ES module is backend/worker.mjs. Preserve the private FORM_KEY secret, COUNTS and INQUIRIES database bindings, and rate-limit bindings FORM_LIMIT (5 per minute) and VIEW_LIMIT (120 per minute). Do not place delivery credentials in the published directory. The allowed origins are the GitHub Pages host and the production hosts.
