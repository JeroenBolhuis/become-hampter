/**
 * Drop your real style reference sheet in `public/hampter-ref.png`
 * and set this to `'/hampter-ref.png'`.
 * Leave `null` until you upload it.
 */
export const REFERENCE_IMAGE_URL: string | null = null

export const HAMPTER_PROMPT = `Transform the person/subject in the uploaded photo into an adorable, chubby, expressive "hampter" (hamster) character matching the exact illustration style, proportions, soft shading, and charm of the style reference image.

Keep these details from the original photo:
- The exact pose, framing, and facial expression
- Clothing, accessories (glasses, hats, jewelry, held items), and color palette
- The overall mood and simplified background vibe

Style rules:
- Round chubby cheeks, tiny rounded ears, big glossy expressive eyes, and cute small paws
- Clean, crisp sticker-friendly composition centered in a 1:1 square frame
- No text, watermarks, or extra borders`

export const COPY_PROMPT_WITH_REF = `Use the style reference image as the visual art style, and transform the person/subject from my photo into an adorable, chubby, expressive "hampter" (hamster) character.

Keep the exact pose, expression, outfit, accessories, and overall vibe from my photo, framed cleanly as a 1:1 square illustration (great for a sticker) with no text or watermarks.`
