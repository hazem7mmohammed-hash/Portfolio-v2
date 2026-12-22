import { useCallback, useEffect, useRef, useState } from 'react'
import { SFX_EDITS } from '../../content/media'
import { asset } from '../../content/types'
import { SFX_WAVEFORMS } from '../../content/waveforms'
import { useLang } from '../../i18n'
import type { Travel } from '../../lib/depth'
import { prefersReducedMotion } from '../../lib/env'
import { Depth } from '../depth/Depth'
import { PIECES } from '../studio/pieces'
import { IconVolume } from '../ui/icons'
import { SectionHeader } from '../ui/SectionHeader'
import { VideoTile } from '../video/VideoTile'
import { videoStore } from '../video/videoStore'
import './SoundDesign.css'

/** Silence before the sound comes in and after it has gone, in seconds. */
const LEAD = 0.45
/** A new ring leaves the speakers this often while there is sound, and lives this long. */
const RING_EVERY = 0.085
const RING_LIFE = 1.15
/** The middle of the big cone in the speaker's picture (parts of it), and its half width. */
const CONE = { x: 0.41, y: 0.647, r: 0.33 }

const seconds = (duration: string) => {
  const [m, s] = duration.split(':').map(Number)
  return m * 60 + s
}

/** The eye reads loudness on a curve, as the ear does. */
const LOUDNESS = SFX_EDITS.map((edit) => (SFX_WAVEFORMS[edit.id] ?? []).map((peak) => Math.sqrt(peak)))
const LENGTHS = SFX_EDITS.map((edit) => seconds(edit.duration))

/** The whole sound of an edit as one shape: a bar per measured peak, in a box of 72 by 20. */
const SHAPES = LOUDNESS.map((peaks) =>
  peaks
    .map((peak, i) => {
      const tall = Math.max(0.9, peak * 19)
      return `M${i + 0.2} ${(10 - tall / 2).toFixed(2)}h.6v${tall.toFixed(2)}h-.6z`
    })
    .join(''),
)

/** How loud an edit is at a moment, between its measured peaks. */
const loudAt = (index: number, time: number) => {
  const peaks = LOUDNESS[index]
  const at = (time / LENGTHS[index]) * peaks.length - 0.5
  if (at < -0.5 || at > peaks.length - 0.5) return 0
  const low = Math.max(0, Math.floor(at))
  const high = Math.min(peaks.length - 1, low + 1)
  return peaks[low] + (peaks[high] - peaks[low]) * Math.max(0, at - low)
}

interface Ring {
  age: number
  loud: number
}

/**
 * A mix room: the clip between two studio monitors, the way sound is really
 * judged. The clip's own audio drives everything, at its real speed: the cones
 * push, rings of sound leave them, and the picture jumps with every hit. Under
 * it, all of each edit's sound at a glance, turning red as it plays.
 */
