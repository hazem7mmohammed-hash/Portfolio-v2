import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

const Svg = ({ size = 18, children, ...rest }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
    {children}
  </svg>
)

const stroke = { stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export const STAR_PATH =
  'M12 0c.72 6.37 5.63 11.28 12 12-6.37.72-11.28 5.63-12 12-.72-6.37-5.63-11.28-12-12C6.37 11.28 11.28 6.37 12 0Z'

export const IconStar = (props: IconProps) => (
  <Svg {...props}>
    <path d={STAR_PATH} fill="currentColor" />
  </Svg>
)

export const IconArrow = (props: IconProps) => (
  <Svg {...props}>
    <path d="M5 12h14m-5-5 5 5-5 5" {...stroke} />
  </Svg>
)

export const IconUp = (props: IconProps) => (
  <Svg size={16} {...props}>
    <path d="m6 15 6-6 6 6" {...stroke} />
  </Svg>
)

export const IconPlay = (props: IconProps) => (
  <Svg size={20} {...props}>
    <path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" />
  </Svg>
)

export const IconClose = (props: IconProps) => (
  <Svg {...props}>
    <path d="M6 6l12 12M18 6 6 18" {...stroke} />
  </Svg>
)

export const IconFullscreen = (props: IconProps) => (
  <Svg size={15} {...props}>
    <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" {...stroke} />
  </Svg>
)

export const IconCheck = (props: IconProps) => (
  <Svg size={10} {...props}>
    <path d="m4.5 12.5 4.5 4.5 10-11" {...stroke} strokeWidth={2.6} />
  </Svg>
)

export const IconMail = (props: IconProps) => (
  <Svg {...props}>
    <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.5" />
  </Svg>
)

export const IconWhatsApp = (props: IconProps) => (
  <Svg {...props}>
    <path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.6-1.2A9 9 0 1 0 12 3Z" stroke="currentColor" strokeWidth="1.4" />
    <path
      d="M8.7 9.4c.2-.4.5-.4.8-.4h.5c.2 0 .4.1.5.4l.5 1.2c.1.3.1.5-.1.7l-.4.5c.5 1 1.3 1.8 2.3 2.3l.5-.4c.2-.2.4-.2.7-.1l1.2.5c.3.1.4.3.4.5v.5c0 .3-.1.6-.4.8-.4.3-1 .5-1.5.4-2.8-.5-5-2.8-5.4-5.6-.1-.5.1-1.1.4-1.4Z"
      fill="currentColor"
    />
  </Svg>
)

export const IconInstagram = (props: IconProps) => (
  <Svg {...props}>
    <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="17.4" cy="6.6" r="1" fill="currentColor" />
  </Svg>
)

export const IconLinkedIn = (props: IconProps) => (
  <Svg {...props}>
    <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="7.5" cy="8" r="1" fill="currentColor" />
    <path d="M7.5 11v6m4.5-6v6m0-3.5A3.5 3.5 0 0 1 15.5 10 3.5 3.5 0 0 1 18 13.5V17" stroke="currentColor" strokeWidth="1.4" />
  </Svg>
)

export const IconDocument = (props: IconProps) => (
  <Svg {...props}>
    <path d="M7 3h7l5 5v13H7z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M14 3v5h5M10 13h6M10 17h6" stroke="currentColor" strokeWidth="1.5" />
  </Svg>
)
