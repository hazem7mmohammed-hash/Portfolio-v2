import { asset } from './types'

export const PROFILE = {
  name: 'Hazem Mohamed',
  email: 'hazem7mmohammed@gmail.com',
  cv: asset('cv/Hazem_MohamedCV.pdf'),
  socials: {
    whatsapp: 'https://wa.me/201123368374',
    instagram: 'https://instagram.com/hazem_mmohammedd',
    linkedin: 'https://linkedin.com/in/hazem-mohamed-3193542b3',
  },
} as const

export const PORTRAITS = {
  hero: {
    src: asset('hero/hazem-1280.webp'),
    srcSet: `${asset('hero/hazem-760.webp')} 760w, ${asset('hero/hazem-1280.webp')} 1280w`,
  },
  footer: {
    src: asset('footer/hazem-1000.webp'),
    srcSet: `${asset('footer/hazem-600.webp')} 600w, ${asset('footer/hazem-1000.webp')} 1000w`,
  },
  certificates: {
    src: asset('portrait-cert-960.webp'),
    srcSet: `${asset('portrait-cert-540.webp')} 760w, ${asset('portrait-cert-960.webp')} 1280w`,
  },
} as const

/** The film studio he stands in, rendered in two layers that share one camera (see Hero.css). */
export const STUDIO = {
  room: asset('hero/studio.webp'),
  roomSet: `${asset('hero/studio-1200.webp')} 1200w, ${asset('hero/studio.webp')} 2000w`,
  gear: asset('hero/gear.webp'),
} as const

export const TOOLS = [
  { name: 'Adobe Premiere Pro', icon: asset('icons/pr.webp') },
  { name: 'Adobe After Effects', icon: asset('icons/ae.webp') },
  { name: 'CapCut', icon: asset('icons/capcut.webp') },
] as const
