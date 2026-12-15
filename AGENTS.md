# VWB — development instructions

## Scope and ownership
- Ben’ is the maintainer. Work on a dedicated feature or release branch; do not merge, publish a release, change visibility, or change the extension identifier/license without explicit approval.
- Stable release: `1.1.6`, based on maintainer-approved `1.1.6-dev.13` with disclosed regression failures. Keep development builds separate from the stable channel. Never treat a successful build as approval to release.
- The user prefers targeted changes, preservation of existing behavior, and concrete tests. Report failures, skipped checks and native VS Code limitations honestly.

## AI contribution attribution
- Keep the actual commit author and the maintainer's approval process unchanged. For substantive changes made with ChatGPT through the GitHub connector, credit the AI assistance in the commit message, after a blank line, with the following trailer:
  `Co-authored-by: chatgpt-codex-connector[bot] <199175422+chatgpt-codex-connector[bot]@users.noreply.github.com>`
- Use this attribution only for real AI-assisted contributions, not unrelated human-only changes, empty commits, or retrospective history rewrites. Other tools should be credited accurately with their own applicable identities. This attribution does not imply official OpenAI endorsement or project ownership.

## Architecture
- `extension.js` loads `dist/extension.bundle.js`. Edit the ordered fragments in `src/`, never the generated bundle directly.
- `src/extension/`: VS Code integration, session lifecycle, settings and DM controller; `src/server/`: local HTTP/PHP, source mapping, mutations/history; `src/client/runtime/`: a single ordered browser closure; `src/client/overlay.css`: shared UI; `src/client/version-easter-egg.js`: title animations.
- `tools/parts.json` is the authoritative fragment order and SHA-256 integrity baseline. After intentional source changes, review the diff, compute the SHA-256 over concatenated UTF-8 fragments in the listed order, update `baselineSha256`, run the build and tests. Do not remove the integrity check.
- Keep runtime assets, vendored Acorn and its license; preserve package identity `local-ben.visual-web-builder-dev` and existing command IDs unless explicitly requested.

## Behavioral invariants
- Classic and DM V3 share the UI engine. DM controls one preview at a time; the preview owns DOM and source writes. Preserve the legacy DM V2 fallback.
- Closing an explicit preview must not close unrelated DM windows; a DM without a target shows Fichiers web only, including an empty list. Do not force reopen deliberately closed previews. Restore preferences per project/file, global favorites/category order, fresh server credentials, not ephemeral selection or stale undo history.
- Keep Edit OFF non-mutating; explorer hover is temporary, no click/Enter selection. HTML static source writes require source validation; PHP rendered HTML stays read-only and CSS writes retain all checks.
- Keep workspace trust, path containment, source fingerprints, origin/host checks, session tokens, external navigation safeguards, and confirmation for destructive operations. Do not use real private project data in tests.
- Preserve responsive family row, adaptive menus, dock animation/geometry, permitted slots, red only for intentional invalid target, blue guide until a valid drop. Respect reduced motion.

## Validation
1. `node tools/build.js`
2. `node --check dist/extension.bundle.js`
3. `node --test tests/*.test.js` (Node 22 and PHP 8+ recommended)
4. For browser tests, `node tools/generate-stable-test-runtime.js`, then select the relevant `tests/*-smoke.py` cases with Python Playwright and Chromium. See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).
5. Update CHANGELOG and relevant docs. Commit the regenerated bundle with the source changes. Distinguish Node/Chromium/API stubs from native VS Code checks; test Windows/macOS manually before release.

Never include access tokens, personal paths, real customer projects, private archives, VSIX releases or generated local screenshots in Git. Do not publish, push, or install dependencies requiring secrets without the maintainer's consent.
