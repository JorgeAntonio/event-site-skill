// @ts-check
import { defineConfig } from 'astro/config';

/* Public domain: used by the canonical URL, Open Graph, the sitemap and robots.txt.
   Set SITE_URL on your host. On Vercel it is detected automatically. */
/** @type {Record<string, string | undefined>} */
const env = /** @type {any} */ (globalThis).process.env;
const vercelHost = env.VERCEL_PROJECT_PRODUCTION_URL;
const site = env.SITE_URL || (vercelHost ? `https://${vercelHost}` : undefined);

// https://astro.build/config
export default defineConfig({ site });
