import { useEffect, useRef } from 'react'
import { useLang } from '../../i18n'
import { onCut, openAt, PORTAL_FROM, PORTAL_START, PORTAL_TO, roomAt, travelTo, watchDepth } from '../../lib/depth'
import type { Frame } from '../../lib/depth'
import { prefersReducedMotion } from '../../lib/env'
import { gsap } from '../../lib/gsap'
import { starPath } from './star'
import { StarFace } from './StarFace'
import './Mascot.css'

/** It comes back into view once you are through the star. */
const RETURNS = PORTAL_TO + 0.02
const SIZE = 48

interface Pose {
  x: number
  y: number
  size: number
}

const ease = (t: number) => t * t * (3 - 2 * t)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** The place a room keeps for the star: the first one that is laid out, or the one marked as current. */
function perchOf(index: number) {
  const places = Array.from(roomAt(index)?.track.querySelectorAll<HTMLElement>('[data-perch]') ?? []).filter((el) => el.offsetParent)
  return places.find((el) => el.closest('[data-perch-now]')) ?? places.find((el) => el.dataset.perch === 'lead') ?? places[0]
}

/**
 * Hazem's star, off the scrollbar and on its feet. In every room it waits at
 * the thing that matters there (`data-perch`): it leads the brush through the
 * showreel, sits by the titles, points at WhatsApp. When you move on it runs
 * ahead to the middle of the screen, opens into the portal you travel through
 * (drawn by lib/depth.ts), and overtakes you on the other side. Click it and it
 * takes you to the next room.
 */
