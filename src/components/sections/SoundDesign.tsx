import { useEffect, useMemo, useRef, useState } from 'react'
import { SFX_EDITS } from '../../content/media'
import { SFX_WAVEFORMS } from '../../content/waveforms'
import { useLang } from '../../i18n'
import { prefersReducedMotion } from '../../lib/env'
import { observe } from '../../lib/observe'
import { IconPlay } from '../ui/icons'
import { SectionHeader } from '../ui/SectionHeader'
import { Clip } from '../video/Clip'
import { videoStore } from '../video/videoStore'
import './SoundDesign.css'

const seconds = (duration: string) => {
  const [m, s] = duration.split(':').map(Number)
  return m * 60 + s
}

/** The eye reads loudness on a curve, as the ear does. */
const loudness = (id: string) => (SFX_WAVEFORMS[id] ?? []).map((peak) => Math.max(0.03, Math.sqrt(peak)))

/**
 * Sound you can see. Each edit is a track with its own audio drawn on it, and
 * the one you pick runs at its real speed: the playhead crosses the sound
 * while the picture beside it swells with every hit.
 */
export function SoundDesign() {
  const { copy, lang } = useLang()
  const rootRef = useRef<HTMLDivElement>(null)
  const [picked, setPicked] = useState(0)
  const video = SFX_EDITS[picked]
  const title = video.title[lang]

  useEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion()) return
    const track = root.querySelector('[aria-pressed="true"]')
    const played = track?.querySelector('.sound__played')
    const head = track?.querySelector('.sound__head')
    const picture = root.querySelector('.video-tile')
    const glow = root.querySelector('.sound__glow')
    if (!played || !head || !picture || !glow) return

    const timing = { duration: seconds(SFX_EDITS[picked].duration) * 1000, iterations: Infinity }
    const hits = loudness(SFX_EDITS[picked].id)
    const running = [
      played.animate({ clipPath: ['inset(0 100% 0 0)', 'inset(0 0 0 0)'] }, timing),
      head.animate({ left: ['0%', '100%'] }, timing),
      picture.animate({ transform: hits.map((hit) => `scale(${(1 + hit * 0.035).toFixed(4)})`) }, timing),
      glow.animate({ opacity: hits.map((hit) => (hit * hit).toFixed(3)) }, timing),
    ]
    const unobserve = observe(root, (entry) => running.forEach((one) => (entry.isIntersecting ? one.play() : one.pause())))
    return () => {
      unobserve()
      running.forEach((one) => one.cancel())
    }
  }, [picked])

  return (
    <section id="sound" className="section" aria-labelledby="sound-title">
      <div className="shell">
        <SectionHeader id="sound-title" title={copy.sound.title} />
        <div className="sound" ref={rootRef}>
          <div className="sound__picture">
            <span className="sound__glow" aria-hidden="true" />
            <Clip key={video.id} video={video} title={title} />
          </div>

          <div className="sound__desk">
            <ol className="sound__tracks">
              {SFX_EDITS.map((edit, index) => (
                <li key={edit.id}>
                  <button type="button" className="sound__track" aria-pressed={index === picked} onClick={() => setPicked(index)}>
                    <span className="sound__name">
                      {edit.title[lang]} <span>{edit.duration}</span>
                    </span>
                    {/* Audio runs left to right in every language. */}
                    <span className="sound__wave" dir="ltr" aria-hidden="true">
                      <Wave id={edit.id} />
                      <span className="sound__played">
                        <Wave id={edit.id} />
                      </span>
                      <span className="sound__head" />
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <button type="button" className="sound__listen" onClick={() => videoStore.activate(video, title)}>
              <IconPlay size={22} />
              {copy.sound.listen}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

/** One bar per slice of the clip's audio, mirrored around the middle. */
function Wave({ id }: { id: string }) {
  const { bars, shape } = useMemo(() => {
    const peaks = loudness(id)
    return {
      bars: peaks.length,
      shape: peaks.map((peak, i) => `M${i + 0.18} ${50 - peak * 50}h.64v${peak * 100}h-.64z`).join(''),
    }
  }, [id])
  return (
    <svg viewBox={`0 0 ${bars} 100`} preserveAspectRatio="none">
      <path d={shape} fill="currentColor" />
    </svg>
  )
}
