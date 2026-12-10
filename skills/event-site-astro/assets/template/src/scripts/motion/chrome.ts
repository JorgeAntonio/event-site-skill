import gsap from 'gsap';
import { reducedMotion } from '../dom';

/** Progress bar, custom cursor and counters */
export function initChrome() {
  /* the brand scrolls to the top of the page without reloading or leaving an anchor in the URL.
     It does not point to #show because that section stays pinned during its animation. */
  document.querySelector<HTMLAnchorElement>('.brand')?.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    history.replaceState(null, '', location.pathname + location.search);
    window.scrollTo({ top: 0, behavior: 'instant' });
  });

  gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  const x = gsap.quickTo('.cursor', 'x', { duration: 0.25, ease: 'power3' });
  const y = gsap.quickTo('.cursor', 'y', { duration: 0.25, ease: 'power3' });
  addEventListener('pointermove', (e) => {
    x(e.clientX);
    y(e.clientY);
    const interactive = e.target instanceof Element && e.target.closest('button,a');
    gsap.to('.cursor', { scale: interactive ? 3.4 : 1, duration: 0.3, overwrite: 'auto' });
  });
}

/** Numbers marked with data-count count up from zero when they appear */
export function countUp(elements: HTMLElement[]) {
  if (reducedMotion()) return; // the markup already contains the final number
  elements.forEach((el) => {
    const value = { v: 0 };
    gsap.to(value, {
      v: Number(el.dataset.count),
      duration: 1.6,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 90%' },
      onUpdate: () => {
        el.textContent = String(Math.round(value.v));
      },
    });
  });
}
