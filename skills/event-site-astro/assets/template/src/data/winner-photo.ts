/* Optional photo of the winner presenting. Put one image in src/assets/winner/ (any name, jpg, png or webp)
   and it is picked up automatically on the home page and on /winner. With no file, those pages simply omit it. */
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/winner/*.{jpg,jpeg,png,webp}', { eager: true });

export const winnerPhoto: ImageMetadata | undefined = Object.values(files)[0]?.default;
