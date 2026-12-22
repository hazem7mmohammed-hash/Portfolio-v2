import { starPath } from '../components/mascot/star'
import { hasFinePointer, prefersReducedMotion } from './env'
import { gsap } from './gsap'

/**
 * Scrolling moves the camera forward, not the page up.
 *
 * Every section is a room. Its stage is stuck to the screen, so nothing ever
 * slides: a room arrives from far away, stays while you look around (its hold),
 * then passes the camera while the next one is already on its way. The way from
 * one room to the next is a passage. If you stop halfway, the camera walks on
 * to the end of it by itself.
 *
 * One loop drives all rooms from one smoothed scroll position. Without motion
 * (or before this runs) the sections are an ordinary page.
 */

/** Where one room is: how far it has arrived, how much of it you have seen, how far it has passed. All 0..1. */
export interface Travel {
  enter: number
  hold: number
  exit: number
}

/** Where the camera is. Between rooms `passage` runs 0..1; inside a room `from` and `to` are the same. */
export interface Frame {
  from: number
  to: number
  /** Linear, like the scroll. */
  passage: number
  /** The same with a soft start and end: what everything moves by. */
  eased: number
  /** How much of the room you are in has gone by, 0..1. */
  hold: number
}

export interface Room {
  track: HTMLElement
  stage: HTMLElement
  body: HTMLElement
  /** The red star the room comes out of. */
  portal: SVGSVGElement | null
  /** How long the room holds, in screens, or measured by the room itself in px. */
  hold: () => number | string
  /** The room moves itself on the way out (the opening frame has its own portal). */
  leaves: boolean
  /** Its red fills the screen before it arrives: it has less far to come. */
  floods: boolean
  onTravel: (travel: Travel) => void
}

interface Placed extends Room {
  openAt: number
  length: number
  overflow: number
  /** What was last written, so nothing is written twice. */
  shown: string
}

/** Mascot size when it turns into the portal, and the sizes the star needs to clear the screen's corners. */
export const PORTAL_FROM = 0.2
export const PORTAL_TO = 0.7
export const PORTAL_START = 74

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

const rooms: Placed[] = []
const watchers = new Set<(frame: Frame) => void>()

let running = false
let screen = 0
let passage = 0
let at = 0
let raf = 0
let last = 0
let settleTimer = 0
let heading = 1
let touching = false
let glide: gsap.core.Tween | null = null
let relayout = 0
/** The measurements the page is laid out for. */
let laidOut = ''
let current: Frame = { from: 0, to: 0, passage: 0, eased: 0, hold: 0 }

/** Runs alongside the camera. Called once right away. */
export function watchDepth(watcher: (frame: Frame) => void) {
  watchers.add(watcher)
  watcher(current)
  return () => {
    watchers.delete(watcher)
  }
}

export const depthRuns = () => running
export const roomAt = (index: number): Room | undefined => rooms[index]

/** The scroll position at which a section stands right in front of you. */
export function openAt(section: HTMLElement) {
  const room = rooms.find((candidate) => candidate.track === section)
  return running && room ? room.openAt : section.getBoundingClientRect().top + window.scrollY
}

/* ---------- Layout ---------- */

