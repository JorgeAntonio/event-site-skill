/** Hero cards: circular carousel → reversed-S route → exit */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, reducedMotion } from '../dom';
import { SHAPE, along, samplePath, type PathSample } from './ring-path';

export const isMobile = () => innerWidth < 861;

/* carousel settings */
const RING = {
  big: { wide: 1.65, small: 2.55 }, // size of the front card
  small: 0.66, // size of the card at the back
  peek: 0.54, // how far the back cards rise (as a share of the front card height)
  half: 52, // % of the back cards that is visible, from the top down
  focus: 30, // degrees on each side of the center in which a card is highlighted
  dim: 0.28, // how much the other cards are darkened
};

export function createCards() {
  const show = $('#show');
  const cards = $$('.card', show);
  const inners = $$('.card-in', show);
  const total = cards.length;
  const reduce = reducedMotion();
  const clamp = gsap.utils.clamp(0, 1);
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const ease = gsap.parseEase('power2.inOut');
  const smooth = (v: number) => {
    const t = clamp(v);
    return t * t * (3 - 2 * t);
  };

  /* Scrolling moves these four values (0 → 1); render() computes where every card goes.
     spin: carousel turn · morph: ring → S · flow: cards travel along the S · exit: cards leave */
  const state = { spin: 0, morph: 0, flow: 0, exit: 0 };
  const ring = { drag: 0, idle: 0 };

  let path: PathSample[] = [];
  let geo = { w: 0, h: 0, height: 0, fit: 1, big: 1, front: 0, lift: 0, rx: 0, gap: 0 };

  /* On mobile the S only uses the space left under the text and the button of "headB".
     `fit` shrinks the cards when that space is short. */
  function mobileShape(height: number, cardHeight: number) {
    const text = $('.headB');
    const textEnd = text.offsetTop + text.offsetHeight;
    const fit = gsap.utils.clamp(0.72, 1, (height - textEnd) / (cardHeight * 4.2));
    const half = (cardHeight * fit) / 2;
    const top = textEnd + 46 + half; // 46: the card flag and some breathing room
    const bottom = Math.max(top, height - half - 16);
    const ys = SHAPE.small.map(([, y]) => y);
    /* the first visible point is the highest one; the two before it are off screen */
    const first = ys[3];
    const last = ys[ys.length - 3];
    const points = SHAPE.small.map(([x, y]): [number, number] => [x, (top + ((y - first) / (last - first)) * (bottom - top)) / height]);
    return { points, fit };
  }

  function measure() {
    const small = isMobile();
    const { offsetWidth: w, offsetHeight: h } = cards[0];
    /* The section height is used, not the window height: on a phone the window changes when the
       browser bars hide, without being measured again, and the cards would drift. */
    const height = show.clientHeight;
    const { points, fit } = small ? mobileShape(height, h) : { points: SHAPE.wide, fit: 1 };
    path = samplePath(points, innerWidth, height);
    const head = $('.headA');
    const top = head.offsetTop + head.offsetHeight;
    /* free height between the headline and the button */
    const free = height - top - (small ? 96 : 80) - 16;
    /* the front card never grows beyond the available space */
    const big = Math.min(
      RING.big[small ? 'small' : 'wide'],
      (free / h - RING.small / 2) / (RING.peek + 0.5),
      (innerWidth * 0.82) / w,
    );
    const lift = h * big * RING.peek;
    const backHalf = (h * RING.small) / 2;
    const group = lift + backHalf + (h * big) / 2;
    /* center of the front card; when there is spare height the group sits almost centered */
    const front = top + 16 + Math.max(0, free - group) * 0.45 + backHalf + lift;
    geo = {
      w, h, height, fit, big, front, lift,
      rx: Math.min(innerWidth * (small ? 0.4 : 0.37), innerWidth / 2 - w * 0.3),
      gap: small ? innerWidth * 0.34 : Math.max(w * 1.08, innerWidth * 0.168),
    };
  }

  /* light, shadow and clipping depending on the place in the carousel; they fade out when the cards
     move onto the curve (m → 1) */
  function paint(inner: HTMLElement, card: HTMLElement, d: number, focus: number, m: number) {
    /* the back cards are shown from the middle up */
    const visible = mix(mix(RING.half, 112, smooth((d - 0.78) / 0.17)), 112, m);
    /* an almost clean edge: a wide fade looks like a white haze over a light background */
    const mask = visible >= 103 ? '' : `linear-gradient(to bottom, #000 ${visible - 1}%, transparent ${visible + 2}%)`;
    inner.style.maskImage = mask;
    inner.style.setProperty('-webkit-mask-image', mask);
    if (m >= 1) {
      card.style.filter = '';
      inner.style.boxShadow = '';
      return;
    }
    const shade = 1 - RING.dim * (1 - focus) * mix(1.25, 0.75, d);
    const color = mix(0.8, 1, Math.max(focus, d * d));
    card.style.filter = `brightness(${mix(shade, 1, m)}) saturate(${mix(color, 1, m)})`;
    const glow = focus * (1 - m);
    inner.style.boxShadow = `0 ${mix(18, 34, glow)}px ${mix(36, 70, glow)}px -18px rgba(11,15,20,${mix(0.42, 0.65, glow)}), 0 0 0 1px rgba(11,15,20,0.08)`;
  }

  function render() {
    const small = isMobile();
    const length = path[path.length - 1].l;
    const { w, h, height, fit, gap } = geo;
    const turn = ring.drag + ring.idle - state.spin * 360;
    /* the first card leads the row and the scroll pushes until the last one has passed */
    const lead = mix(length * 0.74, (total - 1) * gap + length * (small ? 0.5 : 0.56), state.flow);
    cards.forEach((card, i) => {
      const order = total > 1 ? i / (total - 1) : 0;
      /* position in the carousel (d: 0 at the back, 1 at the front) */
      const angle = (((i * 360) / total + turn) * Math.PI) / 180;
      const d = (Math.cos(angle) + 1) / 2;
      /* focus: only the card crossing the center */
      const away = (Math.acos(gsap.utils.clamp(-1, 1, Math.cos(angle))) * 180) / Math.PI;
      const focus = smooth(1 - away / RING.focus);
      const rx = Math.sin(angle) * geo.rx;
      const ry = geo.front - height / 2 - (1 - d ** 1.35) * geo.lift;
      const rs = mix(RING.small, geo.big * 0.78, d ** 1.7) + geo.big * 0.22 * focus;
      /* position on the curve */
      const point = along(path, lead - i * gap);
      const sx = point.x - innerWidth / 2;
      const sy = point.y - height / 2;
      const ss = mix(small ? 0.88 : 0.84, small ? 1.04 : 1.1, point.k) * fit;

      /* each card starts morphing a little later than the one before (order) */
      const m = ease(clamp(state.morph * 1.45 - order * 0.45));
      const e = clamp(state.exit * 1.5 - order * 0.5);
      const gone = e * e;
      const x = mix(rx, sx, m) + innerWidth * 0.1 * gone - w / 2;
      const y = mix(ry, sy, m) - innerHeight * 1.35 * gone - h / 2;
      const yaw = -Math.sin(angle) * 26 * (1 - m);
      card.style.transform = `translate3d(${x}px,${y}px,0) perspective(900px) rotateY(${yaw}deg) rotate(${(i % 2 ? 16 : -12) * gone}deg) scale(${mix(rs, ss, m)})`;
      card.style.zIndex = String(7 + Math.round(m < 0.5 ? d * 100 : point.k * 100));
      paint(inners[i], card, d, focus, m);
    });
  }

  measure();
  render();
  ScrollTrigger.addEventListener('refreshInit', measure);

  /* the carousel turns on its own, with dragging, or with horizontal scroll */
  const inRing = () => state.morph < 0.02;
  let hover = false;
  let dragX: number | null = null;
  let moved = 0;

  let parked = false; // the cards were already drawn off screen
  ScrollTrigger.addEventListener('refresh', () => {
    parked = false;
  });
  /* The section or the text can change size without ScrollTrigger measuring again
     (on mobile it ignores some height changes) */
  const resized = new ResizeObserver(() => {
    measure();
    parked = false;
  });
  resized.observe(show);
  resized.observe($('.headB'));
  gsap.ticker.add((_time, delta) => {
    const gone = state.exit >= 1;
    /* a long jump can go from 0 to 1 at once: that last frame still has to be drawn */
    if (gone && parked) return;
    parked = gone;
    if (!reduce && inRing() && !hover && dragX === null) ring.idle += delta * 0.006;
    render();
  });

  show.addEventListener('pointerdown', (e) => {
    moved = 0;
    const onControl = e.target instanceof Element && e.target.closest('button,a');
    if (inRing() && e.button === 0 && !onControl) dragX = e.clientX;
  });
  addEventListener('pointermove', (e) => {
    if (dragX === null) return;
    const dx = e.clientX - dragX;
    dragX = e.clientX;
    moved += Math.abs(dx);
    ring.drag += dx * (isMobile() ? 0.45 : 0.22);
  });
  const release = () => {
    dragX = null;
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  show.addEventListener(
    'wheel',
    (e) => {
      if (inRing() && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        ring.drag -= e.deltaX * 0.15;
      }
    },
    { passive: false },
  );

  /* pause on hover and 3D tilt */
  inners.forEach((inner) => {
    inner.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') hover = true;
    });
    inner.addEventListener('pointermove', (e) => {
      const r = inner.getBoundingClientRect();
      gsap.to(inner, {
        rotationY: ((e.clientX - r.left) / r.width - 0.5) * 22,
        rotationX: -((e.clientY - r.top) / r.height - 0.5) * 22,
        scale: 1.06,
        transformPerspective: 700,
        duration: 0.35,
      });
    });
    inner.addEventListener('pointerleave', () => {
      hover = false;
      gsap.to(inner, { rotationX: 0, rotationY: 0, scale: 1, duration: 0.6, ease: 'elastic.out(1,.5)' });
    });
  });

  if (!reduce) {
    gsap.from(inners, {
      y: () => innerHeight * 0.75,
      rotation: () => gsap.utils.random(-30, 30),
      duration: 1.4,
      ease: 'expo.out',
      stagger: 0.05,
      delay: 0.25,
    });
    inners.forEach((inner, i) =>
      gsap.to(inner, { yPercent: -3.5, duration: 1.8 + i * 0.17, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 2 }),
    );
  }

  return {
    state,
    /** on clicking a card (if it was not being dragged) */
    onSelect(handler: (index: number) => void) {
      inners.forEach((inner, i) =>
        inner.addEventListener('click', () => {
          if (moved < 8) handler(i);
        }),
      );
    },
  };
}
