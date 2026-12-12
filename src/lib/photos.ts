import { z } from 'astro/zod';

const caption = z.string().trim().min(1).max(36);
const description = z.string().trim().min(1).max(180);
// Only files inside the food library, in formats the image pipeline accepts.
export const photoPath = z.string().regex(/^\/photos\/(?:[^/\\.][^/\\]*\/)*[^/\\]+\.(?:jpe?g|png|webp)$/i);
const foodPhoto = z.object({
  image: photoPath,
  captionEn: caption,
  captionEs: caption,
  altEn: description,
  altEs: description,
});

// These counts match the three animated cards and the feature. Menu card photos live with each dish.
export const photoSettings = z.object({
  slideshow: z.array(foodPhoto).length(3),
  feature: z.array(foodPhoto).length(1),
});

export function localizePhoto(photo: z.infer<typeof foodPhoto>, lang: 'en' | 'es') {
  return {
    image: photo.image,
    alt: lang === 'es' ? photo.altEs : photo.altEn,
    caption: lang === 'es' ? photo.captionEs : photo.captionEn,
  };
}
