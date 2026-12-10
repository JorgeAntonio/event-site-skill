import gsap from 'gsap';
import { $, $$, reducedMotion } from '../dom';
import type { Play } from '../player';
import { revealHead } from './section-head';

export function initProjectIndex(play: Play) {
  revealHead('#index');
  if (!reducedMotion()) gsap.from('.row', { x: -80, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.05, scrollTrigger: { trigger: '#rows', start: 'top 80%' } });

  $$('[data-play]').forEach((button) => button.addEventListener('click', () => play(button.dataset.play!)));

  /* floating preview that follows the mouse over a row */
  const peek = $('#peek');
  const image = $<HTMLImageElement>('img', peek);
  const x = gsap.quickTo(peek, 'x', { duration: 0.5, ease: 'power3' });
  const y = gsap.quickTo(peek, 'y', { duration: 0.5, ease: 'power3' });

  let visible = false;
  const pointer = { x: 0, y: 0 };
  /* `overwrite`: otherwise an entrance animation still running can win over the exit one */
  const hide = () => {
    if (!visible) return;
    visible = false;
    gsap.to(peek, { opacity: 0, scale: 0.7, rotation: -4, duration: 0.3, overwrite: 'auto' });
  };

  $$('.row').forEach((row) => {
    row.addEventListener('pointerenter', (e) => {
      const cover = row.dataset.cover;
      if (e.pointerType !== 'mouse' || !cover) return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      image.src = cover;
      visible = true;
      gsap.to(peek, { opacity: 1, scale: 1, rotation: 4, duration: 0.35, overwrite: 'auto' });
    });
    row.addEventListener('pointermove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      x(Math.max(20, e.clientX - 360));
      y(e.clientY - 100);
    });
    row.addEventListener('pointerleave', hide);
  });

  /* when scrolling without moving the mouse the browser does not always report that it left the row */
  addEventListener(
    'scroll',
    () => {
      if (visible && !document.elementFromPoint(pointer.x, pointer.y)?.closest('.row')) hide();
    },
    { passive: true },
  );
  /* when a link opens in another tab or the window loses focus */
  addEventListener('blur', hide);
}
