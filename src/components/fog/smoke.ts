import { prefersReducedMotion } from '../../lib/env'
import { retainPointer, samplePointer } from './pointer'
import { LAYERS } from './smokeFrames'
import * as GLSL from './smokeShaders'

const FRAME_INTERVAL = 1000 / 30
const STEP = 1 / 30
const PRESSURE_PASSES = 12
/** An empty room fills with a burst. These steps are run in a hurry, out of sight, until it burns evenly. */
const HEAD_START = 240
const HURRY = 8
/** Then the smoke gathers slowly, over this many seconds. */
const GATHERS = 2.6

export interface SmokeOptions {
  /** Rows of the grid the air moves on. */
  airRows: number
  /** Rows of the grid the smoke is drawn on. */
  smokeRows: number
  /** The simulation cannot run here, or the graphics context was lost. */
  onFallback?: () => void
  /** Whether anyone needs the two nearer depths right now. */
  wantsDepth: () => boolean
  /** Called after every drawn frame, e.g. to copy the picture somewhere else. */
  onFrame?: (canvas: HTMLCanvasElement, rows: number) => void
}

interface Target {
  texture: WebGLTexture
  frame: WebGLFramebuffer
  width: number
  height: number
}

/**
 * A fire: a small fluid simulation on the graphics card (Stam's stable
 * fluids). A bed of flames burns along the floor; its heat lifts the air, and
 * what burns out rolls on upwards as smoke. The pointer and the scroll push
 * the air it all travels in.
 *
 * The picture is drawn at up to three depths, stacked under one another in the
 * canvas: far, between and near. The page shows the first; the hero slips the
 * other two between and in front of its word and portrait.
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
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT)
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
  const freeTargets = (list = targets.splice(0)) => {
    for (const { texture, frame } of list) {
      gl.deleteTexture(texture)
      gl.deleteFramebuffer(frame)
    }
  }

  let aspect = 1
  let rows = 0
  let columns = 0
  let leaning = 0
  let air: [Target, Target]
  let smoke: [Target, Target]
  let pressure: [Target, Target]
  let curl: Target
  let divergence: Target

  /** Runs one pass into a texture, or into one depth of the canvas. `inputs` are bound in order, `set` fills in the numbers. */
  const run = (pass: Pass, into: Target | number, inputs: Record<string, Target>, set?: (at: Pass['at']) => void) => {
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
    if (typeof into === 'number') {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, (LAYERS - 1 - into) * rows, columns, rows)
    } else {
      gl.bindFramebuffer(gl.FRAMEBUFFER, into.frame)
      gl.viewport(0, 0, into.width, into.height)
    }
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

  let warm = 0
  let gathered = 0

  const show = (now?: number) => {
    const scrolled = window.scrollY / Math.max(1, window.innerHeight)
    // It blazes in the opening frame and burns low behind everything that has to be read.
    const blaze = 1 - 0.68 * Math.min(1, Math.max(0, (scrolled - 0.5) / 0.9))
    const pointer = now === undefined ? null : samplePointer(now)
    const lean = pointer ? (pointer.x / Math.max(1, window.innerWidth) - 0.5) * pointer.presence : 0
    leaning += (lean - leaning) * 0.06
    const depths = options.wantsDepth() ? LAYERS : 1
    for (let layer = 0; layer < depths; layer++) {
      run(showPass, layer, { uSmoke: smoke[0] }, (at) => {
        gl.uniform1i(at('uLayer'), layer)
        gl.uniform1f(at('uTime'), time % 10)
        gl.uniform1f(at('uBlaze'), blaze)
        gl.uniform1f(at('uGathered'), gathered * gathered * (3 - 2 * gathered))
        // The nearer it is, the more it slides past as you look around.
        gl.uniform2f(at('uShift'), leaning * [0.012, 0.035, 0.09][layer], 0)
      })
    }
    options.onFrame?.(canvas, rows)
  }

  /** Fills a new texture with what an old one of another size shows. */
  const copy = (from: Target, to: Target) => {
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, from.frame)
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, to.frame)
    gl.blitFramebuffer(0, 0, from.width, from.height, 0, 0, to.width, to.height, gl.COLOR_BUFFER_BIT, gl.LINEAR)
  }

  const resize = () => {
    const box = canvas.parentElement ?? canvas
    const width = Math.max(1, box.clientWidth)
    const height = Math.max(1, box.clientHeight)
    const nextRows = options.smokeRows
    const nextColumns = Math.round((nextRows * width) / height)
    // A phone's address bar sliding away changes the height a little: keep the smoke that is there.
    if (rows && Math.abs(nextColumns - columns) / columns < 0.2) return
    const old = rows ? { air: air[0], pressure: pressure[0], smoke: smoke[0] } : null
    const outdated = targets.splice(0)
    rows = nextRows
    columns = nextColumns
    aspect = width / height
    canvas.width = columns
    canvas.height = rows * LAYERS
    const airColumns = Math.round(options.airRows * aspect)
    air = [target(airColumns, options.airRows, 2), target(airColumns, options.airRows, 2)]
    pressure = [target(airColumns, options.airRows, 1), target(airColumns, options.airRows, 1)]
    curl = target(airColumns, options.airRows, 1)
    divergence = target(airColumns, options.airRows, 1)
    smoke = [target(columns, rows, 2), target(columns, rows, 2)]
    // Another window size, the same smoke.
    if (old) {
      copy(old.air, air[0])
      copy(old.pressure, pressure[0])
      copy(old.smoke, smoke[0])
    }
    freeTargets(outdated)
    if (still) {
      while (warm < HEAD_START) hurry()
      gathered = 1
    }
    show()
  }

  /** One step of the head start; the last ones at the normal pace, so the air has settled into it. */
  const hurry = () => step(warm++ < HEAD_START - 40 ? STEP * 2 : STEP)

  let frame = 0
  let last = 0
  const loop = (now: number) => {
    frame = requestAnimationFrame(loop)
    if (now - last < FRAME_INTERVAL - 2) return
    const dt = Math.min(0.05, last ? (now - last) / 1000 : STEP)
    last = now
    const y = window.scrollY
    const moved = (y - lastScroll) / Math.max(1, window.innerHeight)
    // A jump to another part of the page is a cut: it stirs nothing.
    const speed = Math.abs(moved) > 1.5 ? 0 : Math.max(-4, Math.min(4, moved / dt))
    scrollSpeed += (speed - scrollSpeed) * 0.25
    lastScroll = y
    if (warm < HEAD_START) {
      for (let i = 0; i < HURRY; i++) hurry()
      return
    }
    gathered = Math.min(1, gathered + dt / GATHERS)
    step(dt, now)
    show(now)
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
  resizeObserver.observe(canvas.parentElement ?? canvas)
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
