type Callback = (entry: IntersectionObserverEntry) => void

interface Pool {
  observer: IntersectionObserver
  callbacks: Map<Element, Set<Callback>>
}

const pools = new Map<string, Pool>()

/**
 * Observe an element with a shared IntersectionObserver.
 *
 * Every element that uses the same options shares one observer, so thirty video
 * tiles cost one observer instead of thirty. Several callbacks can watch the
 * same element. Returns an unsubscribe function, which makes it a drop-in
 * cleanup for useEffect.
 */
export function observe(
  element: Element,
  callback: Callback,
  { rootMargin = '0px', threshold = 0 }: { rootMargin?: string; threshold?: number | number[] } = {},
) {
  const key = `${rootMargin}|${String(threshold)}`
  let pool = pools.get(key)
  if (!pool) {
    const callbacks = new Map<Element, Set<Callback>>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) callbacks.get(entry.target)?.forEach((notify) => notify(entry))
      },
      { rootMargin, threshold },
    )
    pool = { observer, callbacks }
    pools.set(key, pool)
  }

  const { observer, callbacks } = pool
  const watching = callbacks.get(element) ?? new Set<Callback>()
  callbacks.set(element, watching.add(callback))
  // Observing afresh reports where the element is now, also to whoever joins later.
  observer.unobserve(element)
  observer.observe(element)

  return () => {
    watching.delete(callback)
    if (watching.size || callbacks.get(element) !== watching) return
    callbacks.delete(element)
    observer.unobserve(element)
  }
}
