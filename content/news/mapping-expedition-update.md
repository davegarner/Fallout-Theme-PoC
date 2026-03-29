# Mapping Expedition Update

A fresh cartography sweep has completed and several new routes are now indexed.

## Highlights

1. Added **hash-based deep links** for direct access to news and projects.
2. Replaced fragile relative paths with **root-relative links**.
3. Confirmed cross-navigation works from `/tools/...` back to main-site sections.
4. Verified local search results resolve to the correct section routes.

### Sample route map

- `/news/index.html#item=vault-ops-bulletin-01`
- `/projects/index.html#item=reactor-retrofit`
- `/about/index.html#about`
- `/tools/gallery/index.html#gallery=vault-poster`

> Root-relative paths are especially useful when the site is hosted at the IIS root.

### Field observation

The updated route table reduces navigation errors and makes the terminal network easier to maintain.
