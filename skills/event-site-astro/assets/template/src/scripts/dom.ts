/** querySelector that fails loudly: a missing element is a bug in the markup, not something to ignore */
export function $<T extends Element = HTMLElement>(selector: string, parent: ParentNode = document): T {
  const el = parent.querySelector<T>(selector);
  if (!el) throw new Error(`Element not found: ${selector}`);
  return el;
}

export const $$ = <T extends Element = HTMLElement>(selector: string, parent: ParentNode = document) =>
  Array.from(parent.querySelectorAll<T>(selector));

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Reads a CSS custom property from :root (used so canvas and GSAP colors follow the palette) */
export const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
