import { SHOWREELS, drivePlayerUrl } from '../../content/media'

const KEEP_MS = 15_000

let warmed = false

/**
 * Loads Drive's player once, out of sight. It is several megabytes of code
 * that every video shares: with it in the browser's cache, the first video a
 * visitor opens starts as quickly as the next ones.
 */
export function warmDrive() {
  if (warmed) return
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  if (connection?.saveData || connection?.effectiveType?.includes('2g')) return
  warmed = true

  const frame = document.createElement('iframe')
  frame.src = drivePlayerUrl(SHOWREELS[0].driveId, false)
  frame.title = ''
  frame.tabIndex = -1
  frame.setAttribute('aria-hidden', 'true')
  frame.style.cssText =
    'position:fixed;top:0;left:0;width:560px;height:996px;border:0;visibility:hidden;pointer-events:none;z-index:-1'
  document.body.append(frame)
  window.setTimeout(() => frame.remove(), KEEP_MS)
}
