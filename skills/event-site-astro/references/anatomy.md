# Anatomy of the template

How the pieces fit, so you can change them without breaking the animations.

## File map

```text
src/
├── components/     one component per section of the home page (markup + its own <style is:global>)
├── content/projects/  one JSON per project
├── data/           site.ts, event.ts, winner.ts, gallery.ts, participants.json, projects.ts
├── layouts/        Layout.astro: <head>, SEO, fonts
├── pages/          index (home), winner, gallery, robots.txt.ts, sitemap.xml.ts
├── scripts/
│   ├── main.ts        home entry: registers ScrollTrigger and initializes every section IN PAGE ORDER
│   ├── motion/        one init function per section (+ confetti, ring-path, hero-cards)
│   ├── player.ts      shared <dialog> video player
│   ├── lightbox.ts    photo viewer (<dialog>)
│   └── menu.ts        mobile menu
└── styles/global.css  design tokens and shared classes
```

Each component carries its own CSS in a `<style is:global>` block next to its markup, and each section has a matching `motion/<section>.ts`. Shared classes (`.btn`, `.mono`, `.sec-head`, `section.block`) live in `global.css`.

## How a section is wired

1. The component renders markup with stable ids/classes (`#event`, `.bento .tile`, `[data-count]`).
2. `main.ts` calls `initEvent()`, which selects those elements and attaches GSAP animations.
3. Selectors are strict: `$()` throws if an element is missing, so renaming a class in a component without updating its `motion/` file fails loudly instead of silently dropping an animation.

## The hero, in detail

`Hero.astro` renders three layers that are positioned by script, not by CSS flow:

- **Act 1** `.headA` + `.subA`: headline (each word in a clipped `.w>i` so it can rise out of a mask) and the "See the projects" button.
- **Act 2** `.headB`: the text shown while the cards unroll.
- **Act 3** `.stage`: titles, the slides (`.slide`, one per project) and the tools (buttons).
- `.cards`: one `.card` per project, moved every frame by `hero-cards.ts`.

`hero.ts` builds **one GSAP timeline** pinned to the section (`end: '+=1360%'`: the section stays fixed for 13.6 viewport heights of scrolling). The timeline writes four numbers into a `state` object (`spin`, `morph`, `flow`, `exit`); `hero-cards.ts` reads them inside `render()` and computes every card's transform. Labels (`a`, `b`, `p0`, `p1`…) are the stops that buttons scroll to with `goTo(label)`.

Consequences:

- The number of projects is free: one `p<i>` label and one slide step are generated per project. With very few (≤3) the S route looks empty; with many (>12) raise the `end` percentage or the scroll gets long and the cards crowd.
- Changing timing: edit the second argument of each `.to(...)` call in `hero.ts` (positions are in timeline units, not seconds of real time).
- Changing the route: edit `SHAPE` in `ring-path.ts` (points as fractions of the screen; first and last points sit outside the viewport on purpose). Mobile uses `SHAPE.small`, rescaled in `mobileShape()` to the space left under the text.
- Card size comes from CSS (`.card{width:min(15.2vw,26svh)}`) and `RING` in `hero-cards.ts`; everything inside a card is in `cqw` units so it scales with the card.

## Adding, removing or reordering sections

1. Create `components/MySection.astro` with a `<section class="block" id="my-section">` and a `SectionHead`.
2. Create `scripts/motion/my-section.ts` exporting `initMySection()`; call `revealHead('#my-section')` first.
3. Add the component to `pages/index.astro` and the init call to `main.ts` **in the same position**.
4. Add the anchor to `nav` in `data/site.ts` and, for new pages, to `pages/sitemap.xml.ts`.

**Order rule:** sections pinned with ScrollTrigger (`pin: true`: hero, gallery) add extra scroll length and move everything below them. ScrollTrigger measures positions at creation, so triggers must be created from top to bottom. If you reorder sections in the page but not in `main.ts`, animations below a pinned section fire at the wrong scroll position.

To remove a section, delete its component, its `init` call and its nav link. To remove only the pin from the gallery, delete `pin: true` and the `end` and use a normal scrub on the track.

## Pages

- `/winner`: reads the winning project from the content collection plus `data/winner.ts`. Needs `results.winner` set in `event.ts`; it throws a clear error otherwise.
- `/gallery`: a grid of all photos, a lightbox and an optional video. The lightbox links point at the large image, so the page works without JavaScript.

## Things the template deliberately leaves out

No CMS, no database, no server. Content is edited in files. If the owner needs non-technical editing, add a content collection backed by a CMS later; do not start there.
