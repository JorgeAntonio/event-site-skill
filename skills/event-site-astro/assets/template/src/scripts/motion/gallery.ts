import gsap from 'gsap';
import { $ } from '../dom';
import { revealHead } from './section-head';

/** Gallery with pinned horizontal scroll: vertical scrolling slides the track sideways */
export function initGallery() {
  revealHead('#gallery');
  const track = $('.track');
  const distance = () => Math.max(0, track.scrollWidth - innerWidth);
  gsap.to(track, {
    x: () => -distance(),
    ease: 'none',
    scrollTrigger: { trigger: '#gallery', start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
  });
}
