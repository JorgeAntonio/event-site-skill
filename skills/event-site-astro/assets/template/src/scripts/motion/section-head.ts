import gsap from 'gsap';
import { $, reducedMotion } from '../dom';

/** The label and the title of a section rise into place when the header comes into view */
export function revealHead(section: string) {
  if (reducedMotion()) return; // content simply appears in its final place
  const head = $(`${section} .sec-head`);
  gsap.from(head.children, {
    y: 70,
    opacity: 0,
    duration: 1,
    ease: 'expo.out',
    stagger: 0.1,
    scrollTrigger: { trigger: head, start: 'top 85%' },
  });
}
