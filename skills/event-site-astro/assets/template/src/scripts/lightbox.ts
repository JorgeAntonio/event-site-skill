/** Photo viewer: the links keep working without JavaScript */
import { $, $$ } from './dom';

export function initLightbox() {
  const dialog = $<HTMLDialogElement>('#lightbox');
  const image = $<HTMLImageElement>('img', dialog);
  const caption = $('.lb-caption', dialog);
  const links = $$<HTMLAnchorElement>('[data-photo]');
  if (!links.length) return;
  let current = 0;

  function show(index: number) {
    current = (index + links.length) % links.length;
    const link = links[current];
    image.src = link.href;
    image.alt = link.querySelector('img')?.alt ?? '';
    caption.textContent = `${link.dataset.photo} · ${current + 1} / ${links.length}`;
  }

  links.forEach((link, i) =>
    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      show(i);
      dialog.showModal();
    }),
  );
  $$('[data-move]', dialog).forEach((b) => b.addEventListener('click', () => show(current + Number(b.dataset.move))));
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
  /* a click outside the photo closes it */
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
}
