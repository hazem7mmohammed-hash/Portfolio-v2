import { HugeiconsIcon } from '@hugeicons/react'
import type { HugeiconsIconProps, IconSvgElement } from '@hugeicons/react'
import {
  ArrowRight02Icon,
  Cancel01Icon,
  Copy01Icon,
  File02Icon,
  InstagramIcon,
  Linkedin01Icon,
  Mail01Icon,
  MagicWand01Icon,
  MapsIcon,
  PackageDelivered01Icon,
  PlayIcon,
  ScissorIcon,
  SearchFocusIcon,
  Tick02Icon,
  VolumeHighIcon,
  WhatsappIcon,
  ZoomInAreaIcon,
} from '@hugeicons/core-free-icons'

/** The four-pointed star: Hazem's mark, in the hero's ring, the scrollbar and the browser tab. */
export const STAR_PATH =
  'M12 0c.72 6.37 5.63 11.28 12 12-6.37.72-11.28 5.63-12 12-.72-6.37-5.63-11.28-12-12C6.37 11.28 11.28 6.37 12 0Z'

type IconProps = Omit<HugeiconsIconProps, 'icon'>

/** Every icon on the site comes from Hugeicons' free set, drawn with the same line. */
const icon = (glyph: IconSvgElement, defaults: IconProps = {}) =>
  function Icon(props: IconProps) {
    return <HugeiconsIcon icon={glyph} size={20} strokeWidth={1.8} aria-hidden="true" {...defaults} {...props} />
  }

export const IconArrow = icon(ArrowRight02Icon, { className: 'icon-arrow' })
export const IconPlay = icon(PlayIcon, { className: 'icon-solid' })
export const IconVolume = icon(VolumeHighIcon)
export const IconClose = icon(Cancel01Icon)
export const IconZoom = icon(ZoomInAreaIcon)
export const IconCopy = icon(Copy01Icon)
export const IconCheck = icon(Tick02Icon)

export const IconWhatsApp = icon(WhatsappIcon)
export const IconMail = icon(Mail01Icon)
export const IconInstagram = icon(InstagramIcon)
export const IconLinkedIn = icon(Linkedin01Icon)
export const IconDocument = icon(File02Icon)

export const IconDiscover = icon(SearchFocusIcon)
export const IconPlan = icon(MapsIcon)
export const IconEdit = icon(ScissorIcon)
export const IconRefine = icon(MagicWand01Icon)
export const IconDeliver = icon(PackageDelivered01Icon)
