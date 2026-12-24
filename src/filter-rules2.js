const fs = require('fs');
const lines = fs.readFileSync('dyn-rules.tsv', 'utf8').split('\n').filter(Boolean);

const WHITELIST = new Set([
  '${} days', '${} hours', '${} minutes', '${} ms', '${} px', '${} GB', '${} models', '${} files', '${} images',
  '${} actions', '${} threads', '${} selected', '${} failed', '${} passed', '${} removed', '${} added',
  '${} archived', '${} invited', '${} pending', '${} done', '${} left ${}', '${} of ${} GB', '${}% uploaded',
  'Show ${} more', 'Version ${}', 'Subagent ${}', 'Captain ${}', 'Project: ${}', 'file id: ${}', 'viewport: ${}',
  'Viewport: ${}', 'Model: ${}', 'Priority: ${}', 'Resets at ${}', 'Resets ${}', 'Machine size: ${}',
  'Open ${}#${}', 'Loading ${}#${}', 'Remove ${}?', 'Unlink ${}?', 'Keep ${}?', 'Switch to ${} mode',
  'Switch to ${} now?', 'Switch now to ${}', 'Open ${} in Linear', 'Open ${} on GitHub', 'Open Settings for ${}',
  'Open thread ${}', 'New thread in ${}', 'Connect ${} to Capy', 'Add Capy to ${}', 'Share with ${}',
  'Sent only to ${}', 'Hand over to ${}', 'Handed over to ${}', 'Search or add ${}', 'Continue on ${}',
  'Select ${} sessions', 'Could not install ${}', 'Save card and pay ${}', 'Reset ${} to automatic',
  'Ask ${} for a new goal', 'Finish setting up ${} first', 'Include ${} in the snapshot', 'Removes ${} from your themes',
  'Delete tag ${}', 'Edit comment ${}', 'Edit tags for ${}', 'Edit shortcut for ${}', 'Remove comment ${}',
  'Remove argument ${}', 'Remove people outside ${}', 'Remove ${} from ${}', 'Ask an owner of ${} to link it',
  'Try again to change or remove ${}', 'Remove ${} and set it up again first',
  'Save as your ${} default for threads you own', 'Unknown tag ${}, insert one from the tag list',
  'The key ${} is already taken here, so rename it', 'Add another way to sign in before you disconnect ${}',
  'Setup failed${}, run it again from the machine menu', 'Start a thread on this ${} and pick the project\'s folder',
  'The switch to ${} is removed and your plan renews as usual',
  'Round ${}: what landed, what is blocked, and what needs me?',
  'No bot with this login has authored on your pull requests${}',
  'Everyone with an address on this domain signs in through ${}',
  'Could not load plugin storage, retrying every 30 seconds: ${}',
  'The ring fix is green. Merge ${}? It\'s one line and I\'d take it.',
  'Sign in again with single sign-on so Capy can check that ${} works',
  'Seconds before resuming regardless, at most ${}. Not with wake_at.',
  'Agent hours by weekday and hour, ${}, arrow keys move between cells',
  'Read-only as @${} in channels, DMs, and group DMs, never posts as you',
  'Crew thread ${} is held on a credits question only a person can answer',
  'Idle workspace cleared after ${}, the next run starts fresh from Setup',
  'Paused because the single sign-on add-on ended, add it again to turn ${} back on',
  'Stopped: the plugin did not respond for ${} ms. Look for a loop that never ends.',
  'The tooltip fix is green and reviewed. Merge ${}? It only moves the tooltip and I\'d take it.',
  'The plugin did not render within ${} ms. Return <Loading /> first and load data with useQuery.',
  'People you add can message ${}, answer its asks, run its crew, merge through it and read its drive',
  'The browser did not start audio output within ${} s; check that an audio output device is available',
  'Longest time to wait, in milliseconds. Defaults to ${}. On timeout the current text is returned with timedOut set.',
  'The ring flicker was its transition restarting on every keystroke. The fix is up as ${} and its checks are running.',
  'capy.mcp.call takes the tool\'s arguments as one object. Example: ${}.',
]);

const kept = [];
const dropped = [];
for (const line of lines) {
  const tpl = line.slice(0, line.indexOf('\t'));
  const lit = tpl.replace(/\$\{\}/g, '').trim();
  if (WHITELIST.has(tpl) || lit.length >= 10) kept.push(line);
  else dropped.push(tpl);
}
console.log('kept', kept.length, 'dropped', dropped.length);
fs.writeFileSync('dyn-rules-safe.tsv', kept.join('\n') + '\n');
console.log('DROPPED:', dropped.join(' | '));