function layout() {
  relayout = 0
  if (!rooms.length) return
  const height = rooms[0].stage.clientHeight
  const sizes = rooms.map((room) => {
    // Taller than the screen (small phones): the room pans while it holds.
    const overflow = Math.max(0, room.body.offsetHeight - room.stage.clientHeight)
    const wanted = room.hold()
    const length = typeof wanted === 'string' ? parseFloat(wanted) : wanted * height
    return { overflow, length: Math.round(Math.max(length, overflow * 1.2)) }
  })
  const measured = JSON.stringify([height, sizes])
  // A phone's address bar came or went: nothing moved, so a swipe is not interrupted.
  if (measured === laidOut) {
    rooms.forEach((room) => {
      room.shown = ''
    })
    render()
    return
  }
  laidOut = measured
  const place = rememberPlace()
  screen = height
  passage = Math.round(screen * (hasFinePointer() ? 1.15 : 0.9))
  let open = 0
  rooms.forEach((room, index) => {
    const isLast = index === rooms.length - 1
    Object.assign(room, sizes[index])
    room.openAt = open
    // A screen of slack on both sides: a fast scroll never catches a stage while it is loose.
    // Except at the end, where the page has to stop with the last room.
    const before = index ? screen + passage : 0
    const after = isLast ? 0 : index === rooms.length - 2 ? passage : passage + screen
    // The last one ends with the largest the screen gets: its place is in reach with or without an address bar.
    room.track.style.height = isLast ? `calc(${before + room.length}px + 100lvh)` : `${screen + before + room.length + after}px`
    room.track.style.marginTop = index ? `${-(passage + (isLast ? 2 : 3) * screen)}px` : ''
    room.track.style.scrollMarginTop = `${-before}px`
    room.shown = ''
    open += room.length + passage
  })
  place()
  at = window.scrollY
  render()
}

const requestLayout = () => {
  if (!relayout) relayout = requestAnimationFrame(layout)
}

/** Notes which room you are in and how far through it; call the result to go back there. */
export function rememberPlace() {
  const y = window.scrollY
  if (!running || y < 8 || !passage) return () => {}
  let index = 0
  rooms.forEach((room, i) => {
    if (y >= room.openAt - passage / 2) index = i
  })
  const room = rooms[index]
  if (!room) return () => {}
  const past = y - room.openAt
  const inside = room.length > 0 ? clamp(past / room.length) : 0
  const outside = (past < 0 ? past : Math.max(0, past - room.length)) / passage
  return () => {
    const now = rooms[index]
    if (now) window.scrollTo({ top: now.openAt + inside * now.length + outside * passage, behavior: 'instant' })
  }
}

/* ---------- The camera ---------- */

function frameAt(y: number): Frame {
  for (let i = 0; i < rooms.length; i++) {
    const room = rooms[i]
    const end = room.openAt + room.length
    if (y <= end || i === rooms.length - 1) {
      return { from: i, to: i, passage: 0, eased: 0, hold: room.length ? clamp((y - room.openAt) / room.length) : 0 }
    }
    if (y < end + passage) {
      const p = (y - end) / passage
      return { from: i, to: i + 1, passage: p, eased: p * 0.35 + smooth(0, 1, p) * 0.65, hold: 1 }
    }
  }
  return current
}

function render() {
  const frame = frameAt(at)
  current = frame
  const moving = frame.from !== frame.to
  rooms.forEach((room, index) => {
    const leaving = moving && index === frame.from
    const arriving = moving && index === frame.to
    const here = !moving && index === frame.from
    const q = frame.eased
    let opacity = here ? 1 : 0
    let scale = 1
    if (arriving) {
      scale = 1 / (1 + (room.floods ? 0.5 : 2.4) * (1 - q))
      opacity = smooth(0.5, 0.86, q)
    } else if (leaving) {
      if (room.leaves) opacity = 1
      else {
        scale = 1 / (1 - 0.66 * q)
        opacity = 1 - smooth(0.04, 0.4, q)
      }
    }
    const hold = here ? frame.hold : leaving || index < frame.from ? 1 : 0
    const pan = room.overflow * hold
    // The next room is drawn while nothing moves yet, so it does not hold up the way there.
    const waits = !moving && index === frame.from + 1
    const shown = waits ? 'waits' : opacity <= 0 && !arriving ? 'none' : `${scale.toFixed(4)}|${opacity.toFixed(3)}|${pan.toFixed(1)}`
    if (shown !== room.shown) {
      room.shown = shown
      const style = room.body.style
      if (waits || shown === 'none') {
        style.opacity = waits ? '0.001' : '0'
        style.transform = ''
        style.willChange = waits ? 'transform, opacity' : ''
        room.track.removeAttribute('data-here')
      } else {
        style.opacity = opacity >= 1 ? '' : Math.max(0.001, opacity).toFixed(3)
        // Its own layer only while it moves: at rest the text is drawn sharp.
        style.willChange = scale === 1 && !pan ? '' : 'transform, opacity'
        style.transformOrigin = `50% ${(screen / 2 + pan).toFixed(1)}px`
        style.transform = scale === 1 && !pan ? '' : `translate3d(0, ${(-pan).toFixed(1)}px, 0) scale(${scale.toFixed(4)})`
        room.track.toggleAttribute('data-here', opacity > 0.6)
      }
      drawPortal(room, arriving && !rooms[frame.from].leaves ? q : -1, index <= frame.from)
      room.onTravel({ enter: arriving ? q : index <= frame.from ? 1 : 0, hold, exit: leaving ? q : index < frame.from ? 1 : 0 })
    } else if (here || leaving) {
      room.onTravel({ enter: 1, hold, exit: leaving ? q : 0 })
    }
  })
  watchers.forEach((watcher) => watcher(frame))
}

