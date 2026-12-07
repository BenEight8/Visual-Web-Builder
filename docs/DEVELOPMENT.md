# Development guide / Guide de développement

Initial import: 1.1.4-dev.27 (private development version). No dependency installation is needed for the Node build: Acorn is vendored with its license. Use Node.js 22, PHP 8+ on PATH for PHP tests, and VS Code 1.95+ for manual checks.

```sh
node tools/build.js
node --check dist/extension.bundle.js
node --test tests/*.test.js
```

The build checks `tools/parts.json` before assembling the 38 source fragments. After a deliberate source edit, calculate the concatenated SHA-256 and update only the hash after reviewing the diff:

```sh
node -e 'const fs=require("node:fs"),c=require("node:crypto"),m=require("./tools/parts.json"); console.log(c.createHash("sha256").update(m.parts.map(p=>fs.readFileSync(p,"utf8")).join("")).digest("hex"))'
```

Use the output as `baselineSha256`, rebuild, review and test. LF line endings are required; `.gitattributes` enforces them. The generated `dist/extension.bundle.js` is checked in so the extension can load directly and CI can verify reproducibility.

## Browser smoke tests

The Python browser tests were built for Linux with `/usr/bin/chromium`. On a compatible Linux test system, install Chromium and Python Playwright in an isolated environment, then generate the current browser runtime:

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install playwright
node tools/generate-stable-test-runtime.js
python tests/session-persistence-browser-smoke.py
```

Some scripts take `html` or `php` arguments (inspect the script before invoking). The old `dev6`/`dev7` generated runtimes and CSS are retained historical fixtures: the corresponding historical generators currently fail against the newer shared helper layout. They are not the current runtime. Other historical smoke tests may assert obsolete behavior; do not claim the entire browser suite passes. Native VS Code, multi-window restoration, cross-screen focus and PHP/Docker configurations require manual validation.

## History and packaging

See [CHANGELOG](../CHANGELOG.md), [HISTORY-DEV](../HISTORY-DEV.md) and [release notes](release-notes/) for the archived development record. `.vscodeignore` describes the runtime-only package layout; no VSIX is stored in this repository. Publishing or packaging a public release requires separate maintainer approval. This import does not configure automatic publication.
