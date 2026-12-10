import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/* One JSON file per project in src/content/projects/. The file name is the project id. */
const projects = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      /** position in the carousel and the index */
      order: z.number().int().positive(),
      name: z.string(),
      /** short handle shown on the card flag */
      tag: z.string(),
      category: z.string(),
      /** background color of its card and slide, and the color of the text on top */
      color: z.string(),
      textColor: z.string(),
      description: z.string(),
      stack: z.array(z.string()),
      web: z.url().optional(),
      repo: z.url().optional(),
      /** screenshot of the project's home page (relative path inside src/assets/) */
      cover: image().optional(),
      /** path inside public/, for example /videos/my-project.mp4 */
      video: z.string().startsWith('/').optional(),
      /** frame shown before the video plays */
      poster: image().optional(),
    }),
});

export const collections = { projects };