/** The star opens in the middle of the screen until you are through it. */
function drawPortal(room: Room, q: number, reached: boolean) {
  const portal = room.portal
  if (!portal) return
  const t = (q - PORTAL_FROM) / (PORTAL_TO - PORTAL_FROM)
  const on = t > 0 && t < 1.06
  portal.style.visibility = on ? 'visible' : 'hidden'
  room.track.toggleAttribute('data-inside', reached || t >= 1)
  if (!on) return
  const width = window.innerWidth
  // Its sides curve inwards: it has to be this large to clear the corners.
  const full = Math.pow(Math.pow(width / 2, 0.62) + Math.pow(screen / 2, 0.62), 1 / 0.62) * 1.12
  const outer = PORTAL_START * Math.pow(full / PORTAL_START, t)
  const inner = outer * 0.9 * smooth(0.02, 0.5, t)
  const turn = 90 * smooth(0, 1, t)
  const [band, hole] = Array.from(portal.children) as SVGPathElement[]
  const edge = starPath(width / 2, screen / 2, outer, turn)
  const opening = hole ? starPath(width / 2, screen / 2, inner, turn) : ''
  band.setAttribute('d', edge + opening)
  if (hole) {
    hole.setAttribute('d', opening)
    // Dark while it is small, so the room behind it does not show; clear once you are inside.
    hole.style.fillOpacity = (1 - smooth(0.62, 1, t)).toFixed(3)
  }
}

function tick(now: number) {
  const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
  last = now
  const target = window.scrollY
  const gap = target - at
  // Far jumps (a drag on the scrollbar, a restored position) are cuts, not flights.
  if (Math.abs(gap) > screen * 2.4 || Math.abs(gap) < 0.4) at = target
  else at += gap * (1 - Math.exp(-dt * (touching ? 26 : 13)))
  render()
  raf = at === target ? 0 : requestAnimationFrame(tick)
  if (!raf) last = 0
}

const wake = () => {
  if (!raf) raf = requestAnimationFrame(tick)
}

/* ---------- Settling ---------- */

/** Nobody is left standing in a doorway. */
function settle() {
  settleTimer = 0
  if (touching) return
  if (glide?.isActive() || document.querySelector('.scrollbar[data-dragging]')) {
    settleTimer = window.setTimeout(settle, 170)
    return
  }
  const y = window.scrollY
  const frame = frameAt(y)
  if (frame.from === frame.to) return
  const start = rooms[frame.from].openAt + rooms[frame.from].length
  const forward = heading > 0 ? frame.passage > 0.1 : frame.passage > 0.9
  const left = forward ? 1 - frame.passage : frame.passage
  walk(forward ? start + passage : start, 0.45 + left * 1.05)
}

function walk(to: number, duration: number) {
  glide?.kill()
  glide = gsap.to(window, {
    scrollTo: { y: to, autoKill: true, onAutoKill: () => glide?.kill() },
    duration,
    ease: 'sine.inOut',
    overwrite: true,
  })
}

