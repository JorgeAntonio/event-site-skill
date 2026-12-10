# event-site-astro

[![CI](https://github.com/JorgeAntonio/event-site-skill/actions/workflows/ci.yml/badge.svg)](https://github.com/JorgeAntonio/event-site-skill/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/github/license/JorgeAntonio/event-site-skill)](LICENSE)
[![skills.sh](https://skills.sh/b/jorgeantonio/event-site-skill)](https://skills.sh/jorgeantonio/event-site-skill)

An [agent skill](https://agentskills.io) that builds an animated, scroll-driven website for an event, hackathon, demo day or showcase of projects, from a tested [Astro](https://astro.build) + [GSAP](https://gsap.com) template (lockfile included).

<p align="center"><img src="docs/img/hero.jpg" alt="Hero of the demo site: headline and project cards in a 3D carousel" width="760"></p>

In scroll order: a pinned hero where project cards spin as a 3D carousel and unroll along an S-shaped route into a full-screen project stage; a project index with a floating preview; an event "bento" with count-up numbers and tappable judging criteria; a winner reveal with confetti; a pinned horizontal photo gallery (plus a gallery page with a lightbox); a participants wall with filter and search; SEO, sitemap, mobile menu, a video player and a skip link. It honors `prefers-reduced-motion`.

| Project stage | Winner reveal | On a phone |
|---|---|---|
| <img src="docs/img/stage.jpg" alt="Stage showing one project at a time" width="360"> | <img src="docs/img/winner.jpg" alt="Winner card with confetti" width="360"> | <img src="docs/img/mobile-stage.jpg" alt="Project stage on a phone" width="160"> |

The screenshots come from the template with its fictional sample data (`Demo Day 2026`, `Sample One`…).

## Install

```bash
npx skills add JorgeAntonio/event-site-skill
```

Other forms (see the [CLI reference](https://github.com/vercel-labs/skills/blob/main/docs/commands.md)):

```bash
# only this skill, for one agent, without prompts
npx skills add JorgeAntonio/event-site-skill --skill event-site-astro -a claude-code -y

# for every project of your user instead of the current one
npx skills add JorgeAntonio/event-site-skill --skill event-site-astro -a codex -g

# pin a release
npx skills add JorgeAntonio/event-site-skill@v1.0.0 --skill event-site-astro
```

By hand: copy `skills/event-site-astro` into your agent's skills folder (for Claude Code: `~/.claude/skills/` or `<project>/.claude/skills/`).

The CLI collects anonymous install telemetry; set `DISABLE_TELEMETRY=1` to turn it off. This skill is independent: it does not need its companion [video-showcase-skill](https://github.com/JorgeAntonio/video-showcase-skill), which makes showcase videos of the projects (handy for the stage and gallery videos).

## Use

Ask your agent, for example:

> Build an event site like a hackathon showcase for "Demo Day 2026". Here are the 12 projects, the winner and the photos.

> I need a website for our bootcamp demo day: projects with their videos, the judges' criteria, the winners and a participants wall. Use our colors (#0A5CFF and #FFB400).

The agent copies the template, fills the data files, prepares covers, videos and photos, adapts the palette, builds and tests the site in a browser, and reports what it verified and what is still placeholder.

## What's inside

| Path | Contents |
|---|---|
| `skills/event-site-astro/SKILL.md` | Workflow, what to ask for, what to deliver |
| `assets/template/` | The Astro project: home, `/winner` and `/gallery` pages, GSAP animations, sample data, `package-lock.json` |
| `scripts/scaffold.py` | Checks Node and creates a new site from the template (`npm ci`) |
| `scripts/smoke-test.py` | Drives the built site in a real browser: desktop, phone and reduced motion |
| `scripts/capture-covers.py` | Screenshots of each project's site to use as covers (Playwright) |
| `scripts/prepare-media.py` | Compress videos, extract posters, clean and resize photos (removes metadata) |
| `references/` | How the template is wired, motion recipes, content and media, quality and privacy checklist |
| `tests/` | Validation of the skill (spec, references, scripts, secrets) |

## Requirements

- Node.js **22.23.4 or newer** (an Astro 7 requirement) and npm
- For the helper scripts: Python 3.9+, `pip install -r skills/event-site-astro/scripts/requirements.txt`, and Edge, Chrome or Playwright's Chromium (`python -m playwright install chromium`)

## Platform support

| Platform | Evidence |
|---|---|
| Windows 11 | Verified by hand: scaffold, `astro check`, build and the full browser test (desktop, phone, reduced motion) |
| Ubuntu (GitHub Actions, Node 22 and 24) | Verified in [CI](https://github.com/JorgeAntonio/event-site-skill/actions/workflows/ci.yml): scaffold, check, build and browser test |
| macOS (GitHub Actions) | Verified in CI: same steps |
| Windows (GitHub Actions) | Verified in CI: same steps |
| Arch Linux and other distributions | Not tested |

The browser test runs on Chromium (and Edge on the author's machine). Firefox and Safari are not tested.

## What was and was not verified about the site itself

Verified automatically: no console errors, no horizontal scroll, the hero stage and its next button, criteria, participants filter and search, winner reveal, `/winner`, `/gallery`, `robots.txt` and `sitemap.xml`, on a 1440x900 desktop, a 390x844 phone and with reduced motion.

Not covered by tests: the lightbox and the photo gallery with real photos (checked once by hand with temporary images), video playback, keyboard-only navigation and screen readers, performance budgets, and visual design. The skill tells the agent to check those by eye.

## Privacy and safety

- The helper scripts write only to the folders you pass and never delete files. `capture-covers.py` accepts `http(s)` URLs only and refuses private-network addresses unless `--allow-private` is given.
- The skill itself has no telemetry and sends nothing anywhere. Installing dependencies downloads packages from npm and PyPI; the site loads Google Fonts at runtime (self-host them to avoid third-party requests).
- Photos may show minors: the skill reminds the agent to confirm permission and to keep personal data out of photos and names, and `prepare-media.py photos` re-encodes images without metadata (EXIF, including GPS).
- Known advisory: `npm audit` reports 4 moderate findings in Astro's SVG tooling (`svgo` → `css-select` → `css-what`), build-time only and with no non-breaking fix available; CI fails only on high or critical.

## Licenses

This skill is [MIT](LICENSE). GSAP is used under its free [standard "no charge" license](https://gsap.com/standard-license); check it for your use. Astro is MIT. Fonts (Inter Tight, JetBrains Mono) come from Google Fonts under the SIL Open Font License.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). To report a security problem, see [SECURITY.md](SECURITY.md).
