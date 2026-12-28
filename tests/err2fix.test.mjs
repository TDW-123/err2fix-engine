import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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

test('CLI loads local JSON rules and retains built-in matching without the option', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'err2fix-rules-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const rules = join(dir, 'rules.json');
  const bad = join(dir, 'bad.json');
  const input = join(dir, 'input.log');
  writeFileSync(rules, JSON.stringify([{
    id: 'synthetic-widget', tool: 'widget', title: 'Widget unavailable',
    pattern: 'WIDGET_UNAVAILABLE [A-Z]+', cause: 'Synthetic cause', fix: ['Check the synthetic setting'], confidence: 0.9,
  }]));
  writeFileSync(bad, '{ invalid JSON');
  writeFileSync(input, 'WIDGET_UNAVAILABLE SYNTHETICMARKER');
  const run = (args, stdin = '') => spawnSync(process.execPath, ['dist/cli.mjs', ...args], { input: stdin, encoding: 'utf8' });

  await t.test('matches the custom rule from stdin, not the rules filename', () => {
    const result = run(['--rules', rules, '--json'], 'WIDGET_UNAVAILABLE SYNTHETICMARKER');
    assert.equal(result.status, 0, result.stderr);
    const matches = JSON.parse(result.stdout);
    assert.equal(matches[0].id, 'synthetic-widget');
    assert.equal(matches[0].matchedText, '[redacted]');
    assert.doesNotMatch(result.stdout, /SYNTHETICMARKER/);
  });
  await t.test('matches the custom rule from an explicit input file', () => {
    const result = run(['--rules', rules, input, '--json']);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(result.stdout)[0].id, 'synthetic-widget');
  });
  await t.test('malformed rules produce an actionable error', () => {
    const result = run(['--rules', bad, '--json'], 'WIDGET_UNAVAILABLE');
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /rules/i);
    assert.match(result.stderr, /json|parse|invalid/i);
  });
  await t.test('invalid fields and regex are rejected without exposing contents', () => {
    for (const [pattern, confidence, expected] of [['[', 0.9, /regex/i], ['WIDGET', 'high', /fields/i]]) {
      writeFileSync(bad, JSON.stringify([{ id: 'synthetic', tool: 'widget', title: 'title', pattern, cause: 'private synthetic content', fix: ['check'], confidence }]));
      const result = run(['--rules', bad, '--json'], 'WIDGET');
      assert.notEqual(result.status, 0);
      assert.match(result.stderr, expected);
      assert.doesNotMatch(result.stderr, /private synthetic content/);
    }
  });
  await t.test('without rules the built-in registry still matches', () => {
    const result = run(['--json'], 'error TS2379: exactOptionalPropertyTypes');
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(result.stdout)[0].id, 'ts-2379-exact-optional');
    assert.equal(JSON.parse(result.stdout)[0].matchedText, 'TS2379');
  });
  await t.test('list includes custom and built-in rules', () => {
    const result = run(['--rules', rules, '--list']);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /synthetic-widget/);
    assert.match(result.stdout, /ts-2379-exact-optional/);
  });
});
