---
name: event-site-astro
description: Builds an animated, scroll-driven website for an event, hackathon, demo day, bootcamp showcase or portfolio of projects, using Astro and GSAP ScrollTrigger from a tested starter template. The site has a pinned hero where project cards spin in a 3D carousel and unroll along an S-shaped route into a project stage, a project index with a floating preview, an event bento with count-up numbers, a winner reveal with confetti, a pinned horizontal photo gallery, a participants wall with filter and search, a lightbox, a video player, and SEO. Use whenever someone wants a website "like the hackathon one", an event or project-showcase site with scroll animations, a pinned or scrollytelling landing page, or a page that presents many student or team projects, even if they never mention Astro or GSAP.
---

# Animated event site (Astro + GSAP)

Builds a showcase site for an event and the projects presented at it, from a template that is already built, type-checked and tested in a browser. The result is a fast static site: Astro renders the HTML, GSAP drives the scroll animations, and nothing needs a server.

What the visitor gets, in scroll order:

| Section | What happens |
|---|---|
| **Hero** (pinned) | Headline, then the project cards turn as a 3D carousel (drag, auto-spin, tilt on hover), unroll into a reversed-S route, leave the screen, and a full-screen stage shows one project at a time with its video or cover, links and prev/next buttons |
| **Index** | A list of all projects; a row fills with ink on hover and a floating preview of the cover follows the mouse |
| **Event** | A bento grid of facts (date, duration, fee, format, prize) with count-up numbers, a clock bar that fills with scroll, and tappable judging criteria |
| **Winners** | A dark card with a "Reveal" button: the title flips, confetti bursts, the photo flies in and a link to the winner's own page appears; mentions below |
| **Gallery** (pinned) | Vertical scroll moves a horizontal track of photos; a separate `/gallery` page has a grid and a lightbox |
| **Participants** | A typographic wall of names that light up with scroll, a filter by last-name initial and a search box |
| **Footer** | A giant word that rises as it comes into view |
| **Chrome** | Scroll progress bar, custom cursor on mouse devices, mobile menu, video dialog |

## Before you start

Gather what the template needs. Ask only for what you cannot find yourself:

1. **The event:** name, organizer, date, duration, fee, format, prize, judging criteria, language of the site.
2. **The projects:** for each one a name, one-sentence description, category, stack, optional web URL, repository URL, demo video and cover image. One card color per project helps a lot (take it from the project's own site).
3. **Results:** winner and mentions (or none yet: the site shows a placeholder).
4. **Photos and a group video** if they exist, and who has permission to appear in them.
5. **Participants:** first name and first last name only.

If the people are minors or students, read the privacy rules in [references/quality-checklist.md](references/quality-checklist.md) before publishing anything.

## Workflow

### 1. Start from the template

```powershell
Copy-Item -Recurse "<skill>/assets/template" "<project folder>"
```

```powershell
npm install --prefix "<project folder>"
```

Use the package manager the user prefers; the template has no lockfile. Node 22.12 or newer is required. Run the template as it is once (`npm run dev`) so you know what "working" looks like before changing it.

### 2. Put the content in the data files

Almost everything lives in data, not in components. Change these, in this order:

| File | What it controls |
|---|---|
| `src/data/site.ts` | Name, organizer, date label, language, meta description, nav links, hero text, footer, Open Graph image |
| `src/content/projects/*.json` | One file per project (schema in `src/content.config.ts`); the file name is its id |
| `src/data/event.ts` | Facts of the bento, judging criteria, winner and mentions |
| `src/data/winner.ts` | Content of the `/winner` page |
| `src/data/participants.json` | Names for the wall |
| `src/data/gallery.ts` | Photo list (files in `src/assets/gallery/`), optional gallery video |
| `src/styles/global.css` | Palette tokens (`--brand`, `--brand2`, `--pop`, `--ink`, `--paper`) and spacing |

Interface strings ("Reveal the winner", "Participants", aria-labels) are plain text in the components. If the site is not in English, translate them all: search for quoted English text in `src/components`, `src/pages` and `src/scripts`, and set `lang` and `locale` in `site.ts`. Changing the language of a site without changing `lang` hurts accessibility and SEO.

### 3. Add the media

Photos, covers and videos are the part people notice first, so do them properly. Details and commands: [references/content-and-media.md](references/content-and-media.md).

- Project covers: `python -P <skill>/scripts/capture-covers.py projects.json src/assets/projects/covers`, then **look at every image**.
- Videos: compress with `scripts/prepare-media.py video`, put them in `public/videos/`, reference them as `/videos/name.mp4`, and add a poster.
- Event photos: clean with `scripts/prepare-media.py photos` (removes location metadata), put them in `src/assets/gallery/` and list them in `gallery.ts`.

### 4. Adapt the design, not just the words

The template is a good default, not a finished design. Make it the event's own:

- Set the palette in `global.css`; check contrast of text on every project color.
- Replace the brand mark in `Nav.astro` and the favicon; add a 1200x630 share image and set `ogImage` in `site.ts`.
- Adjust the hero headline and the S route only if you understand [references/motion.md](references/motion.md); the carousel math is sensitive.
- To add, remove or reorder sections, follow the recipe in [references/anatomy.md](references/anatomy.md). The order matters because pinned sections shift everything below them.

### 5. Verify like a visitor

```powershell
npx astro check
```

```powershell
npm run build
```

Then open the built site (`npm run preview`) in a real browser at about 1440x900 and 390x844, and go through the checklist in [references/quality-checklist.md](references/quality-checklist.md): scroll the whole hero, press every button, reveal the winner, open the lightbox and the video, test the filter and search, and confirm there is no horizontal scroll and no console error. Playwright (`channel="msedge"`) works for this and for screenshots; look at the screenshots instead of assuming. Test with `prefers-reduced-motion` too.

### 6. Publish

The site is static (`dist/`). On Vercel the domain is detected automatically; elsewhere set `SITE_URL` (for example `https://my-event.com`) so the canonical URL, Open Graph URLs, sitemap and `robots.txt` are correct. Without it those tags are simply omitted. Add every new page to `src/pages/sitemap.xml.ts`.

## Deliver

Tell the user, briefly:

- What you built and where it is (folder, preview command, live URL if you deployed).
- **What you verified and how** (build, type check, browsers and sizes, flows you clicked) and what you did **not** verify.
- Anything placeholder that still needs real content (winner, photos, share image, covers).
- The privacy points that apply: permission for people who appear in photos (especially minors), no personal data on the wall of names, location metadata removed.
- Do not deploy, push or publish unless asked.

Keep the template's data files as the single place to edit content, so the owner can maintain the site without touching components.
