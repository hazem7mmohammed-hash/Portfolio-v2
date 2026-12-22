import { useEffect, useRef, useState } from 'react'
import { SFX_EDITS } from '../../content/media'
import { SFX_WAVEFORMS } from '../../content/waveforms'
import { useLang } from '../../i18n'
import { prefersReducedMotion } from '../../lib/env'
import { observe } from '../../lib/observe'
import { IconVolume } from '../ui/icons'
import { SectionHeader } from '../ui/SectionHeader'
import { VideoTile } from '../video/VideoTile'
import { videoStore } from '../video/videoStore'
import './SoundDesign.css'

/** How fast the sound runs through the picture, in px per second, and how far apart its bars stand. */
const SPEED = 230
const PITCH = 21
const BAR = 11
/** Silence before the sound comes in and after it has gone, in seconds. */
const LEAD = 0.5

const seconds = (duration: string) => {
  const [m, s] = duration.split(':').map(Number)
  return m * 60 + s
}

/** The eye reads loudness on a curve, as the ear does. */
const LOUDNESS = SFX_EDITS.map((edit) => (SFX_WAVEFORMS[edit.id] ?? []).map((peak) => Math.sqrt(peak)))
const LENGTHS = SFX_EDITS.map((edit) => seconds(edit.duration))

/** How loud an edit is at a moment, between its measured peaks. */
const loudAt = (index: number, time: number) => {
  const peaks = LOUDNESS[index]
  const at = (time / LENGTHS[index]) * peaks.length - 0.5
  if (at < -0.5 || at > peaks.length - 0.5) return 0
  const low = Math.max(0, Math.floor(at))
  const high = Math.min(peaks.length - 1, low + 1)
  return peaks[low] + (peaks[high] - peaks[low]) * Math.max(0, at - low)
}

/**
 * Sound you can see. The clip is the playhead: its own audio, at its real
 * speed, runs through it from one edge of the screen to the other, waiting on
 * the right, red once it has been heard, and the picture jumps with every hit.
 */
export function SoundDesign() {
  const { copy, lang } = useLang()
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pictureRef = useRef<HTMLDivElement>(null)
  const [picked, setPicked] = useState(0)
  const video = SFX_EDITS[picked]

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    const picture = pictureRef.current
    const ctx = canvas?.getContext('2d')
    if (!root || !canvas || !picture || !ctx) return

    const length = LENGTHS[picked]
    const progress = root.querySelector<HTMLElement>('[aria-pressed="true"] .sound__line')
    let width = 0
    let height = 0
    let tallest = 0
    let frame = 0
    let last = 0
    let time = -LEAD
    let grown = 0
    let pulse = 0

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      const middle = width / 2
      const first = Math.ceil(((time * SPEED - middle) / PITCH))
      const end = Math.floor((time * SPEED + middle) / PITCH)
      for (let i = first; i <= end; i++) {
        const at = (i * PITCH) / SPEED
        const x = middle + i * PITCH - time * SPEED
        const inside = at >= 0 && at <= length
        const loud = inside ? Math.max(0.035, loudAt(picked, at)) : 0.012
        // Bars swell as they go through the picture.
        const near = Math.exp(-(((x - middle) / (height * 0.36)) ** 2))
        const tall = Math.max(BAR * (inside ? 1 : 0.5), loud * tallest * (0.82 + 0.18 * near) * grown)
        const far = Math.abs(x - middle) / middle
        ctx.globalAlpha = (inside ? 1 : 0.5) * (1 - 0.72 * far * far)
        ctx.fillStyle = x < middle ? '#e10600' : '#5d4a49'
        ctx.beginPath()
        ctx.roundRect(x - BAR / 2, (height - tall) / 2, BAR, tall, BAR / 2)
        ctx.fill()
      }
    }

    const still = prefersReducedMotion()

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      width = canvas.clientWidth
      height = canvas.clientHeight
      // Never taller than the picture, so nothing sticks out behind it.
      tallest = picture.offsetHeight * 0.96
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      if (still) {
        time = length * 0.5
        grown = 1
      }
      draw()
    })
    resize.observe(canvas)
    if (still) return () => resize.disconnect()

    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      time += dt
      grown += (1 - grown) * (1 - Math.exp(-dt * 7))
      const loud = loudAt(picked, time)
      // Jumps up on a hit, settles slowly.
      pulse += (loud - pulse) * (1 - Math.exp(-dt * (loud > pulse ? 26 : 7)))
      picture.style.scale = (1 + pulse * 0.075).toFixed(4)
      picture.style.setProperty('--hit', (pulse * pulse).toFixed(3))
      if (progress) progress.style.scale = `${Math.min(1, Math.max(0, time / length)).toFixed(4)} 1`
      draw()
      if (time > length + LEAD) {
        frame = 0
        setPicked((now) => (now + 1) % SFX_EDITS.length)
        return
      }
      frame = requestAnimationFrame(tick)
    }

    const unobserve = observe(canvas, (entry) => {
      cancelAnimationFrame(frame)
      last = 0
      if (entry.isIntersecting) frame = requestAnimationFrame(tick)
    })
    return () => {
      cancelAnimationFrame(frame)
      unobserve()
      resize.disconnect()
      if (progress) progress.style.scale = ''
    }
  }, [picked])

  return (
    <section id="sound" className="section sound" ref={rootRef} aria-labelledby="sound-title">
      <div className="shell">
        <SectionHeader id="sound-title" title={copy.sound.title} />
      </div>

      <div className="sound__stage">
        <canvas className="sound__tape" ref={canvasRef} aria-hidden="true" />
        <div className="sound__picture" ref={pictureRef}>
          <VideoTile key={video.id} video={video} title={video.title[lang]} />
        </div>
      </div>

      <div className="shell sound__desk">
        <ol className="sound__tracks">
          {SFX_EDITS.map((edit, index) => (
            <li key={edit.id}>
              <button type="button" className="sound__track" aria-pressed={index === picked} onClick={() => setPicked(index)}>
                <span className="sound__rail">
                  <span className="sound__line" />
                </span>
                <span className="sound__name">{edit.title[lang]}</span>
                <span className="sound__time">{edit.duration}</span>
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="sound__listen" onClick={() => videoStore.open(video)}>
          <IconVolume size={26} />
          {copy.sound.listen}
        </button>
      </div>
    </section>
  )
}
