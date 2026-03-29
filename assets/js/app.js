
const SiteConfig = {
  pageMeta: {
    home: { title: 'Home', nav: 'home' },
    news: { title: 'News', nav: 'news' },
    projects: { title: 'Projects', nav: 'projects' },
    about: { title: 'About', nav: 'about' },
    tools: { title: 'Tools', nav: 'tools' },
    'password-generator': { title: 'Password Generator', nav: 'tools' },
    downloads: { title: 'Downloads', nav: 'tools' },
    gallery: { title: 'Gallery', nav: 'tools' },
    'contact-keys': { title: 'Contact & Keys', nav: 'tools' }
  }
};
let searchIndexPromise = null;

async function loadFragment(selector, url) {
  const host = document.querySelector(selector);
  if (!host) return;
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Failed to load ${url}`);
  host.innerHTML = await res.text();
}
function qs(sel, root = document) { return root.querySelector(sel); }
function qsa(sel, root = document) { return [...root.querySelectorAll(sel)]; }
function escapeHtml(str) { return String(str).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]); }
function normalizeText(s) { return String(s || '').toLowerCase(); }
function truncateText(s, n = 180) { const str = String(s || '').replace(/\s+/g, ' ').trim(); return str.length > n ? str.slice(0, n - 1) + '…' : str; }

const PipIcons = {
  home: '<svg class="pip-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17h16"/><path d="M7 17V9l5-4 5 4v8"/><path d="M10 17v-4h4v4"/></svg>',
  news: '<svg class="pip-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 18h14"/><path d="M7 18V6h10v12"/><path d="M10 9h4"/><path d="M10 12h4"/><path d="M10 15h3"/></svg>',
  project: '<svg class="pip-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15l5-5 3 3 6-6 2 2-8 8-3-3-3 3"/></svg>',
  about: '<svg class="pip-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3"/><path d="M6 19c1.4-3 3.5-4.5 6-4.5s4.6 1.5 6 4.5"/></svg>',
  tools: '<svg class="pip-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v3"/><path d="M12 17v3"/><path d="M4 12h3"/><path d="M17 12h3"/><circle cx="12" cy="12" r="4"/></svg>',
  password: '<svg class="pip-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><path d="M12 15v2"/></svg>',
  download: '<svg class="pip-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v10"/><path d="M8 10l4 4 4-4"/><path d="M5 19h14"/></svg>',
  gallery: '<svg class="pip-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="6" width="16" height="12" rx="2"/><path d="M8 14l2-2 3 3 3-4 2 3"/><circle cx="9" cy="10" r="1.2"/></svg>',
  contact: '<svg class="pip-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7l8 6 8-6"/><rect x="4" y="6" width="16" height="12" rx="2"/></svg>',
  search: '<svg class="pip-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="5"/><path d="M14 14l6 6"/></svg>',
  ops: '<svg class="pip-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18h16"/><path d="M6 18V9l3-3 3 3v9"/><path d="M15 18V6l3 3v9"/></svg>',
  expedition: '<svg class="pip-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l2.5 5 5.5.8-4 3.9.9 5.3L12 16.8 7.1 19l.9-5.3-4-3.9 5.5-.8z"/></svg>',
  systems: '<svg class="pip-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v3"/><path d="M12 17v3"/><path d="M4 12h3"/><path d="M17 12h3"/><path d="M6.8 6.8l2.1 2.1"/><path d="M15.1 15.1l2.1 2.1"/><circle cx="12" cy="12" r="4"/></svg>',
  communications: '<svg class="pip-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12v7"/><path d="M8 8a6 6 0 0 1 8 0"/><path d="M5 5a10 10 0 0 1 14 0"/></svg>'
};
function icon(name) { return PipIcons[name] || PipIcons.tools; }
function iconChip(name) { return `<span class="icon-chip">${icon(name)}</span>`; }
function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('site-theme', theme);
  const sel = qs('#themeSelect'); if (sel && sel.value !== theme) sel.value = theme;
}
function initTheme() {
  const saved = localStorage.getItem('site-theme') || 'vault-green'; setTheme(saved);
  document.addEventListener('change', (e) => { if (e.target && e.target.id === 'themeSelect') setTheme(e.target.value); });
}
function initMenu() {
  const btn = qs('#menuToggle'); const nav = qs('#mainNav'); if (!btn || !nav) return;
  const sync = () => { const mobile = window.matchMedia('(max-width: 760px)').matches; nav.dataset.collapsed = mobile ? (btn.getAttribute('aria-expanded') === 'true' ? 'false' : 'true') : 'false'; };
  btn.addEventListener('click', () => { const expanded = btn.getAttribute('aria-expanded') === 'true'; btn.setAttribute('aria-expanded', String(!expanded)); sync(); });
  window.addEventListener('resize', sync); sync();
}
function setActiveNav(key) { qsa('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === key)); }
function modalTemplate() {
  let backdrop = qs('#modalBackdrop'); if (backdrop) return backdrop;
  backdrop = document.createElement('div'); backdrop.className = 'modal-backdrop'; backdrop.id = 'modalBackdrop';
  backdrop.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <div class="modal-header">
        <div>
          <div class="eyebrow" id="modalEyebrow">Entry</div>
          <h3 class="modal-title" id="modalTitle">Terminal Display</h3>
          <div class="small" id="modalMeta"></div>
        </div>
        <button class="modal-close" id="modalClose" aria-label="Close modal">✕</button>
      </div>
      <div class="modal-body markdown" id="modalBody"></div>
    </div>`;
  document.body.appendChild(backdrop);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });
  qs('#modalClose', backdrop).addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  return backdrop;
}
function openModal({ title, html, eyebrow = 'Entry', meta = '' }) {
  const backdrop = modalTemplate();
  qs('#modalTitle', backdrop).textContent = title; qs('#modalEyebrow', backdrop).textContent = eyebrow; qs('#modalMeta', backdrop).textContent = meta; qs('#modalBody', backdrop).innerHTML = html;
  backdrop.classList.add('open'); document.body.style.overflow = 'hidden'; return backdrop;
}
function closeModal() {
  const backdrop = qs('#modalBackdrop'); if (!backdrop) return; backdrop.classList.remove('open'); document.body.style.overflow = '';
  if (location.hash.startsWith('#item=') || location.hash === '#about' || location.hash.startsWith('#gallery=')) history.replaceState(null, '', location.pathname + location.search);
}
async function fetchJson(url) { const res = await fetch(url, { cache: 'no-cache' }); if (!res.ok) throw new Error(`Failed to fetch ${url}`); return res.json(); }
async function fetchText(url) { const res = await fetch(url, { cache: 'no-cache' }); if (!res.ok) throw new Error(`Failed to fetch ${url}`); return res.text(); }
function getContentIcon(item, type) {
  if (type === 'news') return ({operations:'ops', expedition:'expedition', systems:'systems', communications:'communications'})[item.category] || 'news';
  if (type === 'projects') return 'project';
  return 'tools';
}
function cardMarkup(item, opts = {}) {
  const tags = (item.tags || []).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('');
  const iconName = opts.iconName || getContentIcon(item, opts.type);
  return `
    <article class="card">
      <div class="card-top">${iconChip(iconName)}<div><div class="eyebrow">${escapeHtml(opts.eyebrow || item.category || 'Entry')}</div><h3>${escapeHtml(item.title)}</h3></div></div>
      <div class="meta">${escapeHtml(item.date || '')}${item.status ? ' · ' + escapeHtml(item.status) : ''}</div>
      <p>${escapeHtml(item.summary || '')}</p>
      ${tags ? `<div class="tags">${tags}</div>` : ''}
      <div class="card-actions"><button data-open-item="${escapeHtml(item.id)}">Open Record</button></div>
    </article>`;
}
function filterItems(items, term, tag) {
  const t = normalizeText(term).trim(); const tg = normalizeText(tag);
  return items.filter(item => {
    const inTerm = !t || [item.title, item.summary, ...(item.tags || []), item.status, item.category].some(v => normalizeText(v).includes(t));
    const inTag = !tg || tg === 'all' || (item.tags || []).some(v => normalizeText(v) === tg) || normalizeText(item.status) === tg;
    return inTerm && inTag;
  });
}
function stripMarkdown(md) {
  return String(md || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/[*_~>-]/g, ' ')
    .replace(/\|/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
async function buildSearchIndex() {
  if (searchIndexPromise) return searchIndexPromise;
  searchIndexPromise = (async () => {
    const entries = [];
    const add = (entry) => entries.push(entry);

    const news = await fetchJson('/content/news/news.json');
    for (const item of news) {
      const md = await fetchText(item.file);
      add({ id: item.id, type: 'news', title: item.title, url: `/news/index.html#item=${encodeURIComponent(item.id)}`, route: item.file, icon: getContentIcon(item, 'news'), meta: `${item.date || ''} ${item.category || ''}`.trim(), summary: item.summary || '', text: `${item.title} ${item.summary || ''} ${(item.tags || []).join(' ')} ${stripMarkdown(md)}` });
    }

    const projects = await fetchJson('/content/projects/projects.json');
    for (const item of projects) {
      const md = await fetchText(item.file);
      add({ id: item.id, type: 'project', title: item.title, url: `/projects/index.html#item=${encodeURIComponent(item.id)}`, route: item.file, icon: 'project', meta: `${item.date || ''} ${item.status || ''}`.trim(), summary: item.summary || '', text: `${item.title} ${item.summary || ''} ${item.status || ''} ${(item.tags || []).join(' ')} ${stripMarkdown(md)}` });
    }

    const aboutMd = await fetchText('/content/about.md');
    add({ id: 'about-page', type: 'about', title: 'About This Installation', url: '/about/index.html#about', route: '/content/about.md', icon: 'about', meta: 'Markdown page', summary: 'About page content stored in /content/about.md', text: `About This Installation ${stripMarkdown(aboutMd)}` });

    const contactMd = await fetchText('/content/contact.md');
    add({ id: 'contact-keys', type: 'contact', title: 'Contact & Keys', url: '/tools/contact-keys/index.html', route: '/content/contact.md', icon: 'contact', meta: 'Markdown page', summary: 'PGP key, fingerprints, social links, and contact method.', text: `Contact Keys ${stripMarkdown(contactMd)}` });

    const downloads = await fetchJson('/content/downloads/downloads.json');
    downloads.forEach((item, i) => add({ id: `download-${i}`, type: 'download', title: item.name, url: item.url.startsWith('http') ? item.url : '/tools/downloads/index.html', route: item.url, icon: 'download', meta: `${item.type || ''} ${item.size || ''}`.trim(), summary: item.notes || '', text: `${item.name} ${item.notes || ''} ${item.type || ''} ${item.size || ''} ${item.sha256 || ''}` }));

    const gallery = await fetchJson('/content/gallery/gallery.json');
    for (const item of gallery) {
      let galleryText = `${item.title} ${item.summary || ''} ${item.details || ''}`;
      if (item.markdown) galleryText += ' ' + stripMarkdown(await fetchText(item.markdown));
      add({ id: item.id, type: 'gallery', title: item.title, url: `/tools/gallery/index.html#gallery=${encodeURIComponent(item.id)}`, route: item.kind === 'image' ? item.src : (item.markdown || '/content/gallery/gallery.json'), icon: 'gallery', meta: item.kind === 'image' ? 'Image gallery entry' : 'ASCII / Markdown entry', summary: item.summary || '', text: galleryText });
    }

    add({ id: 'tools-home', type: 'tools', title: 'Tools Hub', url: '/tools/index.html', route: '/tools/index.html', icon: 'tools', meta: 'Sub site', summary: 'Password generator, downloads, gallery, and contact pages.', text: 'Tools hub password generator downloads gallery contact keys' });
    add({ id: 'password-generator', type: 'password', title: 'Password Generator', url: '/tools/password-generator/index.html', route: '/tools/password-generator/index.html', icon: 'password', meta: 'Utility page', summary: 'Generate passwords and export username/site/password to CSV.', text: 'Password generator csv username website unique lowercase uppercase digit blocks hyphen' });

    return entries;
  })();
  return searchIndexPromise;
}
function scoreResult(entry, tokens, fullTerm) {
  const hay = normalizeText(`${entry.title} ${entry.summary} ${entry.text} ${entry.meta}`);
  let score = 0;
  const title = normalizeText(entry.title);
  if (fullTerm && title.includes(fullTerm)) score += title === fullTerm ? 60 : 35;
  tokens.forEach(t => {
    if (title.startsWith(t)) score += 18;
    if (title.includes(t)) score += 10;
    if (normalizeText(entry.summary).includes(t)) score += 6;
    if (hay.includes(t)) score += 3;
  });
  return score;
}
function performSearch(entries, term) {
  const fullTerm = normalizeText(term).trim();
  if (!fullTerm) return [];
  const tokens = fullTerm.split(/\s+/).filter(Boolean);
  return entries
    .map(entry => ({ ...entry, score: scoreResult(entry, tokens, fullTerm) }))
    .filter(entry => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, 30);
}
function renderSearchResults(term, entries) {
  if (!term.trim()) return `<div class="panel"><p>Type a search term to look across news, projects, about, downloads, gallery, and contact content.</p><p class="small">Keyboard: <span class="kbd">/</span> or <span class="kbd">Ctrl</span> + <span class="kbd">K</span></p></div>`;
  if (!entries.length) return `<div class="panel"><p>No local matches found for <strong>${escapeHtml(term)}</strong>.</p></div>`;
  return `<div class="result-list">` + entries.map(entry => `
    <a class="result-item" href="${entry.url}" ${entry.url.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}>
      ${iconChip(entry.icon)}
      <div>
        <div class="eyebrow">${escapeHtml(entry.type)}</div>
        <h3 style="margin:.1rem 0 .35rem">${escapeHtml(entry.title)}</h3>
        <div class="summary">${escapeHtml(truncateText(entry.summary || entry.text, 220))}</div>
        <div class="route">${escapeHtml(entry.route)}</div>
      </div>
      <div class="small">${escapeHtml(entry.meta || '')}</div>
    </a>`).join('') + `</div>`;
}
async function openSearchModal(initialTerm = '') {
  const backdrop = openModal({ title: 'Local Search', eyebrow: 'Index Scanner', meta: 'Client-side search across all content', html: `<div class="search-shell"><div class="controls"><div class="search-wrap"><input id="localSearchInput" class="search" type="search" placeholder="Search all content…"></div></div><div id="localSearchStatus" class="small">Building local index…</div><div id="localSearchResults"></div></div>` });
  const input = qs('#localSearchInput', backdrop); const status = qs('#localSearchStatus', backdrop); const resultsHost = qs('#localSearchResults', backdrop);
  input.value = initialTerm; input.focus();
  try {
    const entries = await buildSearchIndex();
    status.textContent = `${entries.length} searchable records indexed locally`;
    const render = () => { resultsHost.innerHTML = renderSearchResults(input.value, performSearch(entries, input.value)); };
    input.addEventListener('input', render); render();
  } catch (err) {
    status.textContent = 'Search index failed to load';
    resultsHost.innerHTML = `<div class="panel"><p>${escapeHtml(err.message)}</p></div>`;
  }
}
function initSearchTriggers() {
  document.addEventListener('click', (e) => { const btn = e.target.closest('#openSearchBtn'); if (btn) { e.preventDefault(); openSearchModal(); } });
  document.addEventListener('keydown', (e) => {
    const target = e.target;
    const typing = target && ['INPUT','TEXTAREA','SELECT'].includes(target.tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearchModal(); }
    else if (!typing && e.key === '/') { e.preventDefault(); openSearchModal(); }
  });
}
async function renderNewsOrProjects(type) {
  const main = qs('#app');
  const dataUrl = type === 'news' ? '/content/news/news.json' : '/content/projects/projects.json';
  const eyebrow = type === 'news' ? 'Broadcasts' : 'Projects';
  const title = type === 'news' ? 'Latest Terminal News' : 'Project Archive';
  const intro = type === 'news' ? 'Browse rich Markdown entries stored under /content/news. Search and filter results, then open each story in a terminal-style modal.' : 'Browse project files rendered from Markdown stored under /content/projects. Open any record to view detail in a modal terminal screen.';
  const items = await fetchJson(dataUrl); const allTags = ['all', ...new Set(items.flatMap(i => [ ...(i.tags || []), ...(i.status ? [i.status] : []) ]))];
  main.innerHTML = `
    <section class="hero">
      <div><div class="eyebrow">${eyebrow}</div><h2>${title}</h2><p class="subtitle">${intro}</p><div class="hero-callouts"><span class="callout">${icon('search')}<span>Searchable list</span></span><span class="callout">${icon(type === 'news' ? 'news' : 'project')}<span>Pip-Boy style icons</span></span></div></div>
    </section>
    <section class="terminal-panel">
      <div class="controls"><div class="search-wrap"><input id="searchInput" class="search" type="search" placeholder="Search ${type}…"></div><div class="filter-wrap"><select id="tagFilter" class="input" aria-label="Filter by tag or status">${allTags.map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t === 'all' ? 'All Tags / Statuses' : t)}</option>`).join('')}</select></div></div>
      <div class="status-row"><span id="resultCount"></span><span>Deep linking enabled: share the URL with <code>#item=entry-id</code>.</span><span>Global search is available from the header.</span></div>
      <div class="grid" id="cardsGrid"></div>
    </section>`;
  const cardsGrid = qs('#cardsGrid'); const searchInput = qs('#searchInput'); const tagFilter = qs('#tagFilter'); const resultCount = qs('#resultCount');
  const render = () => {
    const filtered = filterItems(items, searchInput.value, tagFilter.value);
    resultCount.textContent = `${filtered.length} record${filtered.length === 1 ? '' : 's'} visible`;
    cardsGrid.innerHTML = filtered.length ? filtered.map(item => cardMarkup(item, { eyebrow, type })).join('') : `<div class="panel" style="grid-column:1/-1">No matching records found.</div>`;
    qsa('[data-open-item]', cardsGrid).forEach(btn => btn.addEventListener('click', () => openContentItem(items, btn.dataset.openItem, type)));
  };
  searchInput.addEventListener('input', render); tagFilter.addEventListener('change', render); render();
  if (location.hash.startsWith('#item=')) { const id = decodeURIComponent(location.hash.split('=')[1]); const found = items.find(i => i.id === id); if (found) openContentItem(items, found.id, type, false); }
}
async function openContentItem(items, id, type, updateHash = true) {
  const item = items.find(i => i.id === id); if (!item) return;
  const md = await fetchText(item.file); const html = MarkdownEngine.render(md);
  openModal({ title: item.title, html, eyebrow: type === 'news' ? 'News Story' : 'Project Record', meta: `${item.date || ''}${item.status ? ' · ' + item.status : ''}` });
  if (updateHash) history.replaceState(null, '', `${location.pathname}#item=${encodeURIComponent(id)}`);
}
function initTypewriter(lines) {
  const host = qs('#typewriter'); if (!host) return; const speed = 20; let lineIdx = 0; let charIdx = 0; let output = '';
  const tick = () => { if (lineIdx >= lines.length) { host.innerHTML = `${output}<span class="cursor">▌</span>`; return; } const current = lines[lineIdx]; if (charIdx < current.length) { output += escapeHtml(current[charIdx]); charIdx++; } else { output += '<br>'; lineIdx++; charIdx = 0; } host.innerHTML = `${output}<span class="cursor">▌</span>`; setTimeout(tick, speed); }; tick();
}
async function renderHome() {
  const news = await fetchJson('/content/news/news.json'); const projects = await fetchJson('/content/projects/projects.json');
  const main = qs('#app');
  main.innerHTML = `
    <section class="hero grid">
      <div class="card" style="grid-column: span 7;"><div class="eyebrow">System Boot</div><h2>Welcome to the Vault Terminal Network</h2><p class="subtitle">A centered, responsive static site with shared header/footer, deep-linking modals, Markdown content, theme switching, Pip-Boy inspired icons, and client-side local search for IIS 10.</p><div class="hero-callouts"><span class="callout">${icon('search')}<span>Local search</span></span><span class="callout">${icon('tools')}<span>Static & IIS ready</span></span><span class="callout">${icon('gallery')}<span>Responsive mobile UI</span></span></div><div class="typewriter-box"><div id="typewriter" class="typewriter-line" aria-live="polite"></div></div></div>
      <div class="card" style="grid-column: span 5;"><div class="eyebrow">Quick Actions</div><h3>Jump directly to records</h3><div class="list"><div class="list-item"><div class="details"><h3><a href="/news/index.html#item=${encodeURIComponent(news[0].id)}">Open latest news record</a></h3><p>${escapeHtml(news[0].title)}</p></div><div class="file-meta">Deep link</div></div><div class="list-item"><div class="details"><h3><a href="/projects/index.html#item=${encodeURIComponent(projects[0].id)}">Open featured project</a></h3><p>${escapeHtml(projects[0].title)}</p></div><div class="file-meta">Deep link</div></div><div class="list-item"><div class="details"><h3><button type="button" id="homeSearchOpen" class="btn">${icon('search')}Search all content</button></h3><p>Search news, projects, about, downloads, gallery, and contact content locally.</p></div><div class="file-meta">/ or Ctrl+K</div></div></div></div>
    </section>
    <section class="section-title"><div class="eyebrow">Navigation Matrix</div><h2>Core site pages</h2><p>Every card below links to the section and includes sample content already wired up.</p></section>
    <section class="grid">
      <article class="card"><div class="card-top">${iconChip('home')}<div><div class="eyebrow">Start</div><h3>Home</h3></div></div><p>CRT intro, quick links, and featured deep links to your content.</p><div class="card-actions"><a class="btn" href="/index.html">Open Home</a></div></article>
      <article class="card"><div class="card-top">${iconChip('news')}<div><div class="eyebrow">Content</div><h3>News</h3></div></div><p>Searchable Markdown stories rendered inside a terminal-style modal.</p><div class="card-actions"><a class="btn" href="/news/index.html">Open News</a></div></article>
      <article class="card"><div class="card-top">${iconChip('project')}<div><div class="eyebrow">Content</div><h3>Projects</h3></div></div><p>Ten sample projects with tags, statuses, and rich Markdown details.</p><div class="card-actions"><a class="btn" href="/projects/index.html">Open Projects</a></div></article>
      <article class="card"><div class="card-top">${iconChip('about')}<div><div class="eyebrow">Profile</div><h3>About</h3></div></div><p>Markdown-driven page shown as a scrollable modal that stays within the viewport.</p><div class="card-actions"><a class="btn" href="/about/index.html#about">Open About</a></div></article>
      <article class="card"><div class="card-top">${iconChip('tools')}<div><div class="eyebrow">Sub Site</div><h3>Tools Hub</h3></div></div><p>Password generator, downloads, gallery, and contact/keys pages.</p><div class="card-actions"><a class="btn" href="/tools/index.html">Open Tools</a></div></article>
      <article class="card"><div class="card-top">${iconChip('search')}<div><div class="eyebrow">Search</div><h3>Local Search</h3></div></div><p>Look across all local content using a client-side index and keyboard shortcuts.</p><div class="card-actions"><button type="button" id="openLocalSearchCard">Open Search</button></div></article>
    </section>`;
  initTypewriter(['BOOT SEQUENCE INITIATED...','Loading shell modules ........ OK','Mounting content archives .... OK','Indexing local content ...... OK','Welcome, Overseer. Access granted.']);
  qs('#homeSearchOpen')?.addEventListener('click', () => openSearchModal());
  qs('#openLocalSearchCard')?.addEventListener('click', () => openSearchModal());
}
async function renderAbout() {
  const md = await fetchText('/content/about.md'); const main = qs('#app');
  main.innerHTML = `<section class="hero"><div class="eyebrow">Site Profile</div><h2>About This Installation</h2><p class="subtitle">This page stores its content in <code>/content/about.md</code> and displays it inside a scrollable modal. The main page remains fixed while the modal body scrolls.</p><div class="card-actions"><button id="openAbout">${icon('about')}Open About Modal</button><button id="openSearchFromAbout">${icon('search')}Search Content</button><a class="btn" href="/index.html">Return Home</a></div></section>`;
  const open = () => { openModal({ title: 'About This Installation', html: MarkdownEngine.render(md), eyebrow: 'About Dossier', meta: 'Source: /content/about.md' }); history.replaceState(null, '', `${location.pathname}#about`); };
  qs('#openAbout').addEventListener('click', open); qs('#openSearchFromAbout').addEventListener('click', () => openSearchModal()); if (location.hash === '#about') open();
}
function buildToolsHub() {
  const main = qs('#app');
  main.innerHTML = `
    <section class="hero"><div><div class="eyebrow">Sub Site</div><h2>Tools</h2><p class="subtitle">Utilities and supporting content living under <code>/tools</code>, with root-relative navigation so links back to the main site continue to work from anywhere in the sub site.</p></div></section>
    <section class="grid">
      <article class="card"><div class="card-top">${iconChip('password')}<div><div class="eyebrow">Utility</div><h3>Password Generator</h3></div></div><p>Create structured passwords, store username and website values, then download them as CSV.</p><div class="card-actions"><a class="btn" href="/tools/password-generator/index.html">Open Tool</a></div></article>
      <article class="card"><div class="card-top">${iconChip('download')}<div><div class="eyebrow">Hosting</div><h3>Downloads</h3></div></div><p>Serve files with size, notes, and optional SHA256 values from JSON.</p><div class="card-actions"><a class="btn" href="/tools/downloads/index.html">Open Downloads</a></div></article>
      <article class="card"><div class="card-top">${iconChip('gallery')}<div><div class="eyebrow">Visuals</div><h3>Gallery</h3></div></div><p>Image or ASCII gallery rendered in a grid with full-detail modals and green CSS tint.</p><div class="card-actions"><a class="btn" href="/tools/gallery/index.html">Open Gallery</a></div></article>
      <article class="card"><div class="card-top">${iconChip('contact')}<div><div class="eyebrow">Identity</div><h3>Contact & Keys</h3></div></div><p>Markdown panel for PGP keys, fingerprints, social links, and a simple contact method.</p><div class="card-actions"><a class="btn" href="/tools/contact-keys/index.html">Open Contact & Keys</a></div></article>
      <article class="card"><div class="card-top">${iconChip('search')}<div><div class="eyebrow">Index</div><h3>Local Search</h3></div></div><p>Scan all local content instantly from the shared header, including this sub site.</p><div class="card-actions"><button id="toolsSearchBtn">Open Search</button></div></article>
    </section>`;
  qs('#toolsSearchBtn')?.addEventListener('click', () => openSearchModal());
}
function randomLetterSet(length) {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split(''); const arr = [];
  while (arr.length < length) { const idx = Math.floor(Math.random() * alphabet.length); const ch = alphabet[idx]; if (!arr.includes(ch)) arr.push(ch); }
  return arr;
}
function generatePassword() {
  const chars = [...randomLetterSet(6), ...randomLetterSet(6), ...randomLetterSet(6)];
  const idxUpper = Math.floor(Math.random() * chars.length); let idxDigit = Math.floor(Math.random() * chars.length); while (idxDigit === idxUpper) idxDigit = Math.floor(Math.random() * chars.length);
  chars[idxUpper] = chars[idxUpper].toUpperCase(); chars[idxDigit] = String(Math.floor(Math.random() * 10));
  return `${chars.slice(0,6).join('')}-${chars.slice(6,12).join('')}-${chars.slice(12,18).join('')}`;
}
function downloadCsv(rows, filename) {
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' }); const url = URL.createObjectURL(blob); const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}
function renderPasswordGenerator() {
  const main = qs('#app');
  main.innerHTML = `<section class="hero"><div class="eyebrow">Utility</div><h2>Password Generator</h2><p class="subtitle">Generates 3 blocks of 6 characters separated by hyphens. Each block starts with unique lowercase letters, then two positions across the full password are modified: one becomes uppercase and one becomes a digit.</p></section><section class="terminal-panel"><div class="form-grid"><label><div class="small">Username</div><input id="username" class="input" type="text" placeholder="dgarner"></label><label><div class="small">Website</div><input id="website" class="input" type="text" placeholder="vault-terminal.local"></label><div class="full output-box"><div><div class="small">Generated Password</div><div class="output-password" id="passwordOutput">------ ------ ------</div><div class="notice">Format: xxxxxx-xxxxxx-xxxxxx with exactly one uppercase letter and one digit across the 18 characters.</div></div><div class="card-actions"><button id="generateBtn">Generate Password</button><button id="copyBtn">Copy</button><button id="downloadBtn">Download CSV</button></div></div></div></section>`;
  const output = qs('#passwordOutput'); const username = qs('#username'); const website = qs('#website');
  const regen = () => { output.textContent = generatePassword(); };
  qs('#generateBtn').addEventListener('click', regen);
  qs('#copyBtn').addEventListener('click', async () => { await navigator.clipboard.writeText(output.textContent); qs('#copyBtn').textContent = 'Copied'; setTimeout(() => qs('#copyBtn').textContent = 'Copy', 1200); });
  qs('#downloadBtn').addEventListener('click', () => { const stamp = new Date().toISOString(); downloadCsv([['website','username','password','created_utc'], [website.value || '', username.value || '', output.textContent, stamp]], `password-record-${Date.now()}.csv`); });
  regen();
}
async function renderDownloads() {
  const data = await fetchJson('/content/downloads/downloads.json'); const main = qs('#app');
  main.innerHTML = `<section class="hero"><div class="eyebrow">Hosting</div><h2>Downloads</h2><p class="subtitle">List of hosted files, notes, optional SHA256 values, and direct download links. No modal is used here.</p></section><section class="list" id="downloadsList"></section>`;
  qs('#downloadsList').innerHTML = data.map(item => `<div class="list-item"><div class="details"><h3><a href="${item.url}" ${item.url.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}>${escapeHtml(item.name)}</a></h3><p>${escapeHtml(item.notes || '')}</p>${item.sha256 ? `<div class="small">SHA256: <code>${escapeHtml(item.sha256)}</code></div>` : ''}</div><div class="file-meta"><div>${escapeHtml(item.size || 'Size unknown')}</div><div>${escapeHtml(item.type || '')}</div></div></div>`).join('');
}
async function renderGallery() {
  const items = await fetchJson('/content/gallery/gallery.json'); const main = qs('#app');
  main.innerHTML = `<section class="hero"><div class="eyebrow">Visual Archive</div><h2>Gallery</h2><p class="subtitle">Images and ASCII entries are displayed in a responsive grid. Click an item to open full details in a modal.</p></section><section class="gallery-grid" id="galleryGrid"></section>`;
  const grid = qs('#galleryGrid');
  grid.innerHTML = items.map(item => `<article class="gallery-card">${item.kind === 'image' ? `<img src="${item.thumbnail || item.src}" alt="${escapeHtml(item.title)}">` : `<div class="ascii-box">${escapeHtml(item.preview || '').slice(0, 220)}</div>`}<div class="card-top" style="margin-top:12px">${iconChip('gallery')}<div><h3>${escapeHtml(item.title)}</h3></div></div><p class="small">${escapeHtml(item.summary || '')}</p><div class="card-actions"><button data-open-gallery="${escapeHtml(item.id)}">Open Detail</button></div></article>`).join('');
  qsa('[data-open-gallery]').forEach(btn => btn.addEventListener('click', () => openGalleryItem(items, btn.dataset.openGallery)));
  if (location.hash.startsWith('#gallery=')) { const id = decodeURIComponent(location.hash.split('=')[1]); const found = items.find(i => i.id === id); if (found) openGalleryItem(items, id, false); }
}
async function openGalleryItem(items, id, updateHash = true) {
  const item = items.find(i => i.id === id); if (!item) return; let body = '';
  if (item.kind === 'image') { body = `<p>${escapeHtml(item.summary || '')}</p><img src="${item.src}" alt="${escapeHtml(item.title)}">`; if (item.details) body += `<p>${escapeHtml(item.details)}</p>`; }
  else { const md = item.markdown ? await fetchText(item.markdown) : `# ${item.title}\n\n\`\`\`\n${item.ascii || ''}\n\`\`\``; body = MarkdownEngine.render(md); }
  openModal({ title: item.title, html: body, eyebrow: 'Gallery Entry', meta: item.kind === 'image' ? 'Image' : 'ASCII / Markdown' });
  if (updateHash) history.replaceState(null, '', `${location.pathname}#gallery=${encodeURIComponent(id)}`);
}
async function renderContact() {
  const md = await fetchText('/content/contact.md'); const main = qs('#app');
  main.innerHTML = `<section class="hero"><div class="eyebrow">Identity</div><h2>Contact & Keys</h2><p class="subtitle">Markdown-powered contact page for public keys, fingerprints, social links, and contact instructions.</p></section><section class="terminal-panel markdown">${MarkdownEngine.render(md)}</section>`;
}
async function initPage() {
  const pageKey = document.body.dataset.page || 'home'; const meta = SiteConfig.pageMeta[pageKey] || SiteConfig.pageMeta.home;
  document.title = `${meta.title} · Vault Terminal Network`;
  await loadFragment('#headerHost', '/partials/header.html'); await loadFragment('#footerHost', '/partials/footer.html');
  initTheme(); initMenu(); initSearchTriggers(); setActiveNav(meta.nav);
  switch (pageKey) {
    case 'home': await renderHome(); break;
    case 'news': await renderNewsOrProjects('news'); break;
    case 'projects': await renderNewsOrProjects('projects'); break;
    case 'about': await renderAbout(); break;
    case 'tools': buildToolsHub(); break;
    case 'password-generator': renderPasswordGenerator(); break;
    case 'downloads': await renderDownloads(); break;
    case 'gallery': await renderGallery(); break;
    case 'contact-keys': await renderContact(); break;
    default: await renderHome();
  }
}
document.addEventListener('DOMContentLoaded', () => { initPage().catch(err => { console.error(err); const app = document.getElementById('app'); if (app) app.innerHTML = `<div class="panel"><h2>Initialization error</h2><p>${escapeHtml(err.message)}</p></div>`; }); });
