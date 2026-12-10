export interface ExamplePair {
  id: string
  label: string
  caption: string
  beforeSrc: string
  afterSrc: string
}

/**
 * Swap these placeholder paths with your real before/after photos in `public/examples/`.
 * Any PNG, JPG, or WebP works — square (1:1) crops look best.
 */
export const EXAMPLE_PAIRS: ExamplePair[] = [
  {
    id: 'coffee-run',
    label: 'Coffee run',
    caption: 'Same sweater, rounder cheeks',
    beforeSrc: '/examples/example-1-before.svg',
    afterSrc: '/examples/example-1-after.svg',
  },
  {
    id: 'sunny-fit',
    label: 'Sunny fit',
    caption: 'Shades stay on, vibes stay high',
    beforeSrc: '/examples/example-2-before.svg',
    afterSrc: '/examples/example-2-after.svg',
  },
  {
    id: 'cozy-beanie',
    label: 'Cozy stare',
    caption: 'Maximum hampter energy',
    beforeSrc: '/examples/example-3-before.svg',
    afterSrc: '/examples/example-3-after.svg',
  },
]
