import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { createDefaultRules, matchError } from '../dist/index.mjs';

const require = createRequire(import.meta.url);

test('ships 24+ rules covering TS, Node, Docker, Git, npm, and Postgres', () => {
  assert.ok(createDefaultRules().length >= 24);
  assert.equal(matchError('error TS2379: exactOptionalPropertyTypes')[0].id, 'ts-2379-exact-optional');
  assert.equal(matchError('Error: listen EADDRINUSE: address already in use :::3000')[0].id, 'node-eaddrinuse');
  assert.equal(matchError('Cannot connect to the Docker daemon')[0].id, 'docker-daemon-unreachable');
  assert.equal(matchError('error: [rejected] main -> main (non-fast-forward)')[0].id, 'git-non-fast-forward');
  assert.equal(matchError('npm error ERESOLVE unable to resolve dependency tree')[0].id, 'npm-eresolve');
  const cjs = require('../dist/index.cjs');
  assert.equal(cjs.matchError('relation "users" does not exist')[0].id, 'pg-relation-missing');
});
