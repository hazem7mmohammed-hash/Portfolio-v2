/** Hazem's four-pointed star with a little more body: room for a face, and a shape to travel through. 24 units wide. */
export const STAR = 'M12 0C14.2 6.1 17.9 9.8 24 12C17.9 14.2 14.2 17.9 12 24C9.8 17.9 6.1 14.2 0 12C6.1 9.8 9.8 6.1 12 0Z'

/** One quarter of its outline around its middle, tip to tip, for a star of size 1. */
const QUARTER = [2.2 / 12, -5.9 / 12, 5.9 / 12, -2.2 / 12, 1, 0]

/** The same star drawn at any size and angle, so it stays sharp however large it gets. */
export function starPath(x: number, y: number, size: number, degrees: number) {
  const point = (px: number, py: number, angle: number) => {
    const [c, s] = [Math.cos(angle), Math.sin(angle)]
    return `${(x + (px * c - py * s) * size).toFixed(1)} ${(y + (px * s + py * c) * size).toFixed(1)}`
  }
  const start = (degrees * Math.PI) / 180
  let d = `M${point(0, -1, start)}`
  for (let k = 0; k < 4; k++) {
    const angle = start + (k * Math.PI) / 2
    const [a, b, c, e, f, g] = QUARTER
    d += `C${point(a, b, angle)} ${point(c, e, angle)} ${point(f, g, angle)}`
  }
  return `${d}Z`
}
