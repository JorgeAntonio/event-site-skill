/** Gallery page: viewer and entrance of the photos */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $$, reducedMotion } from './dom';
import { initLightbox } from './lightbox';

initLightbox();

if (!reducedMotion()) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.set('.gp-item', { y: 60, autoAlpha: 0 });
  ScrollTrigger.batch($$('.gp-item'), {
    start: 'top 92%',
    once: true,
    onEnter: (items) => gsap.to(items, { y: 0, autoAlpha: 1, duration: 0.8, ease: 'power3.out', stagger: 0.08 }),
  });
}
