import { useEffect, useRef } from 'react'
import { flushSync } from 'react-dom'
import { useLang } from '../../i18n'
import { prefersReducedMotion } from '../../lib/env'
import { depthRuns, measureDepth, rememberPlace as rememberRoom } from '../../lib/depth'
import { gsap } from '../../lib/gsap'
import './LangToggle.css'

/** Notes which section is in the middle of the screen, and how far through it; call the result to go back there. */
function rememberPlace() {
  if (depthRuns()) return rememberRoom()
  const sections = () => Array.from(document.querySelector('main')?.children ?? [])
  const middle = window.innerHeight / 2
  if (window.scrollY < 8) return () => window.scrollTo({ top: 0, behavior: 'instant' })
  const index = sections().findIndex((section) => section.getBoundingClientRect().bottom > middle)
  const box = sections()[index]?.getBoundingClientRect()
  const along = box ? (middle - box.top) / box.height : 0
  return () => {
    const now = sections()[index]?.getBoundingClientRect()
    if (now) window.scrollTo({ top: window.scrollY + now.top + now.height * along - middle, behavior: 'instant' })
  }
}

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve))

/**
 * Switches the language behind a wipe. The page's red line is drawn across the
 * screen the way you were reading, opens to cover everything, and is pulled
 * away the way you are about to read.
 */
export function LangToggle() {
  const { lang, copy, setLang } = useLang()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const wipeRef = useRef<HTMLDivElement>(null)
  const busy = useRef(false)

  // Scrolling down hides it, so it never sits on top of a clip; scrolling up brings it back.
  useEffect(() => {
    const button = buttonRef.current
    if (!button) return
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 6) return
      button.toggleAttribute('data-away', y > last && y > 80)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const change = async () => {
    const wipe = wipeRef.current
    if (busy.current || !wipe) return
    busy.current = true
    const next = lang === 'en' ? 'ar' : 'en'
    const swap = () => {
      const goBack = rememberPlace()
      flushSync(() => setLang(next))
      measureDepth(true)
      goBack()
    }

    try {
      if (prefersReducedMotion()) {
        swap()
        return
      }
      const word = wipe.firstElementChild as HTMLElement
      word.lang = next
      word.textContent = next === 'ar' ? 'العربية' : 'English'
      const [drawnFrom, leavesFrom] = next === 'ar' ? ['--right', '--right'] : ['--left', '--left']

      gsap.set(wipe, { '--open': 0, '--left': '0%', '--right': '0%', [drawnFrom]: '100%', visibility: 'visible' })
      await gsap
        .timeline()
        .to(wipe, { [drawnFrom]: '0%', duration: 0.38, ease: 'power2.inOut' })
        .to(wipe, { '--open': 1, duration: 0.46, ease: 'power3.inOut' })
        .fromTo(word, { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.4, ease: 'power3.out' }, '-=0.24')
      swap()
      // The new alphabet's font may still be on its way.
      await Promise.race([document.fonts.ready, new Promise((resolve) => window.setTimeout(resolve, 900))])
      await nextFrame()
      await nextFrame()
      await gsap
        .timeline({ delay: 0.12 })
        .to(wipe, { [leavesFrom]: '100%', duration: 0.62, ease: 'power3.inOut' })
        .set(wipe, { visibility: 'hidden' })
    } finally {
      busy.current = false
    }
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="lang-toggle"
        lang={lang === 'en' ? 'ar' : 'en'}
        onClick={() => void change()}
        aria-label={copy.langToggleLabel}
      >
        {copy.langToggle}
      </button>
      <div ref={wipeRef} className="lang-wipe" aria-hidden="true">
        <span />
      </div>
    </>
  )
}
