const matches = (query: string) =>
  typeof window !== 'undefined' && window.matchMedia(query).matches

export const prefersReducedMotion = () => matches('(prefers-reduced-motion: reduce)')
export const hasFinePointer = () => matches('(hover: hover) and (pointer: fine)')
export const isCompactLayout = () => matches('(max-width: 900px)')
