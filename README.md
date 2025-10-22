# Mini Syntax Highlighter (minimalistic)

Lightweight, dependency-free syntax highlighter for small code snippets. Designed for online course content where fast load and mobile-responsiveness matter.

---

## Features
- Supports JavaScript, Python, and HTML (regex-based tokenization)
- Mobile-responsive styles
- No external dependencies, single small JS file

---

## Installation

Just copy `script.js` and `styles.css` into your site and include them:

```html
<link rel="stylesheet" href="styles.css">
<script src="script.js" defer></script>
```

## Usage

Wrap code in `<pre>` (or `<code>`) and add `data-lang` attribute. Example:

```html
<pre data-lang="javascript"><code>
// JS code here
</code></pre>
```

## Demo

Open `index.html` in a browser to see examples for JavaScript, Python and HTML.

---

## Notes & limitations

- This is intentionally minimal and uses simple regular expressions. It is not a full parser and may mis-highlight complex edge cases (nested templates, ambiguous tokens).
- For larger usage, consider using a mature library (Prism, highlight.js) if you need full language support.

---

## Performance

The demo is designed to be tiny and should load within 1 second on modern connections. Keep code snippets short to preserve speed.