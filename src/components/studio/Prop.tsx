import { useLayoutEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { asset } from '../../content/types'
import { PIECES, SOFT_PIECES } from './pieces'
import { addThing } from './world'
import type { Manner } from './world'

const place = (x: number, y: number, w: number, h: number): CSSProperties => ({
  left: `${(x - w / 2) * 100}%`,
  top: `${(y - h / 2) * 100}%`,
  width: `${w * 100}%`,
  height: `${h * 100}%`,
})

interface Shape {
  manner: Manner
  /** What it hinges on, in parts of its own picture. */
  hinge?: [number, number]
  /** Where its light is, in parts of its own picture, and how wide it falls. */
  glow?: [number, number, number]
}

/** A sharp piece of the opening studio, exactly where the render had it. */
export function Prop({ name, manner, hinge = [0.5, 1], glow }: Shape & { name: keyof typeof PIECES }) {
  const { x, y, w, h, z, px } = PIECES[name]
  return <Piece src={asset(`studio/${name}.webp`)} px={px} box={[x, y, w, h]} z={z} room={0} manner={manner} hinge={hinge} glow={glow} />
}

/**
 * Something you pass further down the page, a little out of focus. `x` and `y`
 * are where it stands in the frame while its room holds, `w` how wide it is there.
 */
export function SoftProp({
  name,
  room,
  x,
  y,
  w,
  z,
  flip,
  manner,
  hinge = [0.5, 1],
  glow,
}: Shape & { name: keyof typeof SOFT_PIECES; room: number; x: number; y: number; w: number; z: number; flip?: boolean }) {
  const px = SOFT_PIECES[name]
  const h = ((w * px[1]) / px[0]) * (16 / 9)
  return (
    <Piece src={asset(`studio/${name}-soft.webp`)} px={px} box={[x, y, w, h]} z={z} room={room} flip={flip} manner={manner} hinge={hinge} glow={glow} />
  )
}

function Piece({
  src,
  px,
  box,
  z,
  room,
  flip,
  manner,
  hinge = [0.5, 1],
  glow,
}: Shape & { src: string; px: readonly [number, number]; box: [number, number, number, number]; z: number; room: number; flip?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLSpanElement>(null)
  const [x, y, w, h] = box
  const [hx, hy] = hinge

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    return addThing({ el, glow: glowRef.current, x, y, z, room, manner, pivot: [x + (hx - 0.5) * w, y + (hy - 0.5) * h] })
  }, [x, y, w, h, z, room, manner, hx, hy])

  return (
    <div
      className="studio-piece"
      ref={ref}
      data-room={room || undefined}
      style={{ ...place(x, y, w, h), transformOrigin: `${hx * 100}% ${hy * 100}%` }}
    >
      <img src={src} width={px[0]} height={px[1]} alt="" decoding="async" draggable={false} style={flip ? { scale: '-1 1' } : undefined} />
      {glow && (
        <span
          className="studio-piece__glow"
          ref={glowRef}
          style={{ left: `${(flip ? 1 - glow[0] : glow[0]) * 100}%`, top: `${glow[1] * 100}%`, width: `${glow[2] * 100}%` }}
        />
      )}
    </div>
  )
}
