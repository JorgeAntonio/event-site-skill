# Content and media

## Project data

One JSON file per project in `src/content/projects/`; the file name is the id and `order` sets the position.

```json
{
  "order": 1,
  "name": "My Project",
  "tag": "@myproject",
  "category": "Education",
  "color": "#0B1B3A",
  "textColor": "#ffffff",
  "description": "One sentence: what it does and for whom.",
  "stack": ["Astro", "Supabase"],
  "web": "https://my-project.vercel.app/",
  "repo": "https://github.com/me/my-project",
  "cover": "../../assets/projects/covers/my-project.jpg",
  "video": "/videos/my-project.mp4",
  "poster": "../../assets/projects/posters/my-project.jpg"
}
```

- `web`, `repo`, `cover`, `video` and `poster` are optional. A project without cover shows a colored placeholder card, and the stage buttons only show the links that exist.
- `cover` and `poster` are **paths relative to the JSON file** and are validated and optimized by Astro. `video` is a path inside `public/`.
- `color` should come from the project's own site, and `textColor` must stay readable on it.
- Describe what the project really does. If an "AI" feature is a keyword search, say what it does instead of calling it artificial intelligence.

## Covers

```bash
python <skill>/scripts/capture-covers.py projects.json src/assets/projects/covers
```

(`python3` on macOS and most Linux systems.) `projects.json` maps `id → URL`. Open every image: cookie banners, loaders and empty hero sections are common; retry with `--wait 8000` or take that one by hand. Do not capture pages that need a login.

## Videos

```bash
python <skill>/scripts/prepare-media.py video raw.mp4 public/videos/my-project.mp4 --height 1080 --crf 28
```

```bash
python <skill>/scripts/prepare-media.py poster public/videos/my-project.mp4 src/assets/projects/posters/my-project.jpg --at 1
```

H.264, no audio by default (the stage plays muted; the dialog player has its own controls, add `--keep-audio` when the sound matters), fast-start. Aim for a few MB per video: the site can have a dozen of them. A video is only downloaded when it becomes the active slide or when the dialog is opened.

## Photos of the event

```bash
python <skill>/scripts/prepare-media.py photos originals/ src/assets/gallery --max 2400
```

Re-encodes to JPEG, limits the size and drops metadata (including GPS). Then list each file in `src/data/gallery.ts` with a **title and a descriptive alt text** (who or what is in the photo, not "image1"). `home: true` puts it in the pinned gallery of the home page; the others only appear on `/gallery`. Order the list chronologically.

Before publishing, look at every photo for: phone numbers or personal data on projected screens, faces of people who did not agree to appear, and children without their guardians' permission.

## Share image and icons

- `public/og.jpg`, 1200x630, and `ogImage` in `site.ts` (path, width, height, alt). Without it the share preview has no image.
- `favicon.svg` is a placeholder; replace it. For full device support add `apple-touch-icon.png` (180x180) and `icon-192.png` / `icon-512.png`, then reference them in `Layout.astro` and `site.webmanifest`.
- `/winner` automatically uses the winner's cover as its share image.

## Participants

`src/data/participants.json` is a plain list of strings: first name and first last name (`"Ana Almeida"`). The wall groups by the initial of the last name, ignoring accents. Do not add ID numbers, phones, emails or ages.

## Language

Set `lang` and `locale` in `site.ts`, translate the interface strings in components and scripts, and keep the `plain()` accent-stripping in the participants search (it makes "Muñoz" findable as "munoz").
