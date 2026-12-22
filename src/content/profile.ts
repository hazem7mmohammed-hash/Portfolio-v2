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

/** The empty film studio, in focus for the opening frame and out of focus behind the rest. What stands in it: studio/pieces.ts. */
export const STUDIO = {
  room: asset('studio/room.webp'),
  roomSet: `${asset('studio/room-1200.webp')} 1200w, ${asset('studio/room.webp')} 2000w`,
  soft: asset('studio/room-soft.webp'),
} as const

export const TOOLS = [
  { name: 'Adobe Premiere Pro', icon: asset('icons/pr.webp') },
  { name: 'Adobe After Effects', icon: asset('icons/ae.webp') },
  { name: 'CapCut', icon: asset('icons/capcut.webp') },
] as const
