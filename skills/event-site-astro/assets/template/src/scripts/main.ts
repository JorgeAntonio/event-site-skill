import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initChrome } from './motion/chrome';
import { initHero } from './motion/hero';
import { initProjectIndex } from './motion/project-index';
import { initEvent } from './motion/event';
import { initWinners } from './motion/winners';
import { initGallery } from './motion/gallery';
import { initParticipants } from './motion/participants';
import { initFooter } from './motion/footer';
import { createPlayer } from './player';

gsap.registerPlugin(ScrollTrigger);

const play = createPlayer();

/* Initialize in page order: the pinned sections (hero and gallery) push down
   the ones that come after them, so their trigger positions must be measured first. */
initChrome();
initHero(play);
initProjectIndex(play);
initEvent();
initWinners();
initGallery();
initParticipants();
initFooter();

document.fonts.ready.then(() => {
  ScrollTrigger.refresh();
  /* when arriving with an anchor (e.g. from /winner) the browser jumps before the sections are pinned */
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
});
