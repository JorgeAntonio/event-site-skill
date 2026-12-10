import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, token } from '../dom';
import { countUp } from './chrome';
import { revealHead } from './section-head';

const plain = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Wall of names with a filter by the initial of the last name, and a search box */
export function initParticipants() {
  revealHead('#people');
  countUp($$('#people [data-count]'));

  const items = $$('#wall li');
  const letters = $$('.letters button');
  const search = $<HTMLInputElement>('#search');

  function filter(match: (item: HTMLElement) => boolean, active: boolean) {
    let shown = 0;
    for (const item of items) {
      const ok = match(item);
      item.classList.toggle('off', !ok);
      item.classList.toggle('hit', ok && active);
      if (ok) shown++;
    }
    $('#noPeople').hidden = shown > 0;
    /* hiding names changes the page height */
    ScrollTrigger.refresh();
  }
  const press = (text: string) => letters.forEach((b) => b.setAttribute('aria-pressed', String(b.textContent?.trim() === text)));

  letters.forEach((button) =>
    button.addEventListener('click', () => {
      const letter = button.textContent!.trim();
      const all = button.dataset.all !== undefined;
      press(letter);
      search.value = '';
      filter((item) => all || item.dataset.initial === letter.toLowerCase(), !all);
    }),
  );
  const allLabel = letters.find((b) => b.dataset.all !== undefined)?.textContent?.trim() ?? '';
  search.addEventListener('input', () => {
    const query = plain(search.value.trim());
    press(query ? '' : allLabel);
    filter((item) => item.dataset.name!.includes(query), !!query);
  });

  /* the names light up with the scroll: from the faint color to the ink color */
  gsap.fromTo('.nm', { color: token('--faint'), y: 18 }, { color: token('--ink'), y: 0, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: '#wall', start: 'top 92%', end: 'bottom 72%', scrub: 0.5 } });
}
