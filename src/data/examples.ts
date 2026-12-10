export interface ExampleTransform {
  id: string
  label: string
  beforeSrc: string
  afterSrc: string
  rotation: number
}

export const EXAMPLE_TRANSFORMS: ExampleTransform[] = [
  {
    id: 'example-curly-glasses',
    label: 'Curly hair & glasses',
    beforeSrc: '/examples/curly-glasses-before.webp',
    afterSrc: '/examples/curly-glasses-after.webp',
    rotation: -2.5,
  },
  {
    id: 'example-purple-hair',
    label: 'Pink & purple hair',
    beforeSrc: '/examples/purple-hair-before.webp',
    afterSrc: '/examples/purple-hair-after.webp',
    rotation: 2,
  },
  {
    id: 'example-woman-cafe',
    label: 'Bangs & black frames',
    beforeSrc: '/examples/woman-cafe-before.webp',
    afterSrc: '/examples/woman-cafe-after.webp',
    rotation: -1.5,
  },
  {
    id: 'example-beard-beanie',
    label: 'Beard, beanie & shades',
    beforeSrc: '/examples/beard-beanie-before.webp',
    afterSrc: '/examples/beard-beanie-after.webp',
    rotation: 2.5,
  },
]
