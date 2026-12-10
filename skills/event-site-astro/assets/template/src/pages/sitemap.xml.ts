import type { APIRoute } from 'astro';

/* Add every new page here */
const pages = ['/', '/winner', '/gallery'];

export const GET: APIRoute = ({ site }) => {
  /* without a known domain there are no absolute URLs to list */
  const urls = site ? pages.map((p) => `<url><loc>${new URL(p, site).href}</loc></url>`).join('') : '';
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {
    headers: { 'Content-Type': 'application/xml' },
  });
};
