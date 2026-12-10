# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-10

First stable release, prepared for [skills.sh](https://skills.sh).

### Added
- `license`, `compatibility` and `metadata` (author, version) in the `SKILL.md` frontmatter.
- `package-lock.json` for reproducible installs with `npm ci`.
- `scripts/scaffold.py` (checks Node, copies the template, installs from the lockfile) and `scripts/smoke-test.py` (browser test on desktop, phone and reduced motion), plus `scripts/requirements.txt`.
- Skip-to-content link and a `main` landmark on every page.
- Tests: `tests/validate_skill.py` (spec, references, scripts, secrets). GitHub Actions CI on Ubuntu (Node 22 and 24), macOS and Windows, with the skills CLI telemetry disabled.
- README with install commands, prompts, platform evidence and screenshots; SECURITY and CONTRIBUTING documents.

### Changed
- `engines.node` corrected to `>=22.23.4`, which is what Astro 7 requires (it was `>=22.12.0`).
- With `prefers-reduced-motion`, entrance animations, count-up numbers, the winner flip and the confetti are skipped; scroll-driven effects that follow the user's own scrolling remain.
- `capture-covers.py` falls back from Edge to Chrome to Playwright's Chromium, accepts only `http(s)` URLs, validates project ids used as file names and refuses private-network addresses unless `--allow-private` is given.
- `prepare-media.py` refuses to write over its input and creates output folders only where requested.
- Commands in the instructions are shell-neutral (no PowerShell-only syntax).

### Known issues
- `npm audit` reports 4 moderate findings in Astro's SVG tooling (`svgo`, `css-select`, `css-what`); build-time only, no non-breaking fix available.

[1.0.0]: https://github.com/JorgeAntonio/event-site-skill/releases/tag/v1.0.0
