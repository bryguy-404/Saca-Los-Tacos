import { z } from 'astro/zod';

const caption = z.string().trim().min(1).max(36);
const description = z.string().trim().min(1).max(180);
const foodPhoto = z.object({
  image: z.string().regex(/^\/photos\/(?:[^/\\.][^/\\]*\/)*[^/\\]+\.(?:jpe?g|png|webp)$/i),
  captionEn: caption,
  captionEs: caption,
  altEn: description,
  altEs: description,
});

// These counts match the three animated cards, the feature and the two menu frames.
export const photoSettings = z.object({
  slideshow: z.array(foodPhoto).length(3),
  feature: z.array(foodPhoto).length(1),
  menu: z.array(foodPhoto).length(2),
});

export function localizePhoto(photo: z.infer<typeof foodPhoto>, lang: 'en' | 'es') {
  return {
    image: photo.image,
    alt: lang === 'es' ? photo.altEs : photo.altEn,
    caption: lang === 'es' ? photo.captionEs : photo.captionEn,
  };
}
