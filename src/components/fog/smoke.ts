import { prefersReducedMotion } from '../../lib/env'
import { retainPointer, samplePointer } from './pointer'
import * as GLSL from './smokeShaders'

const FRAME_INTERVAL = 1000 / 30
const STEP = 1 / 30
const PRESSURE_PASSES = 12
/** Steps run in a hurry at the start, so the room fills while the picture fades in. */
const HEAD_START = 220
const HURRY = 5

export interface SmokeOptions {
  /** Rows of the grid the air moves on. */
  airRows: number
  /** Rows of the grid the smoke is drawn on. */
  smokeRows: number
  onReady?: () => void
  /** The simulation cannot run here, or the graphics context was lost. */
  onFallback?: () => void
  /** Called after every drawn frame, e.g. to copy the picture somewhere else. */
  onFrame?: (canvas: HTMLCanvasElement) => void
}

interface Target {
  texture: WebGLTexture
  frame: WebGLFramebuffer
  width: number
  height: number
}

/**
 * Real smoke: a small fluid simulation on the graphics card (Stam's stable
 * fluids). New smoke seeps in along the floor, warms the air, rises, curls and
 * thins out. The pointer and the scroll push the air it travels in.
 *
 * Cost control: the air is solved on a tiny grid, the picture is about half
 * the screen's resolution, 30 frames a second, and nothing runs while the tab
 * is hidden. Reduced-motion visitors get one still picture.
 */
