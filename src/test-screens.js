const fs = require('fs');
const { JSDOM } = require('jsdom');

const strings = [
  'Open files in',
  'Open external links in',
  'Editor for threads on this PC, cloud machine files open in the pane',
  'Show Capy in the system tray',
  'Keep Capy in the system tray; closing the window hides it instead of quitting',
  'System tray organization',
  'Which organization\'s threads the tray menu follows',
  'Last used',
  'System default',
  'Steer',
  'Interrupt',
  'Queue',
  'Used for voice input on this device',
  'You and each referee earn up to $500 in credits after their first full-price payment',
  'Apply credits',
  'Available after a full-price payment in any organization you belong to',
  '10 qualified referrals permanently unlock 1% of referred customers\' subscription and credit-purchase cash collected',
  '10 more to unlock',
  'A second step after a password or email-code sign-in, and a passkey sign-in covers both steps',
  'Turn on to ask for a passkey, an authenticator code or a recovery code after a password or email code',
  'Set up when you turn on two-step verification, with an app like 1Password or Google Authenticator',
  'Available once two-step verification is on',
  'Sign in with Face ID, Touch ID, Windows Hello or a security key, and with two-step verification on, a passkey also works as the second step',
  'Add a passkey to turn this on',
  'Capy\'s review checks the endpoints and services a pull request touches against live telemetry and notes whether production degrades when it merges.',
  '3 days',
  'Show 5 more',
  '12 of 30',
  'Settings',
  'Delete thread',
  'Some random user text that is not a UI string',
  'Open issue',
];

const html = '<!doctype html><html><head><title>Capy</title></head><body><div id="app">' +
  strings.map((s, i) => `<span id="s${i}">${s.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`).join('\n') +
  '</div></body></html>';

const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/' });
const { window } = dom;
const script = fs.readFileSync('../l10n-zh.js', 'utf8');
const el = window.document.createElement('script');
el.textContent = script;
window.document.body.appendChild(el);

setTimeout(() => {
  const d = window.document;
  let bad = 0;
  strings.forEach((s, i) => {
    const out = d.getElementById('s' + i).textContent;
    const same = out === s;
    const mixed = /[\u4e00-\u9fff]/.test(out) && /[A-Za-z]{3,}/.test(out.replace(/Capy|PC|ID|API|GitHub|Linear|Slack|Windows Hello|1Password|Google Authenticator|Face|Touch|Hello|passkey|Capy's/g, ''));
    if (same || mixed) bad++;
    console.log((same ? '[SAME] ' : mixed ? '[MIXED] ' : '[OK]   ') + JSON.stringify(s) + ' => ' + JSON.stringify(out));
  });
  console.log('bad:', bad);
  process.exit(0);
}, 600);
