import { useEffect, useRef } from 'react'
import { ARABIC_WORDS } from '../../content/arabicWords'
import { hasFinePointer, prefersReducedMotion } from '../../lib/env'
import './WarpWord.css'

/** How much wider the word gets under the pointer, and how much taller. */
const WIDER = 1.15
const TALLER = 0.1
/** Curves are cut in pieces so that they bend smoothly. */
const CUTS = 3
const TABLE = 160

type Step = { letter: string; at: number[] }

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Reads the outline and cuts every line and curve into short curves. */
function read(d: string): Step[] {
  const steps: Step[] = []
  let [x, y] = [0, 0]
  for (const [, letter, numbers] of d.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    const n = numbers.trim() ? numbers.trim().split(/\s+/).map(Number) : []
    if (letter === 'M' || letter === 'Z') steps.push({ letter, at: n })
    else {
      let curve = letter === 'C' ? n : [lerp(x, n[0], 1 / 3), lerp(y, n[1], 1 / 3), lerp(x, n[0], 2 / 3), lerp(y, n[1], 2 / 3), n[0], n[1]]
      for (let left = CUTS; left > 1; left--) {
        // De Casteljau: the first 1/left of the curve, and what is left of it.
        const t = 1 / left
        const [ax, ay, bx, by, cx, cy] = curve
        const [px, py, qx, qy, rx, ry] = [lerp(x, ax, t), lerp(y, ay, t), lerp(ax, bx, t), lerp(ay, by, t), lerp(bx, cx, t), lerp(by, cy, t)]
        const [sx, sy, ux, uy] = [lerp(px, qx, t), lerp(py, qy, t), lerp(qx, rx, t), lerp(qy, ry, t)]
        const [mx, my] = [lerp(sx, ux, t), lerp(sy, uy, t)]
        steps.push({ letter: 'C', at: [px, py, sx, sy, mx, my] })
        ;[x, y] = [mx, my]
        curve = [ux, uy, rx, ry, cx, cy]
      }
      steps.push({ letter: 'C', at: curve })
    }
    if (n.length) [x, y] = n.slice(-2)
  }
  return steps
}

interface WarpWordProps {
  word: keyof typeof ARABIC_WORDS
  /** How far it may be stretched upwards, and how much room (px) the text around it needs. */
  tallest: number
  clear: number
}

/**
 * A giant Arabic word that does what the English one does: it spans the screen
 * and grows wide under the pointer while the rest makes room. Its letters are
 * joined, so they cannot be stretched one by one; instead the whole outline is
 * drawn out where the pointer is, joins and all, the way a calligrapher
 * lengthens a word (kashida). Only while it moves; it stops once it has settled.
 */
export function WarpWord({ word, tallest, clear }: WarpWordProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const { box, d } = ARABIC_WORDS[word]
  const [left, top, right, bottom] = box
  const width = right - left
  const height = bottom - top

  useEffect(() => {
    const svg = svgRef.current
    const path = pathRef.current
    const room = svg?.closest<HTMLElement>('.hero, .certs__stage')
    if (!svg || !path || !room) return

    const fit = () => {
      const scale = svg.clientWidth / width
      const tall = Math.min(tallest, Math.max(0.7, (room.clientHeight - clear) / (height * scale)))
      svg.style.height = `${(height * scale * tall).toFixed(1)}px`
    }
    const resize = new ResizeObserver(fit)
    resize.observe(room)
    fit()
    if (!hasFinePointer() || prefersReducedMotion()) return () => resize.disconnect()

    const steps = read(d)
    const shift = new Float32Array(TABLE + 1)
    const rise = new Float32Array(TABLE + 1)
    const pointer = { x: 0.5, strength: 0 }
    const drawn = { x: 0.5, strength: 0 }
    let raf = 0
    let last = 0

    const at = (table: Float32Array, x: number) => {
      const i = Math.min(TABLE - 0.001, Math.max(0, ((x - left) / width) * TABLE))
      const k = Math.floor(i)
      return table[k] + (table[k + 1] - table[k]) * (i - k)
    }

    const draw = () => {
      // How wide each slice of the word becomes; together they still span the screen.
      let sum = 0
      const near = (i: number) => Math.exp(-(((i / TABLE - drawn.x) / 0.105) ** 2)) * drawn.strength
      for (let i = 0; i <= TABLE; i++) {
        shift[i] = sum
        rise[i] = near(i)
        sum += 1 + WIDER * near(i + 0.5)
      }
      const whole = shift[TABLE]
      for (let i = 0; i <= TABLE; i++) shift[i] = left + (shift[i] / whole) * width
      let out = ''
      for (const { letter, at: n } of steps) {
        out += letter
        for (let i = 0; i < n.length; i += 2) {
          out += `${at(shift, n[i]).toFixed(1)} ${(n[i + 1] * (1 + TALLER * at(rise, n[i]))).toFixed(1)} `
        }
      }
      path.setAttribute('d', out)
    }

    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
      last = now
      const k = 1 - Math.exp(-dt * 7)
      drawn.x += (pointer.x - drawn.x) * k
      drawn.strength += (pointer.strength - drawn.strength) * k
      const moving = Math.abs(pointer.x - drawn.x) > 0.0006 || Math.abs(pointer.strength - drawn.strength) > 0.003
      draw()
      raf = moving ? requestAnimationFrame(tick) : 0
      if (!raf) last = 0
    }
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const { left: x, top: y, width: w, height: h } = svg.getBoundingClientRect()
      // The first time it opens where the pointer is, instead of running there.
      const to = (event.clientX - x) / w
      if (drawn.strength < 0.02) drawn.x = to
      pointer.x = to
      const away = Math.max(0, Math.abs(event.clientY - (y + h / 2)) - h / 2) / window.innerHeight
      pointer.strength = Math.max(0, 1 - away / 0.5)
      wake()
    }
    const onLeave = () => {
      pointer.strength = 0
      wake()
    }
    room.addEventListener('pointermove', onMove, { passive: true })
    room.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      resize.disconnect()
      room.removeEventListener('pointermove', onMove)
      room.removeEventListener('pointerleave', onLeave)
    }
  }, [d, left, width, height, tallest, clear])

  return (
    <svg className="warp-word" ref={svgRef} viewBox={`${left} ${top} ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        {/* Lit by the fire in the middle: the ends of the word are almost out. */}
        <linearGradient id={`${word}-light`}>
          <stop offset="0" stopColor="#6e0905" />
          <stop offset="0.5" stopColor="#ff2a12" />
          <stop offset="1" stopColor="#6e0905" />
        </linearGradient>
      </defs>
      <path ref={pathRef} d={d} fill={`url(#${word}-light)`} />
    </svg>
  )
}
