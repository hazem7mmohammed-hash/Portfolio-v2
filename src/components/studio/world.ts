import { watchDepth } from '../../lib/depth'
import type { Frame } from '../../lib/depth'
import { hasFinePointer, prefersReducedMotion } from '../../lib/env'

/**
 * Moves everything that stands in the studio. Each thing has its own place in
 * the room and its own distance from the lens, so when the camera walks or the
 * mouse looks around they slide apart like real objects, and each one answers
 * the pointer in its own way: lamps turn to it and light up, hanging lamps swing
 * when it brushes past, the camera pans after it.
 */

export type Manner = 'turns' | 'swings' | 'leans' | 'spins'

export interface Thing {
  el: HTMLElement
  /** Its light, if it has one. */
  glow: HTMLElement | null
  /** The middle of it and the point it hinges on, in parts of the frame. */
  x: number
  y: number
  pivot: [number, number]
  /** Metres from the lens. */
  z: number
  manner: Manner
  /** 0 for the opening studio; otherwise the room it belongs to. */
  room: number
}

/** The camera walks this far from one room to the next, in metres, and looks at this point of the frame. */
const WALK = 7
const OPENING_WALK = 1.7
const LOOK: [number, number] = [0.5, 0.66]
/** How far a thing one metre away slides when you look all the way to one side, in px. */
const SLIDE = 120

interface Moving extends Thing {
  angle: number
  speed: number
  near: number
  turnX: number
  turnY: number
  visible: boolean
}

const things = new Set<Moving>()
let frame: Frame = { from: 0, to: 0, passage: 0, eased: 0, hold: 0 }
let raf = 0
let last = 0
let unwatch: (() => void) | null = null
const mouse = { x: 0, y: 0, vx: 0, known: false }
const lean = { x: 0, y: 0, toX: 0, toY: 0 }

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** The picture covers the screen: its size and corner in px. The same sums as .studio-frame in Studio.css. */
function picture() {
  const w = window.innerWidth
  const h = window.innerHeight
  const width = Math.max(w, (h * 16) / 9) * 1.06
  const height = (width * 9) / 16
  return { width, height, left: (w - width) / 2, top: (h - height) * (w < 900 ? 0.5 : 0.62) }
}

/** How far away a thing is now, and how much of it the haze lets through. */
function distanceOf(thing: Moving) {
  const { from, to, eased, hold } = frame
  if (thing.room === 0) {
    if (from > 0) return { z: 0, seen: 0 }
    return { z: thing.z - (to > 0 ? eased * OPENING_WALK : 0), seen: to > 0 && eased > 0.8 ? 0 : 1 }
  }
  const moving = from !== to
  let z = -1
  if (thing.room === from) z = thing.z - hold * 0.7 - (moving ? eased * WALK : 0)
  else if (moving && thing.room === to) z = thing.z + (1 - eased) * WALK
  if (z < 0.45) return { z: 0, seen: 0 }
  const clearing = from === 0 ? smooth(0.62, 0.95, eased) : 1
  return { z, seen: smooth(0.45, 1.3, z) * (1 - smooth(thing.z + WALK * 0.35, thing.z + WALK * 0.95, z)) * clearing }
}

