import gsap from 'gsap';

/** The giant word of the footer rises as the footer scrolls into view */
export function initFooter() {
  gsap.from('.giant', { yPercent: 60, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
}
