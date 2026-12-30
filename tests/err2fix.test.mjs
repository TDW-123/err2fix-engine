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

test('recognizes Kubernetes container status reasons in logs and kubectl output', () => {
  const examples = [
    ['app-7cf8d8c8d4-lk2nn 0/1 CrashLoopBackOff 4 2m', 'k8s-crash-loop-back-off'],
    ['Waiting\n  Reason: ImagePullBackOff', 'k8s-image-pull-back-off'],
    ['Last State: Terminated\n  Reason: OOMKilled\n  Exit Code: 137', 'k8s-oom-killed'],
  ];
  for (const [input, id] of examples) {
    const [match] = matchError(input);
    assert.equal(match.id, id);
    assert.equal(match.tool, 'kubernetes');
    assert.ok(match.fix.some((step) => step.includes('kubectl describe pod')));
    assert.equal(require('../dist/index.cjs').matchError(input)[0].id, id);
  }
});

test('finds multiple Kubernetes reasons without matching longer identifiers or exit code alone', () => {
  assert.deepEqual(
    matchError('Reason: CrashLoopBackOff\nReason: OOMKilled').map((match) => match.id),
    ['k8s-crash-loop-back-off', 'k8s-oom-killed'],
  );
  assert.deepEqual(matchError('notCrashLoopBackOff ImagePullBackOffTotal OOMKilledCount Exit Code: 137'), []);
});
