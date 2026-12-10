export const REFERENCE_IMAGE_URL = '/hampter-ref.png'

export const HAMPTER_PROMPT = `Use the attached 3x3 hampter reference grid as the exact visual art style and turn the person (or each person, if there are multiple) from the uploaded photo into this simple white blob hampter character.

Critical rules so it fits in with the rest of the sticker pack:
- Keep the body a bare, plain white pear-shaped blob rising from the bottom edge — NO clothes, NO shirts, NO human arms or realistic hands. Use only tiny minimal paw marks (like small "v" and "c" strokes) on the white chest, just like the reference.
- Do NOT copy the photo's complex body pose, camera framing, or background. Simplify into a clean, front-facing (or gently leaning together for 2+ people) bust-style blob portrait.
- Capture who the person is ONLY through: their hair (drawn in loose MS-Paint scribbles), facial hair, glasses, piercings, hat, and facial expression (scribbled black dot eyes, soft pink triangle nose, simple mouth).
- Match the exact crude MS-Paint black pixel/aliased line weight and minimalist charm of the reference grid.
- Output a single 1:1 square image on a pure white background with no text, no borders, and no grid lines.`

export const COPY_PROMPT_WITH_REF = `Use the attached 3x3 hampter reference grid as the exact visual art style and turn the person (or each person, if multiple) from my photo into this simple white blob hampter character.

Important: keep the body a bare white pear-shaped blob rising from the bottom edge with tiny minimal paw marks on the chest — NO clothes, NO shirts, NO human arms or hands, and do NOT copy the photo's full pose or background. Only capture likeness through loose MS-Paint hair, facial hair, glasses/piercings/hats, and expression (scribbled black eyes, soft pink triangle nose, simple mouth). For multiple people, place the white blobs side-by-side. Output a single 1:1 square image on a pure white background with no text or grid lines.`
