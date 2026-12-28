import { readFileSync } from 'node:fs';
import { createDefaultRules, matchError } from './index.js';
import type { ErrorRule } from './index.js';

function loadRules(path: string): ErrorRule[] {
  let raw: string;
  try { raw = readFileSync(path, 'utf8'); } catch { throw new Error('Cannot read rules file.'); }
  let data: unknown;
  try { data = JSON.parse(raw) as unknown; } catch { throw new Error('Invalid rules JSON.'); }
  if (!Array.isArray(data)) throw new Error('Rules must be a JSON array.');
  return data.map((item: unknown, index: number): ErrorRule => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) throw new Error(`Invalid rule at index ${index}.`);
    const rule = item as Record<string, unknown>;
    if (typeof rule.id !== 'string' || !rule.id || typeof rule.tool !== 'string' || !rule.tool ||
        typeof rule.title !== 'string' || !rule.title || typeof rule.pattern !== 'string' || !rule.pattern ||
        typeof rule.cause !== 'string' || !rule.cause || !Array.isArray(rule.fix) ||
        !rule.fix.every((step: unknown) => typeof step === 'string') ||
        typeof rule.confidence !== 'number' || !Number.isFinite(rule.confidence) || rule.confidence < 0 || rule.confidence > 1) {
      throw new Error(`Invalid fields in rule at index ${index}.`);
    }
    let pattern: RegExp;
    try { pattern = new RegExp(rule.pattern); } catch { throw new Error(`Invalid regex in rule at index ${index}.`); }
    return { id: rule.id, tool: rule.tool, title: rule.title, pattern, cause: rule.cause, fix: rule.fix as string[], confidence: rule.confidence };
  });
}

const argv = process.argv.slice(2);
if (argv.includes('--help') || argv.includes('-h')) {
  console.log('err2fix v1.0.0\nUsage:\n  command 2>&1 | err2fix [--rules <file>]\n  err2fix <error.log> [--json] [--rules <file>]\n  err2fix --list [--rules <file>]');
  process.exit(0);
}
if (argv.includes('--version') || argv.includes('-v')) { console.log('1.0.0'); process.exit(0); }
const rulesIndex = argv.indexOf('--rules');
let rules = createDefaultRules();
if (rulesIndex !== -1) {
  const path = argv[rulesIndex + 1];
  if (!path || path.startsWith('--') || argv.lastIndexOf('--rules') !== rulesIndex) {
    console.error('Rules configuration error: --rules requires one file.');
    process.exit(1);
  }
  try { rules = [...rules, ...loadRules(path)]; } catch (error) {
    console.error(`Rules configuration error: ${error instanceof Error ? error.message : 'Invalid rules file.'}`);
    process.exit(1);
  }
}
if (argv.includes('--list')) {
  console.log(rules.map((r) => `${r.id.padEnd(28)} [${r.tool}] ${r.title}`).join('\n'));
  process.exit(0);
}
const file = argv.find((a, index) => (rulesIndex === -1 || index !== rulesIndex + 1) && !a.startsWith('--'));
const text = file ? readFileSync(file, 'utf8') : readFileSync(0, 'utf8');
const matches = matchError(text, rules);
if (argv.includes('--json')) {
  console.log(JSON.stringify(rulesIndex === -1 ? matches : matches.map((match) => ({ ...match, matchedText: '[redacted]' })), null, 2));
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
