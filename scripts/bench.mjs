import { performance } from 'node:perf_hooks';
import { createDefaultRules, matchError } from '../dist/index.mjs';
const log = 'Error: listen EADDRINUSE: address already in use :::3000\nTS2307: Cannot find module "./foo"\nfatal: detected dubious ownership in repository';
const iterations = 20_000;
const start = performance.now();
for (let i = 0; i < iterations; i += 1) matchError(log);
const elapsedMs = performance.now() - start;
console.log(JSON.stringify({ rules: createDefaultRules().length, workload: '20,000 log scans x 24 rules', elapsedMs: Number(elapsedMs.toFixed(2)), scansPerSec: Math.round((iterations / elapsedMs) * 1000) }, null, 2));
