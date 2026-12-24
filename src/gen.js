const fs = require('fs');

const dict = JSON.parse(fs.readFileSync('zh-dict.json', 'utf8'));
const rules = JSON.parse(fs.readFileSync('zh-rules.json', 'utf8'));

// Make rule regexes newline-safe
for (const r of rules) {
  r.re = r.re.replace(/\(\.\+\?\)/g, '([\\s\\S]+?)');
}
// More specific rules (more literal text) must be tried first
rules.sort((a, b) => {
  const lit = (t) => t.replace(/\$\{\}/g, '').length;
  return lit(b.tpl || '') - lit(a.tpl || '');
});

const script = `(function () {
  'use strict';
  if (window.__capyL10nZh) return;
  window.__capyL10nZh = true;

  var DICT = ${JSON.stringify(dict)};
  var RULES = ${JSON.stringify(rules.map(function (r) { return [r.re, r.rep, r.tpl || '']; }))};

  var compiled = [];
  for (var i = 0; i < RULES.length; i++) {
    try { compiled.push([new RegExp(RULES[i][0]), RULES[i][1], RULES[i][2]]); } catch (e) {}
  }

  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt', 'data-tooltip', 'label', 'aria-description'];
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, CODE: 1, PRE: 1, TEXTAREA: 1, KBD: 1, SVG: 1, MATH: 1, CANVAS: 1 };
  var SKIP_SELECTOR = '[contenteditable="true"], .cm-editor, .xterm, .monaco-editor, [data-l10n-skip], [data-slot="captain-bubble"], [data-slot="user-bubble"], [data-slot="composer-editor"]';
  var hasOwn = Object.prototype.hasOwnProperty;

  function nameLike(cap) {
    var words = cap.split(' ');
    for (var w = 0; w < words.length; w++) {
      var word = words[w];
      if (!word) continue;
      if (/^[A-Z0-9@#._'’&+()\\/$:-]/.test(word)) continue;
      if (/^(of|the|and|for|in|on|to|a|an|de|van|von|la|le|el|al|bin|binti|y|e|da|del|della|di|du|san|santa)$/i.test(word)) continue;
      return false;
    }
    return true;
  }

  function captureOk(cap, tpl, litLen, allowSpace) {
    if (/^\\d[\\d,.]*\\s?(%|ms|px|GB|MB|KB|s|m|h|d|days|hours|minutes|seconds)?$/i.test(cap)) return true;
    if (/^[\\w@#./:$,-]+$/.test(cap) && /[\\d@#/_.:$,-]/.test(cap)) return true;
    if (cap.length > 40 || /[.!?;](\\s|$)/.test(cap)) return false;
    if (litLen >= 25) return true;
    if (allowSpace && nameLike(cap)) return true;
    return false;
  }

  function translateString(raw, allowRules) {
    if (!raw) return null;
    var t = raw.trim();
    if (!t) return null;
    if (hasOwn.call(DICT, t)) {
      var idx = raw.indexOf(t);
      return raw.slice(0, idx) + DICT[t] + raw.slice(idx + t.length);
    }
    if (allowRules) {
      for (var i = 0; i < compiled.length; i++) {
        var m = compiled[i][0].exec(t);
        if (m) {
          var tpl = compiled[i][2] || '';
          var litLen = tpl.replace(/\\$\\{\\}/g, '').trim().length;
          var allowSpace = litLen >= 15 || /:\\s*\\$\\{\\}\\s*$/.test(tpl) || /\\b(at|in|for|to|with|on|add|thread|tag)\\s*\\$\\{\\}\\s*$/.test(tpl) || /\\bmode$/.test(tpl) || (/\\?$/.test(tpl) && litLen >= 10);
          var ok = true;
          for (var g = 1; g < m.length; g++) {
            if (!captureOk(m[g], tpl, litLen, allowSpace)) { ok = false; break; }
          }
          if (!ok) continue;
          var out = compiled[i][1];
          for (var j = m.length - 1; j >= 1; j--) out = out.split('$' + j).join(m[j]);
          var k = raw.indexOf(t);
          return raw.slice(0, k) + out + raw.slice(k + t.length);
        }
      }
    }
    return null;
  }

  window.__capyZhT = translateString;

  function shouldSkip(el) {
    if (!el || el.nodeType !== 1) return false;
    var tag = el.tagName;
    if (tag && SKIP_TAGS[String(tag).toUpperCase()]) return true;
    if (el.closest && el.closest(SKIP_SELECTOR)) return true;
    return false;
  }

  function translateTextNode(node) {
    if (!node || node.nodeType !== 3) return;
    var parent = node.parentNode;
    if (!parent || parent.nodeType !== 1) return;
    if (shouldSkip(parent)) return;
    var v = node.nodeValue;
    if (!v || v.length > 400) return;
    var out = translateString(v, true);
    if (out !== null && out !== v) node.nodeValue = out;
  }

  function translateAttrs(el) {
    if (!el || el.nodeType !== 1) return;
    if (shouldSkip(el)) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      if (el.hasAttribute && el.hasAttribute(a)) {
        var v = el.getAttribute(a);
        if (v && v.length <= 400) {
          var out = translateString(v, true);
          if (out !== null && out !== v) el.setAttribute(a, out);
        }
      }
    }
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { translateTextNode(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) {
      translateAttrs(root);
      if (shouldSkip(root)) return;
    }
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walker.nextNode())) {
      if (n.nodeType === 3) translateTextNode(n);
      else if (n.nodeType === 1) translateAttrs(n);
    }
  }

  var scheduled = false;
  var pending = [];
  function flush() {
    scheduled = false;
    var items = pending;
    pending = [];
    for (var i = 0; i < items.length; i++) {
      try {
        var m = items[i];
        if (m.type === 'characterData') translateTextNode(m.target);
        else if (m.type === 'attributes') translateAttrs(m.target);
        else if (m.type === 'childList') {
          for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
        }
      } catch (e) {}
    }
  }
  function onMutations(muts) {
    for (var i = 0; i < muts.length; i++) pending.push(muts[i]);
    if (!scheduled) { scheduled = true; setTimeout(flush, 0); }
  }

  function start() {
    try {
      if (document.documentElement) document.documentElement.lang = 'zh-CN';
      walk(document.body || document.documentElement);
      var obs = new MutationObserver(onMutations);
      obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    } catch (e) {}
  }

  if (document.readyState === 'complete') setTimeout(start, 200);
  else window.addEventListener('load', function () { setTimeout(start, 200); }, { once: true });
})();
`;

fs.writeFileSync('../l10n-zh.js', script);
console.log('wrote ../l10n-zh.js', script.length, 'bytes');
