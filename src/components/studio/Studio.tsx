import { useEffect, useRef } from 'react'
import { STUDIO } from '../../content/profile'
import { watchDepth } from '../../lib/depth'
import { prefersReducedMotion } from '../../lib/env'
import { Prop, SoftProp } from './Prop'
import './Studio.css'

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

const LAMP: [number, number, number] = [0.5, 0.5, 3]
const TOP: [number, number] = [0.5, 0]

/**
 * The film studio behind the whole site. The opening frame looks into it in
 * focus; from there on the camera walks through it, a little out of focus so
 * the work stays in front, past the things that belong to each room.
 *
 * The empty room is two copies of one picture: the one you are in grows past
 * you while the next, mirrored, waits behind it. That way the walk never ends.
 */
export function Studio() {
  const sharpRef = useRef<HTMLDivElement>(null)
  const softRef = useRef<HTMLDivElement>(null)
  const wallsRef = useRef<Array<HTMLImageElement | null>>([])

  useEffect(() => {
    const sharp = sharpRef.current
    const soft = softRef.current
    const walls = wallsRef.current
    if (!sharp || !soft) return

    if (prefersReducedMotion()) {
      const onScroll = () => {
        sharp.style.visibility = window.scrollY < window.innerHeight * 0.6 ? 'visible' : 'hidden'
      }
      onScroll()
      window.addEventListener('scroll', onScroll, { passive: true })
      return () => window.removeEventListener('scroll', onScroll)
    }

    const wall = sharp.querySelector<HTMLElement>('.studio__room')
    return watchDepth(({ from, to, eased, hold }) => {
      const moving = from !== to
      const opening = from === 0
      const inFocus = opening && eased < 0.8
      sharp.style.visibility = inFocus ? 'visible' : 'hidden'
      // Fades in while the portal's dark still covers the screen.
      soft.style.visibility = opening && eased < 0.55 ? 'hidden' : 'visible'
      if (inFocus && wall) wall.style.transform = `scale(${(1 + eased * 0.16).toFixed(4)})`
      const here = walls[from % 2]
      const next = walls[(from + 1) % 2]
      if (here) {
        here.style.zIndex = '1'
        here.style.transform = `scale(${((1.02 + hold * 0.06) * (moving ? 1 + eased * 0.9 : 1)).toFixed(4)})`
        here.style.opacity = moving ? (1 - smooth(0.12, 0.8, eased)).toFixed(3) : '1'
      }
      if (next) {
        next.style.zIndex = '0'
        next.style.transform = `scale(${moving ? (1 + eased * 0.02).toFixed(4) : '1'})`
        next.style.opacity = moving ? '1' : '0'
      }
    })
  }, [])

  return (
    <div className="studio">
      <div className="studio__view" ref={softRef}>
        <div className="studio-frame">
          {[0, 1].map((side) => (
            <img
              key={side}
              ref={(el) => {
                wallsRef.current[side] = el
              }}
              className={`studio__wall${side ? ' studio__wall--mirrored' : ''}`}
              src={STUDIO.soft}
              width={1000}
              height={563}
              alt=""
              decoding="async"
              draggable={false}
            />
          ))}
          {/* Color grading: the desk where it happens. */}
          <SoftProp room={1} name="desk" x={0.13} y={0.8} w={0.27} z={4.6} manner="leans" />
          <SoftProp room={1} name="lamp" x={0.98} y={0.58} w={0.16} z={4} flip manner="turns" hinge={[0.5, 0.4]} glow={[0.5, 0.22, 1.8]} />
          {/* The showreel: a set, lit and ready. */}
          <SoftProp room={2} name="camera" x={0.94} y={0.72} w={0.26} z={4} manner="turns" hinge={[0.5, 0.3]} />
          <SoftProp room={2} name="hanging" x={0.1} y={0.16} w={0.09} z={6} manner="swings" hinge={TOP} glow={LAMP} />
          {/* Full videos: reels. */}
          <SoftProp room={3} name="reel" x={0.03} y={0.3} w={0.2} z={3.4} manner="spins" hinge={[0.5, 0.5]} />
          <SoftProp room={3} name="reel" x={0.96} y={0.74} w={0.13} z={5} manner="spins" hinge={[0.5, 0.5]} />
          <SoftProp room={4} name="clapper" x={0.09} y={0.82} w={0.2} z={3.4} manner="turns" />
          <SoftProp room={4} name="hanging" x={0.2} y={0.12} w={0.08} z={6} manner="swings" hinge={TOP} glow={LAMP} />
          {/* Sketches: on set. */}
          <SoftProp room={5} name="camera" x={0.07} y={0.78} w={0.22} z={4} flip manner="turns" hinge={[0.5, 0.3]} />
          <SoftProp room={5} name="hanging" x={0.93} y={0.14} w={0.09} z={5} manner="swings" hinge={TOP} glow={LAMP} />
          <SoftProp room={6} name="mic" x={0.05} y={0.3} w={0.12} z={3.4} manner="swings" hinge={TOP} />
          <SoftProp room={7} name="lamp" x={0.04} y={0.6} w={0.2} z={3.8} manner="turns" hinge={[0.5, 0.4]} glow={[0.5, 0.22, 1.8]} />
          <SoftProp room={7} name="lamp" x={0.97} y={0.56} w={0.15} z={4.8} flip manner="turns" hinge={[0.5, 0.4]} glow={[0.5, 0.22, 1.8]} />
          <SoftProp room={8} name="chair" x={0.14} y={0.76} w={0.13} z={4.4} manner="leans" />
          <SoftProp room={8} name="hanging" x={0.32} y={0.1} w={0.08} z={6} manner="swings" hinge={TOP} glow={LAMP} />
          <SoftProp room={9} name="case" x={0.92} y={0.86} w={0.18} z={3.8} manner="leans" />
          <SoftProp room={9} name="hanging" x={0.07} y={0.14} w={0.1} z={5} manner="swings" hinge={TOP} glow={LAMP} />
        </div>
      </div>

      <div className="studio__view studio__view--sharp" ref={sharpRef}>
        <div className="studio-frame">
          <img
            className="studio__room"
            src={STUDIO.room}
            srcSet={STUDIO.roomSet}
            sizes="max(106vw, 189vh)"
            width={2000}
            height={1125}
            fetchPriority="high"
            decoding="async"
            draggable={false}
            alt=""
          />
          <Prop name="hanging-c" manner="swings" hinge={TOP} glow={LAMP} />
          <Prop name="far-lamp" manner="turns" hinge={[0.5, 0.2]} glow={[0.5, 0.09, 2.6]} />
          <Prop name="hanging-b" manner="swings" hinge={TOP} glow={LAMP} />
          <Prop name="chair" manner="leans" />
          <Prop name="desk" manner="leans" glow={[0.42, 0.24, 0.9]} />
          <Prop name="hanging-a" manner="swings" hinge={TOP} glow={LAMP} />
          <span className="studio__fire" />
        </div>
      </div>
    </div>
  )
}
