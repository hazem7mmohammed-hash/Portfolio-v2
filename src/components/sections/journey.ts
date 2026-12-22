import { BrushStroke, curveThrough } from '../../lib/brush'
import type { Point } from '../../lib/brush'

export interface Box {
  left: number
  top: number
  width: number
  height: number
}

export interface Journey {
  stroke: BrushStroke
  /** How far the sideways track travels, in px. */
  distance: number
  /** Where the brush is (px along the stroke) at a given progress, 0..1. */
  headAt: (progress: number) => number
  /** The point that far along the stroke. */
  pointAt: (length: number) => Point
  /** Distance along the stroke at which it meets each card. */
  arrivals: number[]
}

const TABLE = 500

/**
 * Plans the showreel's path from where the cards actually sit, so it fits any
 * screen: one unbroken stroke that underlines the title, then visits every
 * video in turn, with one loop on the way, and runs on out of the frame.
 */
export function planJourney(title: Box, cards: Box[], view: { width: number; height: number }): Journey {
  const last = cards[cards.length - 1]
  const distance = Math.max(0, last.left + last.width / 2 - view.width / 2)
  const u = view.height / 100

  const enter = (card: Box, level: number): Point => ({ x: card.left - 1.5 * u, y: card.top + card.height * level })
  const middle = (card: Box, level: number): Point => ({ x: card.left + card.width / 2, y: card.top + card.height * level })
  const leave = (card: Box, level: number): Point => ({ x: card.left + card.width + 1.5 * u, y: card.top + card.height * level })

  const [a, b, c, d, e, f] = cards
  const underline = title.top + title.height
  // The loop is thrown in the open space above the third card.
  const loop = { x: c.left + c.width * 0.62, y: c.top - 19 * u, r: 8.5 * u }

  const points: Point[] = [
    { x: title.left - 0.6 * u, y: underline + 5.4 * u },
    { x: title.left + title.width * 0.5, y: underline + 4.2 * u },
    { x: title.left + title.width * 0.94, y: underline + 2.6 * u },
    // On a phone the first still hangs under the title, so the stroke drops in from above.
    ...(a.left < title.left + title.width
      ? [{ x: a.left + a.width * 0.86, y: a.top + a.height * 0.12 }, middle(a, 0.5), { x: a.left + a.width * 0.7, y: a.top + a.height * 0.8 }]
      : [{ x: (title.left + title.width + a.left) / 2 + 2 * u, y: underline + 9 * u }, enter(a, 0.78), middle(a, 0.86)]),
    leave(a, 0.7),
    enter(b, 0.9),
    middle(b, 0.7),
    leave(b, 0.56),
    ...[75, 35, -5, -45, -90, -135, -180, -215].map((angle) => ({
      x: loop.x + loop.r * 1.12 * Math.cos((angle * Math.PI) / 180),
      y: loop.y + loop.r * Math.sin((angle * Math.PI) / 180),
    })),
    middle(c, 0.3),
    leave(c, 0.56),
    enter(d, 0.8),
    middle(d, 0.72),
    leave(d, 0.42),
    { x: (d.left + d.width + e.left) / 2 + 3 * u, y: e.top - 9 * u },
    enter(e, 0.16),
    middle(e, 0.34),
    leave(e, 0.44),
    enter(f, 0.62),
    middle(f, 0.74),
    leave(f, 0.66),
    { x: distance + view.width * 0.86, y: view.height * 0.7 },
    { x: distance + view.width + 6 * u, y: view.height * 0.56 },
  ]
  const path = curveThrough(points)

  const base = Math.max(11, 2.3 * u)
  const titleEnd = title.left + title.width
  // Heaviest under the title, then it settles.
  const widthAt = (index: number) => {
    const past = (path.x[index] - titleEnd * 0.8) / (titleEnd * 0.5)
    return base * (1.45 - 0.45 * Math.min(1, Math.max(0, past)))
  }
  const stroke = new BrushStroke(path, widthAt)
  const step = path.length / (path.count - 1)

  // The brush stays about this far across the screen while the track moves under it.
  const lead = view.width < 900 ? 0.84 : 0.66

  // Progress -> brush position. The brush keeps its place on screen; smoothing
  // the table lets it take its time around the loop instead of jumping it.
  const raw = new Float32Array(TABLE + 1)
  let index = 0
  for (let i = 0; i <= TABLE; i++) {
    const target = (i / TABLE) * distance + view.width * lead
    while (index < path.count - 1 && path.x[index] < target) index++
    raw[i] = index * step
  }
  raw[TABLE] = path.length
  const table = new Float32Array(TABLE + 1)
  const reach = 30
  for (let i = 0; i <= TABLE; i++) {
    let sum = 0
    let weight = 0
    for (let k = -reach; k <= reach; k++) {
      const w = reach + 1 - Math.abs(k)
      sum += raw[Math.min(TABLE, Math.max(0, i + k))] * w
      weight += w
    }
    table[i] = sum / weight
  }
  // The last stretch runs on to the very end of the stroke.
  for (let i = Math.floor(TABLE * 0.93); i <= TABLE; i++) {
    const t = (i - TABLE * 0.93) / (TABLE * 0.07)
    table[i] = Math.max(table[i], table[Math.floor(TABLE * 0.93)] + (path.length - table[Math.floor(TABLE * 0.93)]) * t)
  }

  const arrivals = cards.map((card) => {
    for (let i = 0; i < path.count; i++) {
      const x = (path.x[i] - card.left) / card.width
      const y = (path.y[i] - card.top) / card.height
      if (x > 0.3 && x < 1 && y > 0 && y < 1) return i * step
    }
    return path.length
  })

  return {
    stroke,
    distance,
    headAt: (progress) => {
      const at = Math.min(1, Math.max(0, progress)) * TABLE
      const i = Math.min(TABLE - 1, Math.floor(at))
      return table[i] + (table[i + 1] - table[i]) * (at - i)
    },
    pointAt: (length) => {
      const i = Math.min(path.count - 1, Math.max(0, Math.round(length / step)))
      return { x: path.x[i], y: path.y[i] }
    },
    arrivals,
  }
}
