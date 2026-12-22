import { useEffect, useRef } from 'react'
import { STAR } from './star'
import { addFace } from './gaze'

/**
 * The star with its face, for use inside an SVG, in a box of 24 units. Its eyes
 * follow the pointer and it blinks (see gaze.ts). Colours come from CSS:
 * `currentColor` for the star, --eye and --glint for the face.
 */
export function StarFace() {
  const eyesRef = useRef<SVGGElement>(null)
  useEffect(() => {
    const eyes = eyesRef.current
    return eyes ? addFace(eyes) : undefined
  }, [])

  return (
    <>
      <path className="star__body" d={STAR} />
      <g ref={eyesRef} className="star__eyes">
        <ellipse cx="9.6" cy="11.8" rx="1.32" ry="2" />
        <ellipse cx="14.4" cy="11.8" rx="1.32" ry="2" />
        <circle className="star__glint" cx="10.05" cy="11" r="0.52" />
        <circle className="star__glint" cx="14.85" cy="11" r="0.52" />
      </g>
    </>
  )
}
