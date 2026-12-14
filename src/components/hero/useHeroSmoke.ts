import { useEffect } from 'react'
import type { RefObject } from 'react'
import { startFogLayer } from '../fog/fogLayer'
import { heroSmokeFragment } from '../fog/fogShader'
import { hasFinePointer } from '../../lib/env'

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
 * The hero's foreground smoke (see heroSmokeFragment). The band position is
 * measured from layout on resize, not per frame: the canvas moves with the
 * hero, so the portrait's foot never moves relative to it.
 */
export function useHeroSmoke(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  sectionRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const canvas = canvasRef.current
    const section = sectionRef.current
    if (!canvas || !section) return

    const portrait = section.querySelector<HTMLElement>('.hero__portrait img')
    let bandA = 0
    let height = 1

    const measure = () => {
      const viewport = window.innerHeight || 1
      const canvasHeight = canvas.offsetHeight
      const foot = portrait ? offsetTopWithin(portrait, section) + portrait.offsetHeight : section.offsetHeight
      bandA = (canvasHeight - foot) / viewport
      height = canvasHeight / viewport
    }

    const fine = hasFinePointer()
    return startFogLayer(canvas, {
      fragment: heroSmokeFragment(fine ? 5 : 4),
      scale: fine ? 0.42 : 0.3,
      maxWidth: fine ? 820 : 420,
      onlyWhileVisible: canvas,
      onResize: measure,
      // Read live: the hero pins and unpins, so scroll offset alone can't place it.
      offset: () => canvas.getBoundingClientRect(),
      update: (uniforms) => {
        uniforms.set1f('uBandA', bandA)
        uniforms.set1f('uHeight', height)
      },
    })
  }, [canvasRef, sectionRef])
}