function tick(now: number) {
  raf = requestAnimationFrame(tick)
  const dt = last ? Math.min(0.04, (now - last) / 1000) : 1 / 60
  last = now
  const t = now / 1000
  lean.x += (lean.toX - lean.x) * (1 - Math.exp(-dt * 4))
  lean.y += (lean.toY - lean.y) * (1 - Math.exp(-dt * 4))
  const push = mouse.vx
  mouse.vx *= Math.exp(-dt * 8)
  const sway = mouse.known ? 0.14 : 0.3
  const viewX = lean.x + Math.sin(t * 0.33) * sway
  const viewY = lean.y + Math.sin(t * 0.47 + 1) * sway * 0.5
  const pic = picture()

  let index = 0
  for (const thing of things) {
    index++
    const { z, seen } = distanceOf(thing)
    const visible = seen > 0.01
    if (visible !== thing.visible) {
      thing.visible = visible
      thing.el.style.visibility = visible ? 'visible' : 'hidden'
    }
    if (!visible) continue

    const zoom = thing.z / z
    const slide = SLIDE / z
    const px = (LOOK[0] + (thing.pivot[0] - LOOK[0]) * zoom - thing.pivot[0]) * pic.width - viewX * slide
    const py = (LOOK[1] + (thing.pivot[1] - LOOK[1]) * zoom - thing.pivot[1]) * pic.height - viewY * slide * 0.5

    // Where it is on the screen, and how close the pointer has come.
    const cx = pic.left + (LOOK[0] + (thing.x - LOOK[0]) * zoom) * pic.width
    const cy = pic.top + (LOOK[1] + (thing.y - LOOK[1]) * zoom) * pic.height
    const dx = mouse.x - cx
    const dy = mouse.y - cy
    const near = mouse.known ? Math.exp(-(dx * dx + dy * dy) / (2 * (pic.width * 0.13) ** 2)) : 0
    const follow = 1 - Math.exp(-dt * 6)
    thing.near += (near - thing.near) * follow

    let spin = 0
    if (thing.manner === 'swings') {
      // A pendulum: the pointer pushes it as it goes by, and it swings itself out.
      thing.speed += (-26 * thing.angle - 1.1 * thing.speed + push * near * 1.5) * dt
      thing.angle = Math.max(-34, Math.min(34, thing.angle + thing.speed * dt))
      spin = thing.angle + Math.sin(t * 0.8 + index) * 1.2
    } else if (thing.manner === 'spins') {
      thing.angle += (10 + thing.near * 160) * dt
      spin = thing.angle % 360
    }
    const reach = mouse.known ? 0.35 + 0.65 * thing.near : 0
    const most = thing.manner === 'turns' ? 24 : 9
    const toY = Math.max(-1, Math.min(1, dx / (pic.width * 0.3))) * most * reach
    const toX = Math.max(-1, Math.min(1, -dy / (pic.height * 0.4))) * most * 0.6 * reach
    thing.turnY += (toY - thing.turnY) * follow
    thing.turnX += (toX - thing.turnX) * follow

    const lift = thing.manner === 'leans' ? thing.near : 0
    thing.el.style.transform =
      `translate3d(${px.toFixed(1)}px, ${(py - lift * 7).toFixed(1)}px, 0) scale(${(zoom * (1 + lift * 0.025)).toFixed(4)})` +
      ` perspective(900px) rotateX(${thing.turnX.toFixed(2)}deg) rotateY(${thing.turnY.toFixed(2)}deg) rotate(${spin.toFixed(2)}deg)`
    if (thing.room) thing.el.style.opacity = seen.toFixed(3)
    if (thing.glow) thing.glow.style.opacity = (0.3 + 0.12 * Math.sin(t * 1.7 + index * 2.1) + 0.85 * thing.near).toFixed(3)
  }
}

const onMove = (event: PointerEvent) => {
  if (event.pointerType !== 'mouse') return
  if (mouse.known) mouse.vx += (event.clientX - mouse.x) * 6
  mouse.vx = Math.max(-1400, Math.min(1400, mouse.vx))
  mouse.x = event.clientX
  mouse.y = event.clientY
  mouse.known = true
  lean.toX = (event.clientX / window.innerWidth) * 2 - 1
  lean.toY = (event.clientY / window.innerHeight) * 2 - 1
}
const onVisibility = () => {
  cancelAnimationFrame(raf)
  last = 0
  raf = document.hidden ? 0 : requestAnimationFrame(tick)
}

/** Puts a thing in the studio. Without motion it stays where it was photographed. */
export function addThing(thing: Thing) {
  if (prefersReducedMotion()) return () => {}
  const moving: Moving = { ...thing, angle: 0, speed: 0, near: 0, turnX: 0, turnY: 0, visible: true }
  things.add(moving)
  if (things.size === 1) {
    unwatch = watchDepth((now) => {
      frame = now
    })
    if (hasFinePointer()) window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    onVisibility()
  }
  return () => {
    things.delete(moving)
    if (things.size) return
    unwatch?.()
    cancelAnimationFrame(raf)
    window.removeEventListener('pointermove', onMove)
    document.removeEventListener('visibilitychange', onVisibility)
  }
}
