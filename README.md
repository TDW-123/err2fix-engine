# err2fix-engine

[![CI](https://github.com/TDW-123/err2fix-engine/actions/workflows/ci.yml/badge.svg)](https://github.com/TDW-123/err2fix-engine/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](package.json)

**Local zero-dependency CLI & engine mapping cryptic TypeScript, Node.js, Docker, Git, npm, and Postgres errors to root causes and exact fix commands.**

## Why This Exists

Stop pasting internal stack traces into web searches. Pipe any failing command into `err2fix` and get instant offline diagnosis powered by modular community knowledge packs in `src/knowledge/`.

## Benchmark

Measured on Node.js (`npm run bench`):

| Rules | Workload | Total Time | Throughput |
| ---: | --- | ---: | --- |
| 24 | 20,000 log scans | 57.25 ms | **349,360 scans/sec** |

## Quick Start

```bash
npm run build 2>&1 | npx err2fix
npx err2fix build.log --json
npx err2fix --list
```

Use `--rules ./my-rules.json` with stdin, an input file, or `--list` to add local rules to the built-in rules. Matches are ordered by descending confidence. The JSON file is an array of objects with nonempty string fields `id`, `tool`, `title`, `pattern`, and `cause`; `pattern` is a JavaScript regular expression source string (no flags). `fix` is an array of strings, and `confidence` is a number from 0 to 1.

When `--rules` is supplied with `--json`, every match's `matchedText` is `[redacted]` to avoid copying input text into the output. Without `--rules`, JSON output retains its existing `matchedText` behavior.

For example:

```json
[{"id":"widget-unavailable","tool":"widget","title":"Widget unavailable","pattern":"WIDGET_UNAVAILABLE","cause":"A setting is missing","fix":["Check the setting"],"confidence":0.9}]
```

## Contributing

Add a fix rule in 2 minutes — see [CONTRIBUTING.md](CONTRIBUTING.md).

## 15 Good First Issues

1. Add `kubernetes` knowledge pack (`CrashLoopBackOff`, `ImagePullBackOff`, `OOMKilled`)
2. Add `python` knowledge pack (`ModuleNotFoundError`, `IndentationError`, pip conflicts)
3. Add `rust` knowledge pack (`E0382` borrow checker, linker errors)
4. Add `go` knowledge pack (`nil pointer`, `go.mod` mismatch)
5. Add `prisma` knowledge pack (`P1001`, `P2002`, `P2025`)
6. Add `vite` knowledge pack (ESM/CJS pre-bundling errors)
7. Add `eslint` knowledge pack (flat config migration errors)
8. Add `redis` knowledge pack (`NOAUTH`, `OOM`, `ECONNREFUSED`)
9. Add `terraform` knowledge pack (state lock errors)
10. Add `playwright` knowledge pack (browser binary missing)
11. Add custom `--rules ./my-rules.json` loader flag
12. Add ANSI colored output formatting
13. Add `--explain <rule-id>` subcommand
14. Add GitHub Actions failure log piping recipe
15. Add fuzzy matching fallback for slightly altered error wording

## License

[MIT](LICENSE) © TDW-123
