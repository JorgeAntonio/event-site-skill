# Contributing

Thanks for helping. This repository is a single [agent skill](https://agentskills.io/specification); keep changes small and focused.

## Setup

```bash
pip install -r skills/event-site-astro/scripts/requirements.txt pyyaml skills-ref
python -m playwright install chromium
```

Node.js 22.23.4 or newer is required.

## Before opening a pull request

```bash
python tests/validate_skill.py                    # frontmatter, references, scripts, secrets
agentskills validate skills/event-site-astro      # reference validator of the Agent Skills spec

python skills/event-site-astro/scripts/scaffold.py /tmp/site    # creates a site with npm ci
cd /tmp/site && npx astro check && npm run build
python <repo>/skills/event-site-astro/scripts/smoke-test.py /tmp/site --shots /tmp/shots
```

Set `DISABLE_TELEMETRY=1` when you run the skills CLI so tests do not count as installs. Look at the screenshots: the smoke test does not judge visual design.

## Guidelines

- Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `chore:`).
- Keep `SKILL.md` short (under 500 lines) and move detail to `references/`.
- Keep the visual identity of the template: pinned scroll-driven hero, 3D carousel, bento, reveal and gallery. Do not turn it into a generic landing page.
- Do not claim a platform is supported without evidence (a CI run or a recorded manual test).
- Never add secrets, personal data, real photos of people or large media files. Sample content must be fictional.
- If you change `package.json`, regenerate `package-lock.json` and run `npm audit`.
- Update `CHANGELOG.md` for user-visible changes.
