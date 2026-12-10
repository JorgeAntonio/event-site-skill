/** Animations of the winner page */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, reducedMotion } from './dom';
import { burst } from './motion/confetti';

if (!reducedMotion()) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.wp-intro > *', { y: 50, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.09 });
  if (document.querySelector('.wp-cover')) {
    gsap.from('.wp-cover', { xPercent: 18, rotation: 7, autoAlpha: 0, duration: 1.3, ease: 'expo.out', delay: 0.2 });
  }
  burst($<HTMLCanvasElement>('#confetti'));

  $$('.wp-story, .wp-grid').forEach((group) => {
    gsap.from(group.children, {
      y: 70,
      autoAlpha: 0,
      duration: 0.9,
      ease: 'power3.out',
      stagger: 0.1,
      scrollTrigger: { trigger: group, start: 'top 88%' },
    });
  });
  if (document.querySelector('.wp-video')) {
    gsap.from('.wp-video', { scale: 0.86, ease: 'none', scrollTrigger: { trigger: '.wp-video', start: 'top bottom', end: 'center center', scrub: true } });
  }
}
