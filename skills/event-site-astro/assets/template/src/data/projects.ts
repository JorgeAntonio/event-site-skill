import { getCollection } from 'astro:content';
import { getImage } from 'astro:assets';

/** Projects in display order, with their images already optimized */
export async function getProjects() {
  const entries = await getCollection('projects');
  const sorted = entries.sort((a, b) => a.data.order - b.data.order);
  return Promise.all(
    sorted.map(async ({ id, data }) => ({
      ...data,
      id,
      coverUrl: data.cover && (await getImage({ src: data.cover, width: 1280, format: 'webp' })).src,
      posterUrl: data.poster && (await getImage({ src: data.poster, width: 1280, format: 'webp' })).src,
    })),
  );
}

export type Project = Awaited<ReturnType<typeof getProjects>>[number];

export const pad = (n: number) => String(n).padStart(2, '0');
