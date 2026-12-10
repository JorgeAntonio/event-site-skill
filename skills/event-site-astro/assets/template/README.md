# Event site

An animated, scroll-driven website for an event and the projects presented at it. Built with [Astro](https://docs.astro.build), GSAP and TypeScript.

## Commands

Requires Node `>=22.12`.

| Command | Action |
| :-- | :-- |
| `npm install` | Install dependencies |
| `npm run dev` | Start the dev server at `localhost:4321` |
| `npm run build` | Build the site into `./dist/` |
| `npm run preview` | Serve the built site |
| `npx astro check` | Type-check |

## Edit the content

Everything that identifies the event is data:

| File | What it controls |
| :-- | :-- |
| `src/data/site.ts` | Name, organizer, date, language, SEO text, nav, hero text, footer |
| `src/content/projects/*.json` | One file per project (schema in `src/content.config.ts`) |
| `src/data/event.ts` | Event facts, judging criteria, winner, mentions |
| `src/data/winner.ts` | Content of the `/winner` page |
| `src/data/participants.json` | Names on the wall (first name and first last name only) |
| `src/data/gallery.ts` | Photos (files in `src/assets/gallery/`) and optional video |
| `src/styles/global.css` | Palette and spacing tokens |

### Projects

Required: `order`, `name`, `tag`, `category`, `color`, `textColor`, `description`, `stack`. Optional: `web`, `repo`, `cover` and `poster` (paths relative to the JSON, inside `src/assets/`), and `video` (a path inside `public/`, such as `/videos/my-project.mp4`).

### Winner

Set `results.winner` in `src/data/event.ts` to the id of the winning project (the name of its JSON file) and write its page in `src/data/winner.ts`. Put one photo in `src/assets/winner/` to show it on the home page and on `/winner`. With `winner: null` a placeholder is shown.

### Gallery

Put photos in `src/assets/gallery/` and list them in `src/data/gallery.ts` with a title and alt text; `home: true` also shows a photo on the home page. Before adding a photo, check that no personal data is visible and that the people in it agreed to appear, especially minors. Remove location metadata from the originals.

## SEO and domain

The canonical URL, Open Graph URLs, sitemap and `robots.txt` need the public domain. On Vercel it is detected at build time; elsewhere set `SITE_URL` (for example `https://my-event.com`). Without a domain those tags are omitted. The share image is set by `ogImage` in `src/data/site.ts` (1200x630, placed in `public/`). Add every new page to `src/pages/sitemap.xml.ts`.

## Structure

```text
public/              favicon, manifest, videos
src/
├── assets/          covers, posters, gallery and winner photos
├── components/      one component per section of the home page
├── content/projects/  one JSON per project
├── data/            event, winner, gallery, participants, site
├── layouts/
├── pages/           home (/), /winner, /gallery, robots and sitemap
├── scripts/         animations (motion/) and the video player
└── styles/          global tokens and shared classes
```