export function SoundDesign() {
  const { copy, lang } = useLang()
  const roomRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pictureRef = useRef<HTMLDivElement>(null)
  const tracksRef = useRef<HTMLOListElement>(null)
  const [picked, setPicked] = useState(0)
  const [here, setHere] = useState(false)
  const video = SFX_EDITS[picked]
  const total = SFX_EDITS.length

  const passed = useRef(0)
  const onTravel = useCallback(
    ({ enter, hold, exit }: Travel) => {
      const inside = enter > 0.8 && exit < 0.2
      setHere(inside)
      // Scrolling on brings up the next edit, scrolling back the one before.
      const now = Math.min(total - 1, Math.floor(hold * total))
      if (now === passed.current) return
      const by = now - passed.current
      passed.current = now
      if (inside) setPicked((edit) => (((edit + by) % total) + total) % total)
    },
    [total],
  )

  useEffect(() => {
    const room = roomRef.current
    const canvas = canvasRef.current
    const picture = pictureRef.current
    const ctx = canvas?.getContext('2d')
    if (!room || !canvas || !picture || !ctx || !here || prefersReducedMotion()) return

    const played = tracksRef.current?.querySelector<SVGElement>('[aria-pressed="true"] .sound__played')
    const speakers = Array.from(room.querySelectorAll<HTMLElement>('.sound__speaker'))
    const cones = Array.from(room.querySelectorAll<HTMLElement>('.sound__cone'))
    const length = LENGTHS[picked]
    let sources: Array<{ x: number; y: number; r: number }> = []
    let width = 0
    let height = 0

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(1.5, window.devicePixelRatio || 1)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      sources = speakers.map((speaker) => {
        const mirrored = speaker.dataset.side === 'left'
        return {
          x: speaker.offsetLeft + speaker.offsetWidth * (mirrored ? 1 - CONE.x : CONE.x) - canvas.offsetLeft,
          y: speaker.offsetTop + speaker.offsetHeight * CONE.y - canvas.offsetTop,
          r: speaker.offsetWidth * CONE.r,
        }
      })
    })
    resize.observe(canvas)

    const rings: Ring[] = []
    let frame = 0
    let last = 0
    let time = -LEAD
    let pulse = 0
    let sinceRing = 0

    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      time += dt
      sinceRing += dt
      const loud = loudAt(picked, time)
      // Jumps up on a hit, settles slowly: how a meter moves, and a cone.
      pulse += (loud - pulse) * (1 - Math.exp(-dt * (loud > pulse ? 30 : 8)))
      if (loud > 0.16 && sinceRing > RING_EVERY) {
        rings.push({ age: 0, loud })
        sinceRing = 0
      }

      ctx.clearRect(0, 0, width, height)
      const reach = Math.max(width * 0.34, height * 0.6)
      ctx.strokeStyle = '#ff2a14'
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i]
        ring.age += dt
        const t = ring.age / RING_LIFE
        if (t >= 1) {
          rings.splice(i, 1)
          continue
        }
        ctx.globalAlpha = Math.min(1, ring.loud * ring.loud * (1 - t) ** 1.5 * 1.25)
        ctx.lineWidth = 2 + ring.loud * 18 * (1 - t)
        for (const { x, y, r } of sources) {
          const radius = r * 0.9 + (1 - (1 - t) ** 1.5) * reach
          ctx.beginPath()
          ctx.ellipse(x, y, radius * 0.94, radius, 0, 0, Math.PI * 2)
          ctx.stroke()
        }
      }

      const push = pulse * pulse
      for (const cone of cones) cone.style.scale = (1 + push * 0.11).toFixed(4)
      for (const speaker of speakers) speaker.style.scale = (1 + push * 0.018).toFixed(4)
      picture.style.scale = (1 + pulse * 0.05).toFixed(4)
      if (played) played.style.clipPath = `inset(0 ${(100 - Math.min(1, Math.max(0, time / length)) * 100).toFixed(2)}% 0 0)`
      if (time > length + LEAD) {
        setPicked((edit) => (edit + 1) % total)
        return
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      ctx.clearRect(0, 0, width, height)
      if (played) played.style.clipPath = ''
    }
  }, [picked, here, total])

  const speaker = (side: 'left' | 'right') => (
    <div className="sound__speaker" data-side={side} aria-hidden="true">
      <img src={asset('studio/speaker.webp')} width={PIECES.speaker.px[0]} height={PIECES.speaker.px[1]} alt="" fetchPriority="low" decoding="async" draggable={false} />
      <img className="sound__cone" src={asset('studio/speaker.webp')} alt="" fetchPriority="low" decoding="async" draggable={false} />
    </div>
  )

  return (
    <Depth id="sound" className="sound" labelledBy="sound-title" hold={1.5} onTravel={onTravel}>
      <div className="shell">
        <SectionHeader id="sound-title" title={copy.sound.title} />
      </div>

      <div className="sound__room" ref={roomRef}>
        <canvas className="sound__waves" ref={canvasRef} aria-hidden="true" />
        {speaker('left')}
        {speaker('right')}
        <div className="sound__picture" ref={pictureRef}>
          {SFX_EDITS.map((edit, index) => (
            // The one before has passed you, the one after is still on its way.
            <div
              key={edit.id}
              className="sound__clip"
              data-place={index === picked ? 'here' : index === (picked + 1) % total ? 'ahead' : 'past'}
              inert={index !== picked}
            >
              <VideoTile video={edit} title={edit.title[lang]} />
            </div>
          ))}
        </div>
      </div>

      <div className="shell sound__desk">
        <ol className="sound__tracks" ref={tracksRef} dir="ltr">
          {SFX_EDITS.map((edit, index) => (
            <li key={edit.id}>
              <button type="button" className="sound__track" aria-pressed={index === picked} aria-label={edit.title[lang]} onClick={() => setPicked(index)}>
                <svg viewBox="0 0 72 20" preserveAspectRatio="none" aria-hidden="true">
                  <path className="sound__shape" d={SHAPES[index]} />
                  <path className="sound__played" d={SHAPES[index]} />
                </svg>
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="sound__listen" onClick={() => videoStore.open(video)}>
          <IconVolume size={26} />
          {copy.sound.listen}
        </button>
      </div>
    </Depth>
  )
}
