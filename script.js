// IIFE to avoid polluting global scope
(function (window) {
  "use strict";

  // define regex patterns for different languages
  const patterns = {
    javascript: [
      // comments
      { type: "comment", regex: /\/\/.*|\/\*[\s\S]*?\*\//g },
      // strings
      { type: "string", regex: /(['\"])(?:\\.|(?!\1).)*\1/g },
      // numbers
      { type: "number", regex: /\b\d+(?:\.\d+)?\b/g },
      // keywords (small set)
      {
        type: "keyword",
        regex:
          /\b(?:const|let|var|if|else|for|while|function|return|class|new|switch|case|break|try|catch|throw|import|from|export|await|async)\b/g,
      },
      // booleans
      { type: "boolean", regex: /\b(?:true|false|null|undefined)\b/g },
      // punctuation
      { type: "punctuation", regex: /[{}[\]();,.<>:+\-*/%=&|!~^]/g },
    ],
    python: [
      { type: "comment", regex: /#.*/g },
      {
        type: "string",
        regex: /(?:'''[\s\S]*?'''|"""[\s\S]*?"""|(['\"])(?:\\.|(?!\1).)*\1)/g,
      },
      { type: "number", regex: /\b\d+(?:\.\d+)?\b/g },
      {
        type: "keyword",
        regex:
          /\b(?:def|class|if|elif|else|for|while|return|import|from|as|with|try|except|finally|lambda|yield|await|async|pass|raise|in|is|and|or|not)\b/g,
      },
      { type: "boolean", regex: /\b(?:True|False|None)\b/g },
      { type: "punctuation", regex: /[{}[\]():.,<>+=\-*/%&|^~]/g },
    ],
    html: [
      { type: "comment", regex: /<!--([\s\S]*?)-->/g },
      {
        type: "tag",
        regex:
          /<\/?[a-zA-Z0-9\-]+(?:\s+[a-zA-Z0-9\-:]+(?:=(?:"[^"]*"|'[^']*'|[^\s>]+))?)*\s*\/?>/g,
      },
      { type: "string", regex: /"[^"]*"|'[^']*'/g },
    ],
  };

  // escape html special characters
  function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  // tokenize and wrap matches with spans. We do a simple approach: find all matches and build map of ranges
  function highlightText(text, lang) {
    const pats = patterns[lang] || [];
    const tokens = [];
    const used = Array(text.length).fill(null);

    // find all matches for each pattern
    pats.forEach((p) => {
      let m;
      try {
        while ((m = p.regex.exec(text)) !== null) {
          const start = m.index;
          const end = start + m[0].length;
          // mark if not already used by higher priority token
          let conflict = false;
          for (let i = start; i < end; i++)
            if (used[i]) {
              conflict = true;
              break;
            }
          if (conflict) continue;
          for (let i = start; i < end; i++) used[i] = p.type;
          tokens.push({ start, end, type: p.type, content: m[0] });
        }
      } catch (e) {
        /* regex error, skip */
      }
    });

    // sort tokens by start
    tokens.sort((a, b) => a.start - b.start);

    // build output by walking through text
    let out = "";
    let idx = 0;
    tokens.forEach((t) => {
      if (t.start > idx) {
        out += escapeHtml(text.slice(idx, t.start));
      }
      out +=
        `<span class="token ${t.type}">` + escapeHtml(t.content) + "</span>";
      idx = t.end;
    });
    if (idx < text.length) out += escapeHtml(text.slice(idx));
    return out;
  }

  // process a single code block element
  function processBlock(block) {
    const lang =
      (block.getAttribute("data-lang") || block.className || "")
        .toLowerCase()
        .replace("language-", "") || "javascript";
    const code = block.textContent || "";
    const highlighted = highlightText(code, lang);
    // preserve newlines and wrap
    block.innerHTML =
      '<pre class="code"><code>' + highlighted + "</code></pre>";
  }

  // highlight all code blocks matching selector (or all if none)
  function highlight(selector) {
    const blocks =
      typeof selector === "string"
        ? document.querySelectorAll(selector)
        : selector ||
          document.querySelectorAll(
            "pre[data-lang], pre.code, code[data-lang], code"
          );
    blocks.forEach((b) => {
      // support <pre><code> and <code> or <pre>
      if (
        b.tagName.toLowerCase() === "code" &&
        b.parentElement &&
        b.parentElement.tagName.toLowerCase() === "pre"
      ) {
        processBlock(b.parentElement);
      } else {
        processBlock(b);
      }
    });
  }
  
  // highlight code string\
  function highlightString(code, lang, options) {
    const highlighted = highlightText(code, (lang || "javascript").toLowerCase());
    const wrapped = '<pre class="code"><code>' + highlighted + "</code></pre>";
    if (options && options.includeStyle) {
      return getInlineStyle() + wrapped;
    }
    return wrapped;
  }

  // auto-run on DOMContentLoaded for quick demo
  document.addEventListener("DOMContentLoaded", () => {
    if (document.querySelector("pre[data-lang], pre.code, code[data-lang], code")) {
      highlight("pre, code");
    }
  });

  // expose API
  window.minish = {highlight, highlightString};

  // end IIFE
})(window);
