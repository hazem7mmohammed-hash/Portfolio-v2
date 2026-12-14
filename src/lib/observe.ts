type Callback = (entry: IntersectionObserverEntry) => void

interface Pool {
  observer: IntersectionObserver
  callbacks: Map<Element, Callback>
}

const pools = new Map<string, Pool>()

/**
 * Observe an element with a shared IntersectionObserver.
 *
 * Every element that uses the same options shares one observer, so thirty video
 * tiles cost one observer instead of thirty. Returns an unsubscribe function,
 * which makes it a drop-in cleanup for useEffect.
 */
export function observe(
  element: Element,
  callback: Callback,
  { rootMargin = '0px', threshold = 0 }: { rootMargin?: string; threshold?: number | number[] } = {},
) {
  const key = `${rootMargin}|${String(threshold)}`
  let pool = pools.get(key)
  if (!pool) {
    const callbacks = new Map<Element, Callback>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) callbacks.get(entry.target)?.(entry)
      },
      { rootMargin, threshold },
    )
    pool = { observer, callbacks }
    pools.set(key, pool)
  }

  const { observer, callbacks } = pool
  callbacks.set(element, callback)
  observer.observe(element)

  return () => {
    callbacks.delete(element)
    observer.unobserve(element)
  }
}
