Vault Terminal Network - Static Site (v2)

New in v2
- Pip-Boy style SVG icons used across navigation, cards, and utilities.
- Local client-side search across news, projects, about, downloads, gallery, and contact content.
- Search shortcuts: / and Ctrl+K (Cmd+K on macOS keyboards).

Hosting target
- IIS 10 at the site root on Windows Server 2025.

How it works
- Shared header/footer are fetched from /partials/header.html and /partials/footer.html.
- Content is stored in /content as Markdown or JSON.
- Root-relative links ensure navigation back to the main site works from /tools.
- Deep links use URL hashes, for example:
  /news/index.html#item=vault-ops-bulletin-01
  /projects/index.html#item=reactor-retrofit
  /about/index.html#about
  /tools/gallery/index.html#gallery=vault-poster
- Local search is assembled in the browser by fetching the JSON indexes and Markdown files.

Editing content
- News index: /content/news/news.json
- News articles: /content/news/*.md
- Projects index: /content/projects/projects.json
- Project entries: /content/projects/*.md
- About page: /content/about.md
- Downloads index: /content/downloads/downloads.json
- Gallery index: /content/gallery/gallery.json
- Contact page: /content/contact.md

Deployment
1. Copy all files to the IIS web root, such as C:\inetpub\wwwroot2. Ensure Static Content is enabled in IIS.
3. Browse to the site root.

Customization ideas
- Replace the placeholder images in /assets/img/gallery.
- Replace the sample downloads in /assets/downloads.
- Update the PGP block in /content/contact.md.
- Adjust colors in /assets/css/styles.css or add more themes.
- Update SVG icon markup in /partials/header.html and /assets/js/app.js if you want different icon shapes.
