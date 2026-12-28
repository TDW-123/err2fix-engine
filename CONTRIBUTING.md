# Contributing to err2fix-engine

## First PR in 2 Minutes
1. Add a rule object inside `src/knowledge/<tool>.ts` (or create a new knowledge pack file).
2. Register new packs in `src/knowledge/registry.ts`.
3. Add a test case in `tests/err2fix.test.mjs`.
4. Run `npm run typecheck && npm run build && npm test`.
5. Open a PR.
