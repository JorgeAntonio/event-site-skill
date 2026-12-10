# Quality checklist

Run through it before calling the site done. Most items come from bugs that really happened while building the original site.

## Test like a visitor

Build the site and run `python <skill>/scripts/smoke-test.py <site>`: it drives the built site in a real browser (Playwright) and covers steps 1, 4 and 6 below, the stage and next button of step 2, and the secondary pages. Everything else (dragging, hover previews, video, lightbox, keyboard, how it looks) needs your eyes or your own Playwright script:

1. Load at **1440x900** and **390x844** (mobile emulation with touch). No console errors, and `document.documentElement.scrollWidth` equals the viewport width (no horizontal scroll).
2. Scroll the **whole hero** slowly and in jumps. Press "See the projects", "Reveal projects", prev/next, click a card, drag the carousel.
3. Open the video dialog; close it with the button and with Escape (the video must stop).
4. Reveal the winner; confirm the confetti, the photo (if any) and the link.
5. Index: hover a row (preview follows and disappears when you scroll away or switch tabs).
6. Participants: every letter, the search (with and without accents), the empty state.
7. Gallery page: lightbox with arrow keys, Escape and click outside.
8. Keyboard only: Tab through the page; focus must be visible and the mobile menu must close with Escape.
9. `prefers-reduced-motion: reduce`: content is visible and nothing loops.
10. **Look at screenshots**, do not assume. Check text over images, clipped titles and cards overlapping the text on short phones.

## Bugs to avoid

| Problem | Why and what to do |
|---|---|
| Animations below a pinned section fire at the wrong place | ScrollTriggers must be created in page order; call `ScrollTrigger.refresh()` after anything that changes page height |
| Arriving at `/#winners` lands in the wrong place | The browser jumps before pinning exists; `main.ts` re-scrolls to the hash after fonts load |
| Hero cards drift on phones | The window height changes when browser bars hide; measure the section (`show.clientHeight`), not `innerHeight` |
| Floating preview stuck on screen | Hide it on scroll, on `blur` and on `pointerleave`; only show it for `pointerType === 'mouse'` |
| Horizontal scrollbar | Use `overflow-x: clip` on `html`, `main` and `footer` (not `hidden` on a sticky/pinned ancestor) and check `scrollWidth` |
| Nav hides behind cards | The nav's `z-index` (200) must be above the hero cards (up to ~130) |
| Video keeps playing or downloading | `preload="none"`, poster, pause when not active, clear `src` when the dialog closes |
| Images are heavy | Use `astro:assets` (`Image`/`getImage`) with `width`, `widths` and `sizes`; originals can be large, outputs are WebP |
| Share preview shows nothing | Needs absolute URLs: set `SITE_URL` (or deploy on Vercel) and provide `ogImage` |
| New page missing from search | Add it to `pages/sitemap.xml.ts` |
| Wrong language for screen readers | Set `lang` in `site.ts`, translate `aria-label`s and button text |
| Text unreadable on a project color | Pick `textColor` per project and check contrast (aim for 4.5:1) |

## Privacy and consent (read this when people appear)

- **Minors:** do not publish identifiable photos or names of children without the permission of their guardians or school. If unsure, leave the photo out or show groups from behind.
- **Names:** first name and first last name only. No ID numbers, phones, emails, ages or schools next to a name.
- **Photos and screens:** projected slides and laptop screens often show phone numbers, emails or accounts. Crop or skip those photos.
- **Metadata:** remove EXIF (GPS location, device, time) from originals; `prepare-media.py photos` does it, and you should still confirm on the files you publish.
- **Project links:** do not link to a project that collects personal data or exposes keys. Mention it to the owner instead.
- **Winners and rankings:** only publish results the organizers have confirmed.

## Before handing over

- `npx astro check` has 0 errors and `npm run build` succeeds.
- No leftover template text ("Sample One", "Your Organization", "example.com") and no unused sample projects.
- `README` of the project says how to change content, how to add photos and how to deploy.
- Say clearly what was verified and what was not.