export function startSmoke(canvas: HTMLCanvasElement, options: SmokeOptions): () => void {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: true,
    powerPreference: 'low-power',
  })
  // Without these the graphics card cannot draw into, or blend between, fine-grained values.
  if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) {
    options.onFallback?.()
    return () => {}
  }

  const shaders: WebGLShader[] = []
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.warn('[smoke]', gl.getShaderInfoLog(shader))
    shaders.push(shader)
    return shader
  }
  const vertex = compile(gl.VERTEX_SHADER, GLSL.VERTEX)
  const programs: WebGLProgram[] = []
  const build = (source: string) => {
    const program = gl.createProgram()!
    gl.attachShader(program, vertex)
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, source))
    gl.bindAttribLocation(program, 0, 'aPosition')
    gl.linkProgram(program)
    programs.push(program)
    const places = new Map<string, WebGLUniformLocation | null>()
    return {
      program,
      at: (name: string) => {
        if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name))
        return places.get(name) ?? null
      },
    }
  }
  type Pass = ReturnType<typeof build>
  const curlPass = build(GLSL.CURL)
  const forcesPass = build(GLSL.FORCES)
  const divergencePass = build(GLSL.DIVERGENCE)
  const pressurePass = build(GLSL.PRESSURE)
  const projectPass = build(GLSL.PROJECT)
  const carryAirPass = build(GLSL.CARRY_AIR)
  const carrySmokePass = build(GLSL.CARRY_SMOKE)
  const showPass = build(GLSL.SHOW)
  if (programs.some((program) => !gl.getProgramParameter(program, gl.LINK_STATUS))) {
    options.onFallback?.()
    return () => {}
  }

  // One oversized triangle covers the whole picture.
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  const targets: Target[] = []
  const target = (width: number, height: number, channels: 1 | 2): Target => {
    const texture = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    const [inside, format] = channels === 1 ? [gl.R16F, gl.RED] : [gl.RG16F, gl.RG]
    gl.texImage2D(gl.TEXTURE_2D, 0, inside, width, height, 0, format, gl.HALF_FLOAT, null)
    const frame = gl.createFramebuffer()!
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    const made = { texture, frame, width, height }
    targets.push(made)
    return made
  }
  const freeTargets = () => {
    for (const { texture, frame } of targets.splice(0)) {
      gl.deleteTexture(texture)
      gl.deleteFramebuffer(frame)
    }
  }

  let aspect = 1
  let air: [Target, Target]
  let smoke: [Target, Target]
  let pressure: [Target, Target]
  let curl: Target
  let divergence: Target

  /** Runs one pass: `inputs` are bound in order, `set` fills in the numbers. */
  const run = (pass: Pass, into: Target | null, inputs: Record<string, Target>, set?: (at: Pass['at']) => void) => {
    gl.useProgram(pass.program)
    let unit = 0
    for (const [name, input] of Object.entries(inputs)) {
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, input.texture)
      gl.uniform1i(pass.at(name), unit++)
    }
    const first = Object.values(inputs)[0]
    gl.uniform2f(pass.at('uTexel'), 1 / first.width, 1 / first.height)
    gl.uniform1f(pass.at('uAspect'), aspect)
    set?.(pass.at)
    gl.bindFramebuffer(gl.FRAMEBUFFER, into?.frame ?? null)
    gl.viewport(0, 0, into?.width ?? canvas.width, into?.height ?? canvas.height)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const still = prefersReducedMotion()
  const releasePointer = still ? () => {} : retainPointer()
  let time = 20 + Math.random() * 200
  let lastScroll = window.scrollY
  let scrollSpeed = 0

  const step = (dt: number, now?: number) => {
    time += dt
    const pointer = now === undefined ? null : samplePointer(now)
    run(curlPass, curl, { uVelocity: air[0] })
    run(forcesPass, air[1], { uVelocity: air[0], uCurl: curl, uSmoke: smoke[0] }, (at) => {
      gl.uniform1f(at('uTime'), time)
      gl.uniform1f(at('uDt'), dt)
      gl.uniform1f(at('uScroll'), scrollSpeed)
      const { x = 0, y = 0, vx = 0, vy = 0, presence = 0 } = pointer ?? {}
      gl.uniform4f(at('uPointer'), x / Math.max(1, window.innerWidth), 1 - y / Math.max(1, window.innerHeight), vx * presence, -vy * presence)
    })
    air.reverse()
    run(divergencePass, divergence, { uVelocity: air[0] })
    for (let i = 0; i < PRESSURE_PASSES; i++) {
      run(pressurePass, pressure[1], { uPressure: pressure[0], uDivergence: divergence })
      pressure.reverse()
    }
    run(projectPass, air[1], { uPressure: pressure[0], uVelocity: air[0] })
    air.reverse()
    run(carryAirPass, air[1], { uVelocity: air[0] }, (at) => gl.uniform1f(at('uDt'), dt))
    air.reverse()
    run(carrySmokePass, smoke[1], { uSmoke: smoke[0], uVelocity: air[0] }, (at) => {
      gl.uniform1f(at('uTime'), time)
      gl.uniform1f(at('uDt'), dt)
    })
    smoke.reverse()
  }

  const show = () => {
    run(showPass, null, { uSmoke: smoke[0] }, (at) => gl.uniform1f(at('uTime'), time % 10))
    options.onFrame?.(canvas)
  }

  let warm = 0
  let rows = 0
  let columns = 0
  const resize = () => {
    const width = Math.max(1, canvas.clientWidth)
    const height = Math.max(1, canvas.clientHeight)
    const nextRows = options.smokeRows
    const nextColumns = Math.round((nextRows * width) / height)
    // A phone's address bar sliding away changes the height a little: keep the smoke that is there.
    if (rows && Math.abs(nextColumns - columns) / columns < 0.2) return
    rows = nextRows
    columns = nextColumns
    aspect = width / height
    canvas.width = columns
    canvas.height = rows
    const airColumns = Math.round(options.airRows * aspect)
    freeTargets()
    air = [target(airColumns, options.airRows, 2), target(airColumns, options.airRows, 2)]
    pressure = [target(airColumns, options.airRows, 1), target(airColumns, options.airRows, 1)]
    curl = target(airColumns, options.airRows, 1)
    divergence = target(airColumns, options.airRows, 1)
    smoke = [target(columns, rows, 1), target(columns, rows, 1)]
    warm = 0
    if (still) while (warm++ < HEAD_START) step(STEP * 2)
    show()
  }

  let frame = 0
  let last = 0
  const loop = (now: number) => {
    frame = requestAnimationFrame(loop)
    if (now - last < FRAME_INTERVAL - 2) return
    const dt = Math.min(0.05, last ? (now - last) / 1000 : STEP)
    last = now
    const y = window.scrollY
    const speed = Math.max(-4, Math.min(4, (y - lastScroll) / Math.max(1, window.innerHeight) / dt))
    scrollSpeed += (speed - scrollSpeed) * 0.25
    lastScroll = y
    if (warm < HEAD_START) for (let i = 0; i < HURRY; i++, warm++) step(STEP * 2)
    step(dt, now)
    show()
  }
  const start = () => {
    if (!still && !frame && document.visibilityState === 'visible') frame = requestAnimationFrame(loop)
  }
  const stop = () => {
    cancelAnimationFrame(frame)
    frame = 0
    last = 0
  }

  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvas)
  const onVisibility = () => (document.visibilityState === 'visible' ? start() : stop())
  const onContextLost = (event: Event) => {
    event.preventDefault()
    stop()
    options.onFallback?.()
  }
  document.addEventListener('visibilitychange', onVisibility)
  canvas.addEventListener('webglcontextlost', onContextLost)

  resize()
  start()
  options.onReady?.()

  return () => {
    stop()
    resizeObserver.disconnect()
    releasePointer()
    document.removeEventListener('visibilitychange', onVisibility)
    canvas.removeEventListener('webglcontextlost', onContextLost)
    freeTargets()
    gl.deleteBuffer(buffer)
    programs.forEach((program) => gl.deleteProgram(program))
    shaders.forEach((shader) => gl.deleteShader(shader))
  }
}
