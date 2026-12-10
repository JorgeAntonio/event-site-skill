/* Real photos of the event, in chronological order. Put the files in src/assets/gallery/
   (jpg, png or webp) and list them here. `home: true` also shows a photo in the gallery of the
   home page. Until the list has entries, the home page shows the color tiles below.

   Before adding a photo: check that no phone numbers or other personal data can be read in it,
   not even on projected screens, and that you have permission to publish people who appear in it
   (especially minors). Strip location metadata (EXIF) from the originals. */
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/gallery/*.{jpg,jpeg,png,webp}', { eager: true });

const list: { file: string; title: string; alt: string; home?: boolean }[] = [
  // { file: '01-group-photo.jpg', title: 'Group photo', alt: 'Participants posing together in the auditorium', home: true },
];

export const photos = list.map((photo) => {
  const image = files[`../assets/gallery/${photo.file}`]?.default;
  if (!image) throw new Error(`Missing photo "${photo.file}" in src/assets/gallery/`);
  return { ...photo, image };
});

/** Optional video for the gallery page (a file in public/, plus a poster in src/assets/) */
export const galleryVideo: null | { src: string; title: string; heading: string } = null;

/* Placeholders for the home gallery while there are no photos */
export const moments = [
  { title: 'Kick-off', color: '#0276BD', text: '#fff' },
  { title: 'Building', color: '#00B4DE', text: '#0B0F14' },
  { title: 'Demos', color: '#FFC93C', text: '#0B0F14' },
  { title: 'Awards', color: '#0B0F14', text: '#fff' },
  { title: 'The group', color: '#E6E6DE', text: '#0B0F14' },
];
