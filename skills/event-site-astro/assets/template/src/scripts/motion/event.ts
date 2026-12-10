import gsap from 'gsap';
import { $, $$, reducedMotion } from '../dom';
import { countUp } from './chrome';
import { revealHead } from './section-head';

export function initEvent() {
  revealHead('#event');
  if (!reducedMotion()) gsap.from('.bento .tile', { y: 90, opacity: 0, scale: 0.94, duration: 0.9, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.bento', start: 'top 80%' } });
  countUp($$('#event [data-count]'));
  /* the clock bar fills as the tile scrolls through the viewport */
  gsap.fromTo('.clockbar i', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.t-hours', start: 'top 85%', end: 'top 20%', scrub: true } });

  /* criteria: pressing one swaps the text below with a small slide-in */
  const buttons = $$('.crit button');
  buttons.forEach((button) =>
    button.addEventListener('click', () => {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      $('#critText').textContent = button.dataset.text ?? '';
      gsap.fromTo('#critText', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45 });
    }),
  );
}
