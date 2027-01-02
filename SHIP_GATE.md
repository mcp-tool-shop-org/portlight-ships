# Ship Gate

> No repo is "done" until every applicable line is checked.
> Copy this into your repo root. Check items off per-release.

**Tags:** `[all]` `[pypi]` `[cli]` — Python `>=3.11` 3D-turntable-to-LoRA naval sprite pipeline (`v0.1.0`).

---

## A. Security Baseline

- [x] `[all]` SECURITY.md exists (report email, supported versions, response timeline) (2027-01-02)
- [x] `[all]` README includes threat model paragraph (`Security & Data Scope`: explicit local `--src`/`--out` directories, zero telemetry) (2027-01-02)
- [x] `[all]` No secrets, tokens, or credentials in source or diagnostics output (`identity-scan.py` RESULT CLEAN) (2027-01-02)
- [x] `[all]` No telemetry by default — explicitly stated in README (2027-01-02)

### Default safety posture

- [x] `[cli|mcp|desktop]` Dangerous actions require explicit flags (`--force` on `build_pack.py`; `--from-plate` vs `--plate-only` explicit workflow generation; `--dry-run` on `build_training_set.py`) (2027-01-02)
- [x] `[cli|mcp|desktop]` File operations constrained to caller-supplied `--src`, `--out`, and `--assets` directories (2027-01-02)
- [ ] `[mcp]` SKIP: offline Python pipeline & Blender turntable scripts, not an MCP server
- [ ] `[mcp]` SKIP: not an MCP server

## B. Error Handling

- [x] `[all]` Errors surface actionable geometric and contract diagnostics (`check_no_clipping()` prints exact required `--frame` value; `validate_graph.py` and `verify_pack.py` report exact failing node/hull) (2027-01-02)
- [x] `[cli]` Exit codes: 0 ok · non-zero on clipping, missing hull spec, or pack verification failure (2027-01-02)
- [x] `[cli]` Validation guards fail cleanly with diagnostic reports (2027-01-02)
- [ ] `[mcp]` SKIP: not an MCP server
- [ ] `[mcp]` SKIP: not an MCP server
- [ ] `[desktop]` SKIP: not a desktop GUI application
- [ ] `[vscode]` SKIP: not a VS Code extension

## C. Operator Docs

- [x] `[all]` README is current: 14 hulls across 5 traditions, 4-stage pipeline, naming contract, hard-won framing/cutout settings, HF model/dataset links, and honest known limitations (2027-01-02)
- [x] `[all]` CHANGELOG.md (Keep a Changelog format) (2027-01-02)
- [x] `[all]` LICENSE file present (MIT) and repo states support status (2027-01-02)
- [x] `[cli]` `--help` accurate across all `pipeline/*.py` scripts (2027-01-02)
- [x] `[cli|mcp|desktop]` Deterministic console output with zero secret exposure (2027-01-02)
- [ ] `[mcp]` SKIP: not an MCP server
- [x] `[complex]` Starlight 4-page handbook (`index`, `getting-started`, `pipeline-and-canon`, `reference`) + `docs/adding-a-hull.md` (2027-01-02)

## D. Shipping Hygiene

- [x] `[all]` `verify` checks run in CI (`ruff check pipeline/ hulls/ tools/`, `python -m unittest discover -s pipeline/tests -v`, `node --test tools/spin-viewer.test.mjs`, and `atlas check`) (2027-01-02)
- [ ] `[all]` SKIP: pre-release `v0.1.0` not yet tagged (`2026-09-09` version rule keeps `0.1.0` until first tag)
- [x] `[all]` Dependency scanning runs in CI (OpenSSF Scorecard + Dependabot security alerts) (2027-01-02)
- [x] `[all]` No known high/critical vulnerabilities in dependency tree, and Dependabot alerts are enabled (2027-01-02)
- [x] `[all]` Automated dependency **update** mechanism exists (Dependabot alerts enabled) (2027-01-02)
- [ ] `[npm]` SKIP: Python pipeline + HF dataset/LoRA repo, not published to npm
- [ ] `[npm]` SKIP: not an npm package
- [x] `[npm]` `engines.node` set · `[pypi]` `python_requires` set (`requires-python = ">=3.11"` in `pyproject.toml`) (2027-01-02)
- [ ] `[npm]` SKIP: internal Python pipeline (`pyproject.toml` without lockfile or PyPI wheel release yet)
- [ ] `[vsix]` SKIP: not a VS Code extension
- [ ] `[desktop]` SKIP: not a desktop installer

## E. Identity (soft gate — does not block ship)

- [x] `[all]` Logo in README header (`brand/main/logos/portlight-ships/readme.png`) (2027-01-02)
- [ ] `[all]` Translations (polyglot-mcp, 8 languages — queued for Wave 2 Colab fleet batch)
- [x] `[org]` Landing page (@mcptoolshop/site-theme + 4-page Starlight handbook) (2027-01-02)
- [x] `[all]` GitHub repo metadata: description, homepage, topics (2027-01-02)
