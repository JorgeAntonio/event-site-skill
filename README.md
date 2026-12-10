# event-site-astro

An agent skill that builds an animated, scroll-driven website for an event, hackathon, demo day or showcase of projects, from a tested [Astro](https://astro.build) + [GSAP](https://gsap.com) template.

What the site does, in scroll order: a pinned hero where project cards spin as a 3D carousel and unroll along an S-shaped route into a full-screen project stage; a project index with a floating preview; an event "bento" with count-up numbers and tappable judging criteria; a winner reveal with confetti; a pinned horizontal photo gallery (plus a gallery page with a lightbox); a participants wall with filter and search; SEO, sitemap, mobile menu and a video player.

## Install

```bash
npx skills add JorgeAntonio/event-site-skill
```

You can also copy `skills/event-site-astro` into `~/.claude/skills/` (Claude Code) or your agent's skills folder.

## Use

Ask your agent, for example:

> Build an event site like a hackathon showcase for "Demo Day 2026". Here are the 12 projects, the winner and the photos.

The agent copies the template, fills the data files, prepares covers, videos and photos, adapts the palette, builds and tests the site in a browser, and reports what it verified and what is still placeholder.

## What's inside

| Path | Contents |
|---|---|
| `skills/event-site-astro/SKILL.md` | Workflow, what to ask for, what to deliver |
| `assets/template/` | The Astro project: home, `/winner` and `/gallery` pages, GSAP animations, sample data |
| `scripts/capture-covers.py` | Screenshots of each project's site to use as covers (Playwright) |
| `scripts/prepare-media.py` | Compress videos, extract posters, clean and resize photos (removes metadata) |
| `references/` | How the template is wired, motion recipes, content and media, quality and privacy checklist |

## Requirements

Node.js 22.12 or newer. The helper scripts need Python 3 with `pip install playwright imageio-ffmpeg` and Microsoft Edge or Chrome. The template was built and checked with `astro check` and `astro build` and driven in Edge with Playwright at 1440x900 and 390x844 on Windows 11; other platforms are untested.

The site content (names, photos of people) is the user's responsibility: the skill reminds the agent to check consent, especially for minors, and to strip location metadata.

## License

MIT. GSAP has its own [license](https://gsap.com/standard-license/); check it for your use case.
