/**
 * The red brush stroke from the hero (the one across Hazem's eyes), as a line
 * that can be painted along any path on a canvas.
 *
 * The stroke is a bundle of bristles running side by side. The middle ones
 * always touch the paper; the outer ones run dry in places and stop short of
 * the tip, which gives the ragged edge and the frayed end.
 */

export interface Point {
  x: number
  y: number
}

/** Evenly spaced samples along the path, with the normal at each one. */
export interface BrushPath {
  count: number
  length: number
  x: Float32Array
  y: Float32Array
  nx: Float32Array
  ny: Float32Array
}

const STEP = 7

/** A smooth curve through every point (centripetal Catmull-Rom, so tight turns never kink). */
export function curveThrough(points: Point[]): BrushPath {
  const dense: Point[] = []
  const at = (i: number) => points[Math.min(points.length - 1, Math.max(0, i))]
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    const gap = (a: Point, b: Point) => Math.max(1e-3, Math.sqrt(Math.hypot(b.x - a.x, b.y - a.y)))
    const [d1, d2, d3] = [gap(p0, p1), gap(p1, p2), gap(p2, p3)]
    const tangent = (k: 'x' | 'y') => {
      const m1 = p2[k] - p1[k] + d2 * ((p1[k] - p0[k]) / d1 - (p2[k] - p0[k]) / (d1 + d2))
      const m2 = p2[k] - p1[k] + d2 * ((p3[k] - p2[k]) / d3 - (p3[k] - p1[k]) / (d2 + d3))
      return [m1, m2]
    }
    const [mx1, mx2] = tangent('x')
    const [my1, my2] = tangent('y')
    const steps = Math.max(8, Math.ceil(Math.hypot(p2.x - p1.x, p2.y - p1.y) / 3))
    for (let s = 0; s < steps; s++) {
      const t = s / steps
      const [t2, t3] = [t * t, t * t * t]
      const [h1, h2, h3, h4] = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2]
      dense.push({ x: h1 * p1.x + h2 * mx1 + h3 * p2.x + h4 * mx2, y: h1 * p1.y + h2 * my1 + h3 * p2.y + h4 * my2 })
    }
  }
  dense.push(points[points.length - 1])

  // Walk the dense curve and drop a sample every STEP pixels.
  const xs: number[] = [dense[0].x]
  const ys: number[] = [dense[0].y]
  let carry = 0
  for (let i = 1; i < dense.length; i++) {
    const a = dense[i - 1]
    const b = dense[i]
    const length = Math.hypot(b.x - a.x, b.y - a.y)
    let along = STEP - carry
    while (along <= length) {
      xs.push(a.x + ((b.x - a.x) * along) / length)
      ys.push(a.y + ((b.y - a.y) * along) / length)
      along += STEP
    }
    carry = length - (along - STEP)
  }

  const count = xs.length
  const path: BrushPath = {
    count,
    length: (count - 1) * STEP,
    x: Float32Array.from(xs),
    y: Float32Array.from(ys),
    nx: new Float32Array(count),
    ny: new Float32Array(count),
  }
  for (let i = 0; i < count; i++) {
    const a = Math.max(0, i - 1)
    const b = Math.min(count - 1, i + 1)
    const dx = xs[b] - xs[a]
    const dy = ys[b] - ys[a]
    const length = Math.hypot(dx, dy) || 1
    path.nx[i] = -dy / length
    path.ny[i] = dx / length
  }
  return path
}

/** Deterministic, so the stroke looks the same on every visit. */
const random = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return value - Math.floor(value)
}

/** Smooth 1D noise, 0..1. */
const wobble = (x: number, seed: number) => {
  const i = Math.floor(x)
  const f = x - i
  const u = f * f * (3 - 2 * f)
  return random(i + seed * 57) * (1 - u) + random(i + 1 + seed * 57) * u
}

const BRISTLES = 17
const PAINT = ['#e10600', '#e10600', '#d00a06', '#ea1408', '#c40a07']

interface Bristle {
  /** Position across the stroke, -1..1. */
  offset: number
  colour: string
  /** How far short of the tip it stops, in samples. */
  lag: number
  lead: number
  touching: Uint8Array
}

interface Chunk {
  from: number
  to: number
  minX: number
  maxX: number
  lines: (Path2D | null)[]
}

const CHUNK = 26

export class BrushStroke {
  private bristles: Bristle[]
  private chunks: Chunk[] = []
  private path: BrushPath
  private width: Float32Array

  /** @param widthAt stroke width in px at each sample */
  constructor(path: BrushPath, widthAt: (index: number) => number) {
    this.path = path
    this.width = new Float32Array(path.count)
    for (let i = 0; i < path.count; i++) this.width[i] = widthAt(i) * (0.86 + 0.28 * wobble(i / 34, 3))

    this.bristles = Array.from({ length: BRISTLES }, (_, b) => {
      const offset = (b / (BRISTLES - 1)) * 2 - 1
      const edge = Math.abs(offset)
      const dryness = edge < 0.55 ? 0 : (edge - 0.55) * 1.25
      const touching = new Uint8Array(path.count)
      for (let i = 0; i < path.count; i++) {
        touching[i] = dryness === 0 || wobble(i / 9, b + 11) * 0.65 + wobble(i / 41, b + 29) * 0.35 > dryness ? 1 : 0
      }
      return {
        offset,
        colour: PAINT[Math.floor(random(b + 5) * PAINT.length)],
        lag: Math.round(random(b + 71) * 7 + edge * 5),
        lead: Math.round(random(b + 131) * 3 + edge * 2),
        touching,
      }
    })

    for (let from = 0; from < path.count - 1; ) {
      const to = Math.min(path.count - 1, from + CHUNK)
      let minX = Infinity
      let maxX = -Infinity
      for (let i = from; i <= to; i++) {
        minX = Math.min(minX, path.x[i])
        maxX = Math.max(maxX, path.x[i])
      }
      this.chunks.push({ from, to, minX: minX - 40, maxX: maxX + 40, lines: this.bristles.map((b) => this.line(b, from, to)) })
      from = to
    }
  }

  private line(bristle: Bristle, from: number, to: number) {
    const { x, y, nx, ny, count } = this.path
    const start = Math.max(from, bristle.lead)
    if (start >= to) return null
    const line = new Path2D()
    let down = false
    for (let i = start; i <= Math.min(to, count - 1); i++) {
      if (!bristle.touching[i]) {
        down = false
        continue
      }
      const reach = bristle.offset * this.width[i] * 0.5
      const px = x[i] + nx[i] * reach
      const py = y[i] + ny[i] * reach
      if (down) line.lineTo(px, py)
      else line.moveTo(px, py)
      down = true
    }
    return line
  }

  /** Paints the stroke from its start to `head` (px along the path). */
  paint(ctx: CanvasRenderingContext2D, head: number, viewLeft: number, viewRight: number) {
    const tip = Math.min(this.path.count - 1, head / STEP)
    if (tip <= 1) return
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    for (const chunk of this.chunks) {
      if (chunk.from >= tip) break
      if (chunk.maxX < viewLeft || chunk.minX > viewRight) continue
      ctx.lineWidth = (this.width[chunk.from] / BRISTLES) * 1.9
      const done = chunk.to <= tip - 14
      this.bristles.forEach((bristle, b) => {
        const line = done ? chunk.lines[b] : this.line(bristle, chunk.from, Math.min(chunk.to, Math.floor(tip - bristle.lag)))
        if (!line) return
        ctx.strokeStyle = bristle.colour
        ctx.stroke(line)
      })
    }
  }
}
