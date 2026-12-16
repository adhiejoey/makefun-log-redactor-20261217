import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';

// Mask in the specified order, three native passes: keys, emails, then cards. Sequential passes match the reference semantics on
// overlaps and beat a combined alternation with callbacks on a 5 MB log.
// latin1 round-trips every non-ASCII byte unchanged.
const KEY = /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARD = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

function redact(text) {
  // Order matters on overlaps (a key inside an email local part).
  return text
    .replace(KEY, '[KEY]')
    .replace(EMAIL, '[EMAIL]')
    .replace(CARD, '[CARD]');
}

let inputs = [];
if (existsSync('/input')) {
  try {
    inputs = readdirSync('/input').filter((name) => name.endsWith('.in'));
  } catch {
    inputs = [];
  }
}

if (inputs.length > 0) {
  mkdirSync('/output', { recursive: true });
  for (const name of inputs) {
    const cleaned = redact(readFileSync('/input/' + name, 'latin1'));
    writeFileSync('/output/' + name.slice(0, -3) + '.out', cleaned, 'latin1');
  }
} else {
  // No /input here: read stdin, write stdout.
  process.stdout.write(redact(readFileSync(0, 'latin1')), 'latin1');
}
