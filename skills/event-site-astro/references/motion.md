# Motion recipes (GSAP + ScrollTrigger)

Patterns used in the template, with the reason behind each. Reuse them when you add sections.

## Rules that prevent most bugs

1. **Create ScrollTriggers top to bottom** (see the order rule in `anatomy.md`).
2. **Refresh after layout changes.** Anything that changes page height (filtering a list, revealing a bigger card, loading fonts) must call `ScrollTrigger.refresh()`. The template does it after fonts load, after filtering participants and after the winner reveal.
3. **Respect `prefers-reduced-motion`.** Skip entrance animations and idle loops (`reducedMotion()` in `dom.ts`). The pinned hero still works, because it is driven by the user's own scroll.
4. **Animate transforms and opacity**, not `top/left/width`. Use `will-change: transform` only on elements that move every frame (the hero cards).
5. **Mouse-only effects must check `e.pointerType === 'mouse'`.** Touch devices fire pointer events too, and a "hover" preview would get stuck.
6. **`overwrite: 'auto'`** on tweens that can be interrupted (hover in/out), or the slow entrance can beat the fast exit.
7. **Use `gsap.quickTo`** for anything that follows the pointer (cursor, floating preview): it reuses one tween instead of creating one per event.
8. **Pass colors from tokens.** `token('--ink')` in `dom.ts` reads a CSS variable so canvas and GSAP colors follow the palette in `global.css`.

## Recipes

### Reveal a section header

`revealHead('#id')`: the label and title rise with a stagger when the header reaches 85% of the viewport. Used by every section for a consistent rhythm.

### Count-up numbers

Put `data-count="28"` on an element and call `countUp([...])`. A plain object `{ v: 0 }` is tweened and its value is written to the text on each update, so the markup contains the final number (good for SEO and no-JS).

### Scrubbed progress

`scrub: true` ties a tween to scroll position (the clock bar filling, names lighting up, the footer word rising). A number (`scrub: 0.6`) adds smoothing seconds. Use `start`/`end` strings like `'top 85%'` (element edge, viewport edge).

### Clip-path reveal

`clipPath: 'inset(18% 12% 18% 12% round 60px)'` → `'inset(0% 0% 0% 0% round 22px)'`. Cheap, GPU-friendly "window opening" effect used for the winner card and for each stage slide.

### Pinned timeline with named stops

`gsap.timeline({ scrollTrigger: { pin: true, scrub, end: '+=1360%' } })` plus `addLabel()` at each stop. A helper converts a label into a scroll position (`trigger.start + (end - start) * label / duration`) so buttons can `scrollTo` it with smooth behavior. This is how "Reveal projects", the prev/next arrows and clicking a card all work.

### Pinned horizontal gallery

Tween the track's `x` to `-(scrollWidth - innerWidth)` with `pin: true` and `end: '+=' + distance`. Use functions (`x: () => ...`) plus `invalidateOnRefresh: true` so values are recomputed on resize.

### Reveal button with confetti

A timeline flips the title (`rotationX`), swaps the text in `.add()`, toggles a class that changes the layout, refreshes ScrollTrigger, and starts a small canvas confetti (`confetti.ts`, about 180 particles for 150 frames, then cleared). Keep the canvas `pointer-events: none` and `aria-hidden`.

### Batch entrance

`ScrollTrigger.batch(items, { start, once, onEnter })` animates groups of items that enter together (gallery grid) without one trigger per item.

## Performance notes

- Videos: `preload="none"` + a poster, and play/pause by visibility (the stage plays only the active slide). The shared player sets `src` on open and clears it on close.
- Images: `astro:assets` generates WebP and `widths`/`sizes`; use `loading="eager"` only for what is visible first.
- The hero's `render()` runs on `gsap.ticker`; it stops drawing once the cards have left the screen (`parked`).
- A `ResizeObserver` re-measures the cards when the section or the text changes size; on phones the browser bars hiding changes the window height without a resize event, which is why the section's own height is used instead of `innerHeight`.
