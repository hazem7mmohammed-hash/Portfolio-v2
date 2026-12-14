import { prefersReducedMotion } from '../../lib/env'
import { observe } from '../../lib/observe'
import { FOG_VERTEX } from './fogShader'
import { retainPointer, samplePointer } from './pointer'

const FRAME_INTERVAL = 1000 / 30

export interface FogUniforms {
  set1f: (name: string, value: number) => void
}

export interface FogLayerOptions {
  /** Fragment shader built from fogShader.ts. */
  fragment: string
  /** Canvas pixels per CSS pixel. Smoke is soft, so a low resolution is invisible. */
  scale: number
  maxWidth: number
  /** Canvas top-left in viewport CSS pixels, to map the pointer. Defaults to 0,0 (a fixed, full-viewport canvas). */
  offset?: () => { left: number; top: number }
  /** Called after every resize, before the next draw. */
  onResize?: () => void
  /** Sets the layer's own uniforms before each draw. */
  update?: (uniforms: FogUniforms) => void
  /** If given, render only while this element is on screen. */
  onlyWhileVisible?: Element
  onReady?: () => void
  /** WebGL is unavailable, or the context was lost. */
  onFallback?: () => void
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn('[fog] shader compile failed:', gl.getShaderInfoLog(shader))
    gl.deleteShader(shader)
    return null
  }
  return shader
}

/**
 * Runs one full-canvas fog shader. Cost control: renders at a fraction of CSS
 * resolution, at most 30 fps, never while the tab is hidden or (optionally)
 * while the canvas is off screen. Reduced-motion users get one still frame
 * and no pointer tracking. Returns a cleanup function.
 */
export function startFogLayer(canvas: HTMLCanvasElement, options: FogLayerOptions): () => void {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: true,
    powerPreference: 'low-power',
  })
  if (!gl) {
    options.onFallback?.()
    return () => {}
  }

  const vertex = compile(gl, gl.VERTEX_SHADER, FOG_VERTEX)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, options.fragment)
  const program = gl.createProgram()
  if (!vertex || !fragment || !program) {
    options.onFallback?.()
    return () => {}
  }
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    options.onFallback?.()
    return () => {}
  }
  gl.useProgram(program)

  // One oversized triangle covers the whole canvas.
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'aPosition')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  const locations = new Map<string, WebGLUniformLocation | null>()
  const location = (name: string) => {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name))
    return locations.get(name) ?? null
  }
  const uniforms: FogUniforms = { set1f: (name, value) => gl.uniform1f(location(name), value) }

  const still = prefersReducedMotion()
  const releasePointer = still ? () => {} : retainPointer()

  // CSS size of the canvas and the matching buffer size, tracked here rather
  // than read back from the canvas: the canvas can keep its size across effect
  // re-runs (StrictMode, HMR) while the program is new and needs its uniforms.
  let cssWidth = 0
  let cssHeight = 0
  let width = 0
  let height = 0

  const resize = () => {
    cssWidth = Math.max(1, canvas.clientWidth)
    cssHeight = Math.max(1, canvas.clientHeight)
    const nextWidth = Math.min(options.maxWidth, Math.round(cssWidth * options.scale))
    const nextHeight = Math.max(1, Math.round(nextWidth * (cssHeight / cssWidth)))
    options.onResize?.()
    if (nextWidth === width && nextHeight === height) return
    width = nextWidth
    height = nextHeight
    canvas.width = width
    canvas.height = height
    gl.viewport(0, 0, width, height)
    gl.uniform2f(location('uResolution'), width, height)
    gl.uniform1f(location('uUnit'), window.innerHeight * (width / cssWidth))
  }

  // Start mid-noise so the first frame already looks settled.
  const timeOffset = 40 + Math.random() * 60

  const draw = (now: number) => {
    gl.uniform1f(location('uTime'), timeOffset + now / 1000)
    if (!still) {
      const pointer = samplePointer(now)
      const offset = options.offset?.() ?? { left: 0, top: 0 }
      const toCanvas = width / cssWidth
      gl.uniform2f(
        location('uPointer'),
        (pointer.x - offset.left) * toCanvas,
        height - (pointer.y - offset.top) * toCanvas,
      )
      gl.uniform2f(location('uStir'), pointer.vx, -pointer.vy)
      gl.uniform1f(location('uPresence'), pointer.presence)
    }
    options.update?.(uniforms)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  let frame = 0
  let last = 0
  let onScreen = !options.onlyWhileVisible
  const loop = (now: number) => {
    frame = requestAnimationFrame(loop)
    if (now - last < FRAME_INTERVAL) return
    last = now
    draw(now)
  }
  const start = () => {
    if (still) {
      draw(0)
      return
    }
    if (!frame && onScreen && document.visibilityState === 'visible') frame = requestAnimationFrame(loop)
  }
  const stop = () => {
    cancelAnimationFrame(frame)
    frame = 0
  }

  const resizeObserver = new ResizeObserver(() => {
    resize()
    if (still) draw(0)
  })
  resizeObserver.observe(canvas)

  const unobserve = options.onlyWhileVisible
    ? observe(options.onlyWhileVisible, (entry) => {
        onScreen = entry.isIntersecting
        if (onScreen) start()
        else stop()
      })
    : () => {}

  const onVisibility = () => (document.visibilityState === 'visible' ? start() : stop())
  const onContextLost = (event: Event) => {
    event.preventDefault()
    stop()
    options.onFallback?.()
  }

  resize()
  start()
  options.onReady?.()
  document.addEventListener('visibilitychange', onVisibility)
  canvas.addEventListener('webglcontextlost', onContextLost)

  return () => {
    stop()
    unobserve()
    resizeObserver.disconnect()
    releasePointer()
    document.removeEventListener('visibilitychange', onVisibility)
    canvas.removeEventListener('webglcontextlost', onContextLost)
    gl.deleteBuffer(buffer)
    gl.deleteProgram(program)
    gl.deleteShader(vertex)
    gl.deleteShader(fragment)
  }
}
