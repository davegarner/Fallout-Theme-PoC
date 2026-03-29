# Vault Ops Bulletin 01

**Status:** Stable release  
**Window:** 03:00–04:10 UTC

## Summary

Routine maintenance on the **Vault Terminal Network** has completed successfully.

> All primary services came back online within the scheduled maintenance window.

### Changes deployed

- Improved shared header/footer loading across all pages.
- Refined modal scroll locking for long Markdown entries.
- Reduced perceived latency by preloading the most recent content index.
- Added a local search modal and Pip-Boy style icon set for faster scanning.

### Operator note

The terminal shell now uses a single source for repeated UI sections:

```html
<div id="headerHost"></div>
<div id="footerHost"></div>
```

### Verification matrix

| Check | Result | Notes |
|---|---|---|
| Header fragment | PASS | Loaded from `/partials/header.html` |
| Footer fragment | PASS | Loaded from `/partials/footer.html` |
| Theme persistence | PASS | Stored in `localStorage` |
| Local search | PASS | Client-side index built from Markdown and JSON |

---

For rollback details, consult the **ops ledger** under the internal docs archive.
