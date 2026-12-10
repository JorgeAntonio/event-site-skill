/** Dropdown menu on narrow screens */
import { $, $$ } from './dom';

const button = $<HTMLButtonElement>('.menu-toggle');
const menu = $('#menu');

function setOpen(open: boolean) {
  menu.classList.toggle('open', open);
  button.setAttribute('aria-expanded', String(open));
  button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
const isOpen = () => menu.classList.contains('open');

button.addEventListener('click', () => setOpen(!isOpen()));
$$('nav a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !isOpen()) return;
  setOpen(false);
  button.focus();
});
/* when the screen grows to desktop width the menu returns to its normal form */
matchMedia('(max-width: 860px)').addEventListener('change', () => setOpen(false));
