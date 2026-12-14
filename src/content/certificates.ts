import { asset } from './types'
import type { Localized } from './types'

export interface Certificate {
  id: string
  /** Card text stays in English in both languages: it mirrors the printed certificate. */
  title: string
  issuer: string
  level: string
  date: string
  image: string
  tilt: number
  side: 'start' | 'end'
  caption: Localized
}

export const CERTIFICATES: Certificate[] = [
  {
    id: 'level-1',
    title: 'Marketing Strategy & Fundamentals',
    issuer: 'Swiss Education',
    level: 'Level 1',
    date: '21/10/2026',
    image: asset('certificates/cert-level-1.webp'),
    tilt: -5.5,
    side: 'start',
    caption: {
      en: "Yeah, I'm not just an editor",
      ar: 'أيوه، أنا مش مجرد مونتير',
    },
  },
  {
    id: 'level-2',
    title: 'Digital Marketing & Growth Strategy',
    issuer: 'Swiss Education',
    level: 'Level 2',
    date: '02/11/2026',
    image: asset('certificates/cert-level-2.webp'),
    tilt: 4.5,
    side: 'end',
    caption: {
      en: 'Digital marketing diploma with verified certificate',
      ar: 'دبلومة تسويق رقمي بشهادة معتمدة وموثقة',
    },
  },
  {
    id: 'level-3',
    title: 'Performance Marketing & Media Buying',
    issuer: 'Swiss Education',
    level: 'Level 3',
    date: '31/10/2026',
    image: asset('certificates/cert-level-3.webp'),
    tilt: -3.5,
    side: 'start',
    caption: {
      en: "I can also work as an organic marketer, but I'm still learning because I love this niche",
      ar: 'بقدر أشتغل كمان كـ Organic Marketer، ولسه بتعلم عشان بحب المجال ده',
    },
  },
]