export function Mascot() {
  const { lang } = useLang()
  const starRef = useRef<HTMLButtonElement>(null)
  const coverRef = useRef<SVGPathElement>(null)
  const frameRef = useRef<Frame | null>(null)

  useEffect(() => {
    const star = starRef.current
    const cover = coverRef.current
    if (!star || !cover || prefersReducedMotion()) return

    let raf = 0
    let last = 0
    let cutting = false
    let perch: HTMLElement | undefined
    let perchRoom = -1
    let lookedAt = 0
    const now: Pose = { x: -100, y: -100, size: SIZE }
    let tilt = 0
    let shown = true

    const spot = (room: number, time: number): Pose => {
      if (room !== perchRoom || time - lookedAt > 200 || !perch?.isConnected) {
        perch = perchOf(room)
        perchRoom = room
        lookedAt = time
      }
      const small = window.innerWidth < 900 ? 0.8 : 1
      if (!perch) return { x: window.innerWidth - 40, y: window.innerHeight * 0.5, size: SIZE * small }
      const box = perch.getBoundingClientRect()
      return { x: box.left + box.width / 2, y: box.top + box.height / 2, size: box.width > 8 ? box.width : SIZE * small }
    }

    const show = (on: boolean) => {
      if (on === shown) return
      shown = on
      star.style.visibility = on ? 'visible' : 'hidden'
    }

    const tick = (time: number) => {
      raf = requestAnimationFrame(tick)
      const frame = frameRef.current
      if (!frame) return
      const dt = last ? Math.min(0.05, (time - last) / 1000) : 1 / 60
      last = time
      const middle = { x: window.innerWidth / 2, y: (roomAt(frame.from)?.stage.clientHeight ?? window.innerHeight) / 2 }
      const q = frame.eased
      const moving = frame.from !== frame.to
      const before = { x: now.x, y: now.y }
      let turn = 0
      let heat = 0
      let rests = false

      // In the opening frame it still sits in its ring, and leaves with it.
      if (cutting || (frame.from === 0 && (!moving || q < RETURNS)) || (moving && q >= PORTAL_FROM && q < RETURNS)) {
        show(false)
        if (perch) perch.toggleAttribute('data-star', false)
        now.x = middle.x
        now.y = middle.y
        return
      }

      // Where the footage must stay clear, a stand-in behind it leads the way as soon as the room is in sight.
      const ahead = spot(frame.to, time)
      const standIn = (!moving || q >= RETURNS) && Boolean(perch?.firstElementChild)
      perch?.toggleAttribute('data-star', standIn)
      if (standIn) {
        show(false)
        now.x = ahead.x
        now.y = ahead.y
        return
      }

      if (!moving) {
        const to = ahead
        const leads = perch?.dataset.perch === 'lead'
        // It hurries after its place, and never stands quite still.
        const k = 1 - Math.exp(-dt * (leads ? 30 : 9))
        const bob = leads ? 0 : Math.sin(time / 620) * 2.5
        now.x += (to.x - now.x) * k
        now.y += (to.y + bob - now.y) * k
        now.size += (to.size - now.size) * k
        rests = true
      } else if (q < PORTAL_FROM) {
        const from = spot(frame.from, time)
        const t = ease(q / PORTAL_FROM)
        now.x = mix(from.x, middle.x, t)
        now.y = mix(from.y, middle.y, t) - Math.sin(t * Math.PI) * 70
        now.size = mix(from.size, PORTAL_START * 2, t)
        turn = -90 * (1 - t) * Math.min(1, t * 6)
        heat = t
      } else {
        const to = ahead
        const t = 1 - (1 - (q - RETURNS) / (1 - RETURNS)) ** 3
        const side = frame.to % 2 ? 1 : -1
        now.x = mix(middle.x + side * window.innerWidth * 0.66, to.x, t)
        now.y = mix(middle.y * 2.5, to.y, t) - Math.sin(t * Math.PI) * 60
        now.size = mix(520, to.size, Math.min(1, t * 1.02))
        turn = side * 160 * (1 - t)
      }

      show(true)

      // It leans into a move and stretches along it.
      const [vx, vy] = rests ? [now.x - before.x, now.y - before.y] : [0, 0]
      tilt += (Math.max(-24, Math.min(24, vx * 1.6)) - tilt) * 0.2
      const speed = Math.min(0.3, Math.hypot(vx, vy) * 0.012)
      const wave = rests ? Math.sin(time / 900) * 3 : 0
      star.style.transform =
        `translate(${now.x.toFixed(1)}px, ${now.y.toFixed(1)}px) rotate(${(turn + tilt + wave).toFixed(1)}deg)` +
        ` scale(${((now.size / SIZE) * (1 + speed)).toFixed(3)}, ${((now.size / SIZE) * (1 - speed)).toFixed(3)})`
      star.toggleAttribute('data-rests', rests)
      // It turns red on the way to becoming the portal.
      star.style.setProperty('--heat', `${Math.round(heat * 100)}%`)
    }

    const unwatch = watchDepth((frame) => {
      frameRef.current = frame
    })
    const wake = () => {
      cancelAnimationFrame(raf)
      last = 0
      if (!document.hidden) raf = requestAnimationFrame(tick)
    }
    document.addEventListener('visibilitychange', wake)
    wake()

    // A far jump: the star fills the screen, the page moves behind it, and it opens again.
    const release = onCut((jump) => {
      if (cutting) return
      const from = frameRef.current?.from === 0 ? { x: window.innerWidth / 2, y: window.innerHeight / 2, size: 40 } : { ...now }
      cutting = true
      const [w, h] = [window.innerWidth, window.innerHeight]
      const full = Math.pow(Math.pow(w / 2, 0.62) + Math.pow(h / 2, 0.62), 1 / 0.62) * 1.15
      const state = { outer: 0, inner: 0 }
      const draw = () => {
        const t = state.outer
        const x = mix(from.x, w / 2, Math.min(1, t * 1.6))
        const y = mix(from.y, h / 2, Math.min(1, t * 1.6))
        const size = (from.size / 2) * Math.pow(full / (from.size / 2), t)
        const hole = state.inner ? starPath(w / 2, h / 2, 30 * Math.pow(full / 30, state.inner), 90 * state.inner) : ''
        cover.setAttribute('d', starPath(x, y, size, 90 * t) + hole)
      }
      draw()
      gsap
        .timeline({
          onComplete: () => {
            cutting = false
            cover.setAttribute('d', '')
          },
        })
        .to(state, { outer: 1, duration: 0.55, ease: 'sine.in', onUpdate: draw })
        .call(jump)
        .to(state, { inner: 1, duration: 0.6, ease: 'sine.inOut', onUpdate: draw }, '+=0.12')
    })

    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', wake)
      unwatch()
      release()
    }
  }, [lang])

  const onward = () => {
    const frame = frameRef.current
    const next = frame && roomAt(frame.to + 1)
    if (next) travelTo(openAt(next.track))
  }

  return (
    <div className="mascot" aria-hidden="true">
      <button type="button" className="mascot__star" ref={starRef} tabIndex={-1} onClick={onward}>
        <svg viewBox="0 0 24 24" width={SIZE} height={SIZE}>
          <StarFace />
        </svg>
      </button>
      <svg className="mascot__cover">
        <path ref={coverRef} />
      </svg>
    </div>
  )
}
