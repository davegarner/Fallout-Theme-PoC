
(function () {
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function inlineFormat(text) {
    let s = escapeHtml(text);
    s = s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img alt="$1" src="$2">');
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/__([^_]+)__/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    s = s.replace(/_([^_]+)_/g, '<em>$1</em>');
    s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    return s;
  }

  function renderTable(lines, i) {
    if (i + 1 >= lines.length) return null;
    const h = lines[i];
    const sep = lines[i + 1];
    if (!/^\|?.+\|.+$/.test(h) || !/^\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?$/.test(sep)) return null;
    const rows = [];
    let j = i;
    while (j < lines.length && /^\|?.+\|.+$/.test(lines[j])) {
      rows.push(lines[j]);
      j++;
    }
    const parse = line => line.replace(/^\||\|$/g, '').split('|').map(c => inlineFormat(c.trim()));
    const header = parse(rows[0]);
    const bodyRows = rows.slice(2).map(parse);
    let html = '<table><thead><tr>' + header.map(c => `<th>${c}</th>`).join('') + '</tr></thead><tbody>';
    html += bodyRows.map(r => '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>').join('');
    html += '</tbody></table>';
    return { html, nextIndex: j - 1 };
  }

  function render(md) {
    const lines = String(md).replace(/\r\n/g, '\n').split('\n');
    let html = '';
    let inCode = false;
    let codeBuffer = [];
    let listType = null;
    let blockquoteOpen = false;

    function closeList() {
      if (listType) {
        html += `</${listType}>`;
        listType = null;
      }
    }
    function closeQuote() {
      if (blockquoteOpen) {
        html += '</blockquote>';
        blockquoteOpen = false;
      }
    }

    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i];
      const line = raw.trimEnd();

      if (/^```/.test(line)) {
        closeList(); closeQuote();
        if (!inCode) {
          inCode = true; codeBuffer = [];
        } else {
          html += `<pre><code>${escapeHtml(codeBuffer.join('\n'))}</code></pre>`;
          inCode = false; codeBuffer = [];
        }
        continue;
      }
      if (inCode) { codeBuffer.push(raw); continue; }

      const table = renderTable(lines, i);
      if (table) {
        closeList(); closeQuote();
        html += table.html;
        i = table.nextIndex;
        continue;
      }

      if (!line.trim()) {
        closeList(); closeQuote();
        continue;
      }
      if (/^---+$/.test(line) || /^\*\*\*+$/.test(line)) {
        closeList(); closeQuote();
        html += '<hr>';
        continue;
      }
      const heading = line.match(/^(#{1,6})\s+(.+)$/);
      if (heading) {
        closeList(); closeQuote();
        const level = heading[1].length;
        html += `<h${level}>${inlineFormat(heading[2])}</h${level}>`;
        continue;
      }
      if (/^>\s?/.test(line)) {
        closeList();
        if (!blockquoteOpen) { html += '<blockquote>'; blockquoteOpen = true; }
        html += `<p>${inlineFormat(line.replace(/^>\s?/, ''))}</p>`;
        continue;
      } else {
        closeQuote();
      }
      const ul = line.match(/^[-*+]\s+(.+)$/);
      const ol = line.match(/^\d+\.\s+(.+)$/);
      if (ul || ol) {
        const wanted = ul ? 'ul' : 'ol';
        if (listType !== wanted) {
          closeList();
          html += `<${wanted}>`;
          listType = wanted;
        }
        html += `<li>${inlineFormat((ul || ol)[1])}</li>`;
        continue;
      } else {
        closeList();
      }
      html += `<p>${inlineFormat(line)}</p>`;
    }
    if (inCode) html += `<pre><code>${escapeHtml(codeBuffer.join('\n'))}</code></pre>`;
    closeList(); closeQuote();
    return html;
  }

  window.MarkdownEngine = { render };
})();
