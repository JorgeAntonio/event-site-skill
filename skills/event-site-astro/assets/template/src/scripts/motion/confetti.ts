import gsap from 'gsap';
import { token } from '../dom';

/** Canvas confetti in the colors of the palette */
export function burst(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = canvas.clientWidth;
  canvas.height = canvas.clientHeight;
  const colors = [token('--brand2'), token('--brand'), token('--pop'), '#fff'];
  const bits = Array.from({ length: 180 }, () => ({
    x: canvas.width / 2,
    y: canvas.height * 0.65,
    vx: gsap.utils.random(-13, 13),
    vy: gsap.utils.random(-19, -4),
    a: Math.random() * 6,
    color: gsap.utils.random(colors) as string,
  }));
  let frames = 0;
  const frame = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const b of bits) {
      b.vy += 0.42; // gravity
      b.vx *= 0.99; // air drag
      b.x += b.vx;
      b.y += b.vy;
      b.a += 0.2;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.a);
      ctx.fillStyle = b.color;
      ctx.fillRect(-5, -3, 10, 6);
      ctx.restore();
    }
    if (++frames < 150) requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
  frame();
}
