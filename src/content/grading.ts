import { asset } from './types'
import type { Localized } from './types'

interface Picture {
  src: string
  srcSet: string
}

/** One frame of footage twice: as the camera recorded it, and graded. */
export interface GradedShot {
  id: string
  title: Localized
  before: Picture
  after: Picture
}

const picture = (name: string): Picture => ({
  src: asset(`grading/${name}-1600.webp`),
  srcSet: `${asset(`grading/${name}-800.webp`)} 800w, ${asset(`grading/${name}-1600.webp`)} 1600w`,
})

const shot = (id: string, en: string, ar: string): GradedShot => ({
  id,
  title: { en, ar },
  before: picture(`${id}-before`),
  after: picture(`${id}-after`),
})

export const GRADED_SHOTS: GradedShot[] = [shot('wide', 'Wide shot', 'لقطة واسعة'), shot('close', 'Close-up', 'لقطة قريبة')]
