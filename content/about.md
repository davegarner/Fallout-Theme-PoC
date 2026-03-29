# About This Installation

Welcome to the **Vault Terminal Network** sample site.

This build is designed to be hosted as a **static HTML site** on **IIS 10** at the **web root** of a Windows Server installation.

## Goals

- Deliver a retro terminal visual style inspired by classic green phosphor displays.
- Keep content easy to edit using Markdown and JSON.
- Share common layout fragments across all pages.
- Work smoothly on desktop and mobile browsers.
- Provide a **local client-side search** across all content.

## Editing guide

1. Update `/partials/header.html` to change the site header globally.
2. Update `/partials/footer.html` to change the site footer globally.
3. Edit Markdown files in `/content` to change rich page content.
4. Edit JSON index files to add or remove list items.

## Notes

> This modal is intentionally capped to the viewport and the **modal body scrolls** instead of the main page.

### Theme presets

- Vault Green
- Blue Hue
- Light Green Hue
- Yellow Hue
- Orange Hue

### Search shortcuts

- Press `/` anywhere outside an input
- Press `Ctrl + K` (or `Cmd + K`)
- Click **Search** in the shared header

### Deep link examples

- `/news/index.html#item=vault-ops-bulletin-01`
- `/projects/index.html#item=reactor-retrofit`
- `/tools/gallery/index.html#gallery=vault-poster`

---

You can safely replace all sample text with your own content while keeping the structure intact.