let lastY = 0
const onScroll = () => {
  const y = window.scrollY
  if (Math.abs(y - lastY) > 1) heading = y > lastY ? 1 : -1
  lastY = y
  wake()
  window.clearTimeout(settleTimer)
  settleTimer = window.setTimeout(settle, 170)
}

/* ---------- Going somewhere ---------- */

type Cut = (jump: () => void) => void
let cut: Cut | null = null

/** The mascot covers far jumps: it fills the screen, the page moves, it opens again. */
export function onCut(handler: Cut) {
  cut = handler
  return () => {
    cut = null
  }
}

/** Takes the visitor to a scroll position: through the passage if it is the next room, with a cut if it is further. */
export function travelTo(y: number) {
  const target = Math.round(y)
  if (!running) {
    window.scrollTo({ top: target, behavior: 'smooth' })
    return
  }
  const distance = Math.abs(target - window.scrollY)
  if (distance > passage * 2.1 && cut) {
    glide?.kill()
    cut(() => {
      window.scrollTo({ top: target, behavior: 'instant' })
      at = window.scrollY
      render()
    })
  } else walk(target, clamp(distance / passage, 0.4, 1.5) * 1.35)
}

const onLink = (event: MouseEvent) => {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey) return
  const link = (event.target as Element).closest?.('a[href^="#"]')
  const section = link && document.getElementById(link.getAttribute('href')!.slice(1))
  if (!section) return
  event.preventDefault()
  travelTo(openAt(section))
}

/** Tabbing into a room that is not here yet brings it here. */
const onFocus = (event: FocusEvent) => {
  const target = event.target as HTMLElement
  const room = rooms.find((candidate) => candidate.track.contains(target))
  if (!room || room.track.hasAttribute('data-here') || !target.matches(':focus-visible')) return
  window.scrollTo({ top: room.openAt, behavior: 'instant' })
}

const onTouchStart = () => {
  touching = true
  glide?.kill()
}
const onTouchEnd = (event: TouchEvent) => {
  touching = event.touches.length > 0
  window.clearTimeout(settleTimer)
  settleTimer = window.setTimeout(settle, 220)
}

const resized = new ResizeObserver(requestLayout)

function start() {
  running = true
  document.documentElement.dataset.depth = ''
  lastY = window.scrollY
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('touchstart', onTouchStart, { passive: true })
  window.addEventListener('touchend', onTouchEnd, { passive: true })
  window.addEventListener('touchcancel', onTouchEnd, { passive: true })
  document.addEventListener('click', onLink)
  document.addEventListener('focusin', onFocus)
}

function stop() {
  running = false
  delete document.documentElement.dataset.depth
  cancelAnimationFrame(raf)
  cancelAnimationFrame(relayout)
  window.clearTimeout(settleTimer)
  glide?.kill()
  raf = relayout = 0
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('touchstart', onTouchStart)
  window.removeEventListener('touchend', onTouchEnd)
  window.removeEventListener('touchcancel', onTouchEnd)
  document.removeEventListener('click', onLink)
  document.removeEventListener('focusin', onFocus)
}

/** Adds a room. Rooms keep the order they have on the page. */
export function addRoom(room: Room) {
  if (prefersReducedMotion()) return () => {}
  if (!running) start()
  const placed: Placed = { ...room, openAt: 0, length: 0, overflow: 0, shown: '' }
  rooms.push(placed)
  rooms.sort((a, b) => (a.track.compareDocumentPosition(b.track) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
  laidOut = ''
  resized.observe(room.body)
  resized.observe(room.stage)
  requestLayout()
  return () => {
    laidOut = ''
    rooms.splice(rooms.indexOf(placed), 1)
    resized.unobserve(room.body)
    resized.unobserve(room.stage)
    room.track.removeAttribute('style')
    room.body.removeAttribute('style')
    if (!rooms.length) stop()
    else requestLayout()
  }
}

/** Lays the rooms out again: at once when `now`, otherwise with the next frame. */
export const measureDepth = (now = false) => {
  if (!running) return
  if (!now) {
    requestLayout()
    return
  }
  cancelAnimationFrame(relayout)
  layout()
}
