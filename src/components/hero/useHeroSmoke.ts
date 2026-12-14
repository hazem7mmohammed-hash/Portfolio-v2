import { useEffect } from 'react'
import type { RefObject } from 'react'
import { startFogLayer } from '../fog/fogLayer'
import { heroSmokeFragment } from '../fog/fogShader'
import { hasFinePointer } from '../../lib/env'

/** Scroll-driven input, tweened by the hero's ScrollTrigger timeline. */
export interface SmokeState {
  swell: number
}

/** Layout offset of `el` inside `ancestor`, ignoring transforms (parallax, GSAP). */
function offsetTopWithin(el: HTMLElement, ancestor: HTMLElement) {
  let top = 0
  let node: HTMLElement | null = el
  while (node && node !== ancestor) {
    top += node.offsetTop
    node = node.offsetParent as HTMLElement | null
  }
  return top
}

/**
 * The hero's foreground smoke (see heroSmokeFragment). The canvas spans the
 * hero plus an overhang into the next section, so the seam band can cover the
 * hand-off. Band positions are measured from layout on resize, not per frame:
 * the canvas scrolls with the hero, so they never move relative to it.
 */
export function useHeroSmoke(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  sectionRef: RefObject<HTMLElement | null>,
  state: SmokeState,
) {
  useEffect(() => {
    const canvas = canvasRef.current
    const section = sectionRef.current
    if (!canvas || !section) return

    const portrait = section.querySelector<HTMLElement>('.hero__portrait img')
    let bandA = 0
    let bandB = 0
    let height = 1
    let sectionTop = 0

    const measure = () => {
      const viewport = window.innerHeight || 1
      const canvasHeight = canvas.offsetHeight
      const foot = portrait ? offsetTopWithin(portrait, section) + portrait.offsetHeight : section.offsetHeight
      bandA = (canvasHeight - foot) / viewport
      bandB = (canvasHeight - section.offsetHeight) / viewport
      height = canvasHeight / viewport
      sectionTop = section.getBoundingClientRect().top + window.scrollY
    }

    const fine = hasFinePointer()
    return startFogLayer(canvas, {
      fragment: heroSmokeFragment(fine ? 5 : 4),
      scale: fine ? 0.42 : 0.3,
      maxWidth: fine ? 820 : 420,
      onlyWhileVisible: canvas,
      onResize: measure,
      offset: () => ({ left: 0, top: sectionTop - window.scrollY }),
      update: (uniforms) => {
        uniforms.set1f('uBandA', bandA)
        uniforms.set1f('uBandB', bandB)
        uniforms.set1f('uHeight', height)
        uniforms.set1f('uSwell', state.swell)
      },
    })
  }, [canvasRef, sectionRef, state])
}
