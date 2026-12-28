import { readFileSync } from 'node:fs';
import { createDefaultRules, matchError } from './index.js';

const argv = process.argv.slice(2);
if (argv.includes('--help') || argv.includes('-h')) {
  console.log('err2fix v1.0.0\nUsage:\n  command 2>&1 | err2fix\n  err2fix <error.log> [--json]\n  err2fix --list');
  process.exit(0);
}
if (argv.includes('--version') || argv.includes('-v')) { console.log('1.0.0'); process.exit(0); }
if (argv.includes('--list')) {
  console.log(createDefaultRules().map((r) => `${r.id.padEnd(28)} [${r.tool}] ${r.title}`).join('\n'));
  process.exit(0);
}
const file = argv.find((a) => !a.startsWith('--'));
const text = file ? readFileSync(file, 'utf8') : readFileSync(0, 'utf8');
const matches = matchError(text);
if (argv.includes('--json')) {
  console.log(JSON.stringify(matches, null, 2));
} else if (matches.length === 0) {
  console.log('No known error pattern matched. Consider contributing a rule in src/knowledge/!');
  process.exit(1);
} else {
  for (const m of matches) {
    console.log(`\n[${m.tool}] ${m.title} (confidence ${Math.round(m.confidence * 100)}%)`);
    console.log(`  Cause: ${m.cause}`);
    for (const step of m.fix) console.log(`  Fix:   ${step}`);
  }
}
