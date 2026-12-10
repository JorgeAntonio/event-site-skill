/** Scroll-driven timeline of the hero and the reveal of each project */
import gsap from 'gsap';
import { $, $$, reducedMotion } from '../dom';
import type { Play } from '../player';
import { createCards } from './hero-cards';

export function initHero(play: Play) {
  if (!reducedMotion()) {
    gsap.from('.headA .w>i', { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.07 });
    gsap.from('.subA>*', { y: 30, opacity: 0, delay: 0.9, stagger: 0.12, duration: 0.8, ease: 'power3.out' });
  }
  const cards = createCards();

  const titles = $$('.title');
  const slides = $$('.slide');
  const media = slides.map((s) => s.firstElementChild as HTMLElement);
  const dots = $$('.dots i');
  const count = slides.length;
  gsap.set(titles.slice(1), { autoAlpha: 0 });
  gsap.set(slides.slice(1), { clipPath: 'inset(100% 0% 0% 0% round 22px)' });

  let active = 0;
  let playing = -1;

  /* stage buttons: only the ones the project actually has are shown */
  function setLinks(index: number) {
    const { video, web, repo } = slides[index].dataset;
    $('#watch').hidden = !video;
    for (const [id, url] of [['#visit', web], ['#code', repo]] as const) {
      const link = $<HTMLAnchorElement>(id);
      link.hidden = !url;
      if (url) link.href = url;
    }
  }

  /* only the visible slide plays its video; the others are paused */
  function setActive(index: number, visible: boolean) {
    if (index !== active) setLinks(index);
    active = index;
    dots.forEach((d, n) => d.classList.toggle('on', n === index));
    const next = visible ? index : -1;
    if (next === playing) return;
    playing = next;
    media.forEach((el, n) => {
      if (!(el instanceof HTMLVideoElement)) return;
      if (n === next) {
        el.currentTime = 0;
        el.play().catch(() => {});
      } else el.pause();
    });
  }
  setLinks(0);

  /* One timeline drives the whole hero. Its labels (a, b, p0, p1…) are the "stops" that
     buttons scroll to. The time units are arbitrary: only their proportions matter. */
  const { state } = cards;
  const tl: gsap.core.Timeline = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    scrollTrigger: { trigger: '#show', start: 'top top', end: '+=1360%', pin: true, scrub: 0.7, invalidateOnRefresh: true },
    onUpdate() {
      const time = tl.time();
      let index = 0;
      for (let n = 1; n < count; n++) if (time >= tl.labels[`p${n}`] - 0.5) index = n;
      setActive(index, time > tl.labels.p0 - 0.35);
    },
  });

  tl.addLabel('a', 0)
    /* act 1: the carousel makes one full turn while the headline leaves */
    .to(state, { spin: 1, duration: 3, ease: 'sine.inOut' }, 0)
    .to('.headA', { y: -90, autoAlpha: 0, duration: 0.6 }, 3)
    .to('.subA', { y: 60, autoAlpha: 0, duration: 0.4 }, 3)
    /* act 2: the ring unrolls into a reversed S */
    .to(state, { morph: 1, duration: 1.4, ease: 'none' }, 3.05)
    .set('.headB', { visibility: 'visible' }, 3.85)
    .fromTo('.headB .ln>i', { yPercent: 110 }, { yPercent: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out' }, 3.9)
    .fromTo('.headB>.mono,.headB>p,.headB>.btn', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.08 }, 4.05)
    .to('.tag', { opacity: 1, y: -4, duration: 0.35, stagger: 0.04 }, 4.1)
    .addLabel('b', 4.65)
    /* the cards flow along the S, then leave the screen */
    .to(state, { flow: 1, duration: 3, ease: 'none' }, 4.7)
    .to('.tag', { opacity: 0, duration: 0.2 }, 7.65)
    .to('.headB', { y: -120, autoAlpha: 0, duration: 0.5 }, 7.7)
    .to(state, { exit: 1, duration: 1.1, ease: 'none' }, 7.7)
    /* act 3: the stage rises and the first project appears */
    .fromTo('.stage', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 8.1)
    .fromTo('.screen', { y: () => innerHeight, scale: 0.55, rotation: -5 }, { y: 0, scale: 1, rotation: 0, duration: 1.2, ease: 'power3.out' }, 8.15)
    .fromTo(titles[0], { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, 8.6)
    .addLabel('p0', 9.4);

  /* one step per project: the previous slide shrinks and darkens while the next one is
     revealed by an expanding clip-path and a slight zoom-out of its media */
  let at = 9.8;
  for (let i = 1; i < count; i++) {
    tl.to(titles[i - 1], { y: -60, autoAlpha: 0, duration: 0.45 }, at)
      .fromTo(titles[i], { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55 }, at + 0.35)
      .to(slides[i - 1], { scale: 0.9, filter: 'brightness(.35)', duration: 1 }, at)
      .to(slides[i], { clipPath: 'inset(0% 0% 0% 0% round 22px)', duration: 1 }, at)
      .fromTo(media[i], { scale: 1.3 }, { scale: 1, duration: 1.05 }, at)
      .addLabel(`p${i}`, at + 1.05);
    at += 1.4;
  }
  tl.to({}, { duration: 0.4 }, at - 0.3);

  /* scrolls the page to the point of the timeline where a label sits */
  function goTo(label: string) {
    const trigger = tl.scrollTrigger!;
    const progress = tl.labels[label] / tl.duration();
    window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * progress, behavior: 'smooth' });
  }

  cards.onSelect((i) => goTo(`p${i}`));
  $$('[data-go]').forEach((b) => b.addEventListener('click', () => goTo(b.dataset.go!)));
  $$('[data-step]').forEach((b) =>
    b.addEventListener('click', () => goTo(`p${gsap.utils.clamp(0, count - 1, active + Number(b.dataset.step))}`)),
  );
  $('#watch').addEventListener('click', () => {
    const src = slides[active].dataset.video;
    if (src) play(src);
  });
}
