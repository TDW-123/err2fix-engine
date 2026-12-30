import { dockerRules } from './docker.js';
import { gitRules } from './git.js';
import { kubernetesRules } from './kubernetes.js';
import { nodejsRules } from './nodejs.js';
import { npmRules } from './npm.js';
import { postgresRules } from './postgres.js';
import type { ErrorRule } from './types.js';
import { typescriptRules } from './typescript.js';

export function createDefaultRules(): ErrorRule[] {
  return [...typescriptRules, ...nodejsRules, ...dockerRules, ...gitRules, ...npmRules, ...postgresRules, ...kubernetesRules];
}

export { dockerRules, gitRules, kubernetesRules, nodejsRules, npmRules, postgresRules, typescriptRules };
export type { ErrorMatch, ErrorRule } from './types.js';
