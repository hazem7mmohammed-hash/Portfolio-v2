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
    src: asset('portrait-960.webp'),
    srcSet: `${asset('portrait-540.webp')} 760w, ${asset('portrait-960.webp')} 1280w`,
  },
  certificates: {
    src: asset('portrait-cert-960.webp'),
    srcSet: `${asset('portrait-cert-540.webp')} 760w, ${asset('portrait-cert-960.webp')} 1280w`,
  },
} as const

export const TOOLS = [
  { name: 'Adobe Premiere Pro', icon: asset('icons/pr.webp') },
  { name: 'Adobe After Effects', icon: asset('icons/ae.webp') },
  { name: 'CapCut', icon: asset('icons/capcut.webp') },
] as const
