import { $ } from './dom';

export type Play = (src: string) => void;

/** One shared <dialog> video player. The source is only set on open and cleared on close,
    so no video is downloaded until someone asks for it. */
export function createPlayer(): Play {
  const dialog = $<HTMLDialogElement>('#player');
  const video = $<HTMLVideoElement>('video', dialog);

  dialog.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
  });

  return (src) => {
    video.src = src;
    dialog.showModal();
    video.play().catch(() => {});
  };
}
