# Visual Web Builder

Visual HTML/CSS inspector and editor for Visual Studio Code, with local live previews, experimental PHP support and Detached Mode V3. Current stable release: **1.1.5**. Install the stable VSIX from GitHub Releases. Update Center offers Public and DEV channels, with explicit confirmation before switching to DEV and forward-only upgrades. Existing 1.1.4 Public and 1.1.5 DEV installations can upgrade to 1.1.5 Public from Update Center.

- Inspect, select, move and resize elements; edit CSS and supported static HTML source.
- Browse the DOM, family path, CSS categories and favorites; undo/redo within the live session.
- Customize panel dimensions, opacity and URL/zoom docks; detach the UI into a separate VS Code window and switch between local previews.
- Restore authorized UI preferences per project and preview after VS Code restores its tabs. Explicitly closed previews are not reopened automatically.
- PHP preview is beta; CSS edits require validated local source mapping and generated HTML is read-only.

Use only trusted local workspaces. PHP executes project code, and the injected runtime shares the page context. Read [security and limitations](SECURITE-ET-LIMITES.md).

Build and test: [development guide](docs/DEVELOPMENT.md). Full French documentation: [README.md](README.md). History: [CHANGELOG.md](CHANGELOG.md). Contributions: [CONTRIBUTING.md](CONTRIBUTING.md).

**Credits:** Ben’ — founder and maintainer; ChatGPT (OpenAI) — AI-assisted development, architecture, debugging and testing. See [CONTRIBUTORS.md](CONTRIBUTORS.md).

**License:** no general open-source license has been selected yet. Public visibility or access does not grant redistribution rights. Vendored third-party code retains its own license; see [Acorn license](vendor/ACORN-LICENSE.txt).
