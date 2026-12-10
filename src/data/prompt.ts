export const REFERENCE_IMAGE_URL = '/hampter-ref.png'

export const HAMPTER_PROMPT = `Transform the person/subject in the uploaded photo into a silly white blob "hampter" meme drawing matching the exact MS-Paint art style of the 3x3 style reference grid.

Style rules:
- Crude, hand-drawn MS-Paint black pixel/aliased outlines on a pure white background
- Pear-shaped chubby white blob hamster body with scribbled black eyes, soft airbrushed pink triangle nose, tiny mouth/teeth, and tiny stubby paws
- Keep the subject's exact expression, pose, clothing, hat, accessories, or held props from the uploaded photo, drawn in the same funny low-fi MS-Paint meme style
- Clean 1:1 square framing, no text, no borders, no grid lines`

export const COPY_PROMPT_WITH_REF = `Use the attached 3x3 hampter reference grid as the exact visual art style (crude MS-Paint black outlines, chubby white pear-shaped blob hamster, scribbled black eyes, soft pink nose, pure white background) and turn the person/subject from my photo into this hampter character.

Keep my exact expression, pose, outfit, accessories, and props in the same funny low-fi MS-Paint style. Output a single 1:1 square image on a white background with no text or grid lines.`
