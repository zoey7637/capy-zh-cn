const fs = require('fs');

const dict = {};
for (let i = 1; i <= 8; i++) {
  for (const line of fs.readFileSync('manual' + i + '.tsv', 'utf8').split(/\r?\n/)) {
    if (!line.trim()) continue;
    const idx = line.indexOf('\t');
    if (idx < 0) continue;
    const en = line.slice(0, idx), zh = line.slice(idx + 1);
    if (en && zh) dict[en] = zh;
  }
}
console.log('manual entries', Object.keys(dict).length);

const ext = JSON.parse(fs.readFileSync('added-ext.json', 'utf8'));
let extAdded = 0;
for (const [en, zh] of Object.entries(ext)) {
  if (!dict[en] && en && zh) { dict[en] = zh; extAdded++; }
}
console.log('ext added', extAdded, 'total', Object.keys(dict).length);

const extra = require('./extra-zh.js');
for (const [en, zh] of Object.entries(extra.dict)) dict[en] = zh;
const extra014 = require('./extra-014.js');
for (const [en, zh] of Object.entries(extra014.dict)) dict[en] = zh;
const extra014b = require('./extra-014b.js');
for (const [en, zh] of Object.entries(extra014b.dict)) dict[en] = zh;
const extra014c = require('./extra-014c.js');
for (const [en, zh] of Object.entries(extra014c.dict)) dict[en] = zh;
for (const name of ['extra-0142a.js', 'extra-0142b.js', 'extra-0142c.js', 'extra-0142d.js', 'extra-0142e.js', 'extra-0142f.js', 'extra-0142g.js', 'extra-0142h.js']) {
  const mod = require('./' + name);
  for (const [en, zh] of Object.entries(mod.dict || {})) dict[en] = zh;
}
console.log('after extra', Object.keys(dict).length);

const RISKY = new Set([
  '${} in', '${} on', '${} to', '${} of ${}', '${} and ${}', '${} for ${}', '${} by ${}', '${} in ${}',
  'in ${}', 'to ${}', 'on ${}', 'for ${}', 'from ${}', 'with ${}', 'by ${}', 'as ${}', 'into ${}',
  '${} into ${}', '${} for ${} in', '${} ${} in ${}', '${} ${} name', '${} ${} value', '${} ${} hooks',
  '${} ${} times', '${} ${} changed', '${} ${} options', '${} ${} for everyone', '${} ${} from Explore',
  '${} ${} on ${}', '${} ${} memory ${}', '${} ${} working on this issue', '${} ${}${} for ${}', '${} ${}${}',
  '${} ${}', '${} ${} ${}', '${} (${})', '${} · ${}', '${}${} options', '${} ${} off on ${}, Capy can\'t ${}',
]);

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const DROP = new Set(['Waiting for ${}', '${} left ${}', '${} done', '${} failed', '${} threads', '${} pull requests${}', '${} instructions', '${} passed', 'Keep ${}?', 'Added ${}${}', '${} refused the request. Running on ${}']);
const rules = [];
const seen = new Set();
function addRule(tpl, zh) {
  if (seen.has(tpl) || RISKY.has(tpl) || DROP.has(tpl)) return;
  seen.add(tpl);
  const parts = tpl.split('${}');
  let re = '^';
  for (let i = 0; i < parts.length; i++) {
    re += escapeRe(parts[i]);
    if (i < parts.length - 1) re += '(.+?)';
  }
  re += '$';
  let rep = zh;
  for (let i = 0; i < parts.length - 1; i++) rep = rep.split('{' + i + '}').join('$' + (i + 1));
  rules.push({ re, rep, tpl });
}
for (const line of fs.readFileSync('dyn-rules-safe.tsv', 'utf8').split(/\r?\n/)) {
  if (!line.trim()) continue;
  const idx = line.indexOf('\t');
  if (idx < 0) continue;
  addRule(line.slice(0, idx), line.slice(idx + 1));
}
for (const [tpl, zh] of Object.entries(extra.rules)) addRule(tpl, zh);
for (const [tpl, zh] of Object.entries(extra014.rules)) addRule(tpl, zh);
for (const [tpl, zh] of Object.entries(extra014b.rules)) addRule(tpl, zh);
for (const [tpl, zh] of Object.entries(extra014c.rules)) addRule(tpl, zh);
console.log('rules', rules.length);
rules.push({ re: '^(\\d[\\d,.]*)\\s+of\\s+(\\d[\\d,.]*)$', rep: '$1 / $2', tpl: '${} of ${} (numeric)' });

fs.writeFileSync('zh-dict.json', JSON.stringify(dict));
fs.writeFileSync('zh-rules.json', JSON.stringify(rules));
console.log('sample rule', rules[0], rules[rules.length - 1]);
