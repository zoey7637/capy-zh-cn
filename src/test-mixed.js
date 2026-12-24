const fs = require('fs');
const { JSDOM } = require('jsdom');

const strings = [
  'No banked resets left on this ChatGPT account',
  'Avatars stack on the left with a 6 px overlap, the title sits beside them, and one meta line runs under the title with the member count and the last activity.',
  'Picked up where I left off. The group header now matches web:',
  'Waiting for you to approve the sign-in in the browser…',
  'Waiting for more events',
  'Waiting for the first step',
  'Subagent 1 is reproducing the race on its own machine with 200 repeats. Subagent 2 is reading the listener registration on this machine.',
  'Subagent machine',
  'Subagent 1 completed.',
  'account link failed',
  'send failed',
  'Your endpoint failed',
  'both async and sync fetching of the wasm failed',
  'Needs you, 3 threads',
  'view threads',
  'The command was cancelled because you switched threads',
  'Eleven pull requests are waiting on your word to merge.',
  'Added the two new labels to the mobile repo',
  'Added to Acme',
  'Previous 7 days',
  'Session stopped after 5 minutes',
  'Could not update the models',
  'Subscriptions connected',
  'Slack is connected',
  'Reaction added',
  'Once it is added',
  'Already added',
  'The reaction was not removed',
  'Signer was removed',
  'Approval withdrawal pending',
  'Registration pending',
  'Subscriptions disconnected',
  'Enter instructions',
  'Let Capy skip matches that don’t need action based on your instructions',
  'Clipboard read timed out after 30000 ms',
  'A full playthrough of each screen, every frame under 16.7 ms',
  'github done',
  'put the phones master in my OneDrive and tell me when REL-41 is done',
  'The argument must be a React element, but you passed',
  'test result: ok. 214 passed',
  '3 checks passed',
  'This Captain and its crew',
  'Everyone who can see Acme and its crew',
  'Keep PR #218 a draft while CI runs on the release branch?',
  'Keep Acme?',
  'Remove Acme?',
  'Remove 3?',
  'Waiting for Subagent 1',
  'Subagent 1',
  'Captain 2',
  '3 days',
  '3 threads',
  '3 failed',
  '3 left 10',
  '214 passed',
  'Model: Claude Sonnet 4.5',
  'Resets at Nov 11, 04:26 UTC',
  'Likely fix: Check the config.',
  'Disconnect Google Workspace?',
  'Switch to Acme mode',
  'New thread in Acme',
  'Details for Acme',
  'Open thread FRO-123',
  'Connect Acme to Capy',
  'Add Capy to Acme',
  'Share with Acme',
  'Continue on Acme',
  'Delete tag foo',
  'Invite 3 friends',
  '10 more to unlock',
  'Editor for threads on this PC, cloud machine files open in the pane',
  'Used for voice input on this device',
  'Turn on to ask for a passkey, an authenticator code or a recovery code after a password or email code',
  'Add a passkey to turn this on',
  'Sign in with Face ID, Touch ID, Windows Hello or a security key, and with two-step verification on, a passkey also works as the second step',
  'Capy\'s review checks the endpoints and services a pull request touches against live telemetry and notes whether production degrades when it merges.',
];

const html = '<!doctype html><html><head><title>Capy</title></head><body><div id="app">' +
  strings.map((s, i) => `<span id="s${i}">${s.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`).join('\n') +
  '</div></body></html>';

const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/' });
const { window } = dom;
const el = window.document.createElement('script');
el.textContent = fs.readFileSync('../l10n-zh.js', 'utf8');
window.document.body.appendChild(el);

setTimeout(() => {
  const d = window.document;
  strings.forEach((s, i) => {
    const out = d.getElementById('s' + i).textContent;
    const changed = out !== s;
    const hasZh = /[\u4e00-\u9fff]/.test(out);
    const tag = !changed ? '[SAME]' : hasZh ? '[ZH]  ' : '[??]  ';
    console.log(tag, JSON.stringify(s), '=>', JSON.stringify(out));
  });
  process.exit(0);
}, 600);
