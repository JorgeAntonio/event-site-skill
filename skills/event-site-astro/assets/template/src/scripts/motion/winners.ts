import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, reducedMotion } from '../dom';
import { burst } from './confetti';
import { revealHead } from './section-head';

export function initWinners() {
  const calm = reducedMotion();
  revealHead('#winners');
  /* the winner card opens from a small rounded window to its full size while scrolling */
  gsap.fromTo('.winner', { clipPath: 'inset(18% 12% 18% 12% round 60px)' }, { clipPath: 'inset(0% 0% 0% 0% round 22px)', ease: 'none', scrollTrigger: { trigger: '.winner', start: 'top 95%', end: 'top 35%', scrub: true } });
  if (!calm) gsap.from('.podium .tile', { rotationX: -70, transformOrigin: 'top', duration: 1, stagger: 0.12, scrollTrigger: { trigger: '.podium', start: 'top 90%' } });

  const box = $('.winner');
  const button = $<HTMLButtonElement>('#reveal');
  button.addEventListener('click', () => {
    button.disabled = true;
    const timeline = gsap.timeline();
    if (!calm) timeline.to('#winName', { rotationX: 90, duration: 0.3, ease: 'power2.in' });
    timeline
      .add(() => {
        $('#winName').textContent = box.dataset.name ?? '';
        $('#winText').textContent = box.dataset.detail ?? '';
        box.classList.add('on'); // shows the photo and the link to the detail page
        button.hidden = true;
        /* the card can grow: re-measure the pinned sections that come after it */
        ScrollTrigger.refresh();
        if (calm) return; // no confetti, flying photo or flip for people who asked for less motion
        burst($<HTMLCanvasElement>('#confetti'));
        if (document.querySelector('.win-photo')) {
          gsap.from('.win-photo', { xPercent: 12, rotation: 6, autoAlpha: 0, duration: 1.1, ease: 'expo.out' });
        }
        gsap.from('.win-more > *', { y: 24, autoAlpha: 0, duration: 0.6, stagger: 0.1, delay: 0.25 });
      });
    if (!calm) timeline.to('#winName', { rotationX: 0, duration: 0.9, ease: 'elastic.out(1,.5)' });
  });
}
