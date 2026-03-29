# Archive Index Expanded

The archive format now supports richer Markdown authoring for operators who need quick content updates.

## Supported authoring elements

- Headings and subheadings
- Bullet and numbered lists
- Inline code like `fetch('/content/news/news.json')`
- Fenced code blocks
- Tables and blockquotes
- Standard hyperlinks such as [Return Home](/index.html)

## Why this matters

Markdown keeps content changes **simple**, **traceable**, and **portable**. The same content is also searchable through the new local index.

```json
{
  "id": "archive-index-expanded",
  "title": "Archive Index Expanded"
}
```

### Recommended workflow

1. Add or edit a `.md` file in the correct content folder.
2. Add the entry to the corresponding JSON index.
3. Reload the page and verify the modal output.
4. Use the shared search to confirm the new content is discoverable.
