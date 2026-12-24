const fs = require('fs');
const { JSDOM } = require('jsdom');

const html = `<!doctype html><html><head><title>Capy</title></head><body>
<div id="app">
  <button aria-label="Open issue" title="Copy link">Open issue</button>
  <input placeholder="Search threads" />
  <span>3 days</span>
  <span>Show 5 more</span>
  <span>12 of 30</span>
  <div data-slot="captain-bubble"><p>Done</p><p>Open issue</p></div>
  <div data-slot="user-bubble"><p>Cancel</p></div>
  <pre><code>Cancel</code></pre>
  <div contenteditable="true">Cancel</div>
  <div class="cm-editor"><span>Cancel</span></div>
  <span>Some random user text that is not a UI string</span>
  <span>Settings</span>
  <span>Delete thread</span>
</div>
</body></html>`;

const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/' });
const { window } = dom;
const script = fs.readFileSync('../l10n-zh.js', 'utf8');
const el = window.document.createElement('script');
el.textContent = script;
window.document.body.appendChild(el);

setTimeout(() => {
  const d = window.document;
  const q = (sel) => d.querySelector(sel);
  const results = {
    buttonText: q('button').textContent,
    ariaLabel: q('button').getAttribute('aria-label'),
    title: q('button').getAttribute('title'),
    placeholder: q('input').getAttribute('placeholder'),
    days: d.querySelectorAll('span')[0].textContent,
    showMore: d.querySelectorAll('span')[1].textContent,
    of: d.querySelectorAll('span')[2].textContent,
    captainBubble: q('[data-slot="captain-bubble"]').textContent,
    userBubble: q('[data-slot="user-bubble"]').textContent,
    code: q('pre').textContent,
    editable: q('[contenteditable]').textContent,
    cm: q('.cm-editor').textContent,
    random: d.querySelectorAll('span')[3].textContent,
    settings: d.querySelectorAll('span')[4].textContent,
    deleteThread: d.querySelectorAll('span')[5].textContent,
    lang: d.documentElement.lang,
  };
  console.log(JSON.stringify(results, null, 2));

  // Dynamic mutation test
  const s = d.createElement('span');
  s.textContent = 'Loading';
  d.getElementById('app').appendChild(s);
  setTimeout(() => {
    console.log('dynamic added:', s.textContent);
    s.textContent = 'Save';
    setTimeout(() => {
      console.log('characterData update:', s.textContent);
      process.exit(0);
    }, 100);
  }, 100);
}, 600);
