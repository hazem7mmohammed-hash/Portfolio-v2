import { hasFinePointer, prefersReducedMotion } from '../../lib/env'

/** Every star on the page looks at the pointer and blinks now and then. One loop for all of them. */
const faces = new Set<SVGGElement>()
const pointer = { x: 0, y: 0, known: false }
let timer = 0
let blinkAt = 0

const REACH = 1.5

function look() {
  const now = performance.now()
  if (now > blinkAt + 130) blinkAt = now + 1800 + Math.random() * 3600
  const shut = now > blinkAt
  for (const eyes of faces) {
    const box = eyes.ownerSVGElement?.getBoundingClientRect()
    if (!box?.width || box.bottom < 0 || box.top > window.innerHeight) continue
    let x = Math.sin(now / 1900) * 0.7
    let y = 0.3 + Math.sin(now / 2700) * 0.3
    if (pointer.known) {
      const dx = pointer.x - (box.left + box.width / 2)
      const dy = pointer.y - (box.top + box.height / 2)
      const far = Math.hypot(dx, dy) || 1
      const pull = Math.min(1, far / 160)
      x = (dx / far) * pull
      y = (dy / far) * pull
    }
    const lid = shut ? 0.12 : 1
    eyes.setAttribute('transform', `translate(${(x * REACH).toFixed(2)} ${(y * REACH + 11.8 * (1 - lid)).toFixed(2)}) scale(1 ${lid})`)
  }
}

const onMove = (event: PointerEvent) => {
  if (event.pointerType !== 'mouse') return
  pointer.x = event.clientX
  pointer.y = event.clientY
  pointer.known = true
}

export function addFace(eyes: SVGGElement) {
  if (prefersReducedMotion()) return () => {}
  faces.add(eyes)
  if (!timer) {
    // A face does not need sixty looks a second.
    timer = window.setInterval(() => !document.hidden && look(), 40)
    if (hasFinePointer()) window.addEventListener('pointermove', onMove, { passive: true })
  }
  return () => {
    faces.delete(eyes)
    if (faces.size) return
    window.clearInterval(timer)
    timer = 0
    window.removeEventListener('pointermove', onMove)
  }
}
