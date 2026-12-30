import { createDefaultRules } from './knowledge/registry.js';
import type { ErrorMatch, ErrorRule } from './knowledge/types.js';

export function matchError(input: string, rules: readonly ErrorRule[] = createDefaultRules()): ErrorMatch[] {
  const matches: ErrorMatch[] = [];
  for (const rule of rules) {
    const m = rule.pattern.exec(input);
    if (!m) continue;
    matches.push({
      id: rule.id,
      tool: rule.tool,
      title: rule.title,
      cause: rule.cause,
      fix: rule.fix,
      confidence: rule.confidence,
      matchedText: m[0],
    });
  }
  return matches.sort((a, b) => b.confidence - a.confidence);
}

export { createDefaultRules, dockerRules, gitRules, kubernetesRules, nodejsRules, npmRules, postgresRules, typescriptRules } from './knowledge/registry.js';
export type { ErrorMatch, ErrorRule } from './knowledge/types.js';
