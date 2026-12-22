/** GLSL for the smoke simulation in smoke.ts. Velocity is in screen heights per second. */

export const VERTEX = /* glsl */ `#version 300 es
in vec2 aPosition;
out vec2 uv;
void main() {
  uv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`

const HEAD = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
out vec4 result;
`

const NOISE = /* glsl */ `
float hash(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}
float noise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = p - i;
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
`

/** How fast the air spins at each point. */
export const CURL = /* glsl */ `${HEAD}
uniform sampler2D uVelocity;
uniform vec2 uTexel;
void main() {
  float l = texture(uVelocity, uv - vec2(uTexel.x, 0.0)).y;
  float r = texture(uVelocity, uv + vec2(uTexel.x, 0.0)).y;
  float b = texture(uVelocity, uv - vec2(0.0, uTexel.y)).x;
  float t = texture(uVelocity, uv + vec2(0.0, uTexel.y)).x;
  result = vec4(0.5 * (r - l - t + b), 0.0, 0.0, 1.0);
}
`

/** Everything that pushes the air: heat lifts the smoke, small eddies are kept alive, the room has a slow draught, and the pointer and the scroll drag it. */
export const FORCES = /* glsl */ `${HEAD}${NOISE}
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform sampler2D uSmoke;
uniform vec2 uTexel;
uniform float uAspect;
uniform float uTime;
uniform float uDt;
uniform vec4 uPointer;  // position 0..1, velocity
uniform float uScroll;  // screen heights per second
void main() {
  vec2 v = texture(uVelocity, uv).xy;
  float l = abs(texture(uCurl, uv - vec2(uTexel.x, 0.0)).x);
  float r = abs(texture(uCurl, uv + vec2(uTexel.x, 0.0)).x);
  float b = abs(texture(uCurl, uv - vec2(0.0, uTexel.y)).x);
  float t = abs(texture(uCurl, uv + vec2(0.0, uTexel.y)).x);
  float c = texture(uCurl, uv).x;
  vec2 toEddy = vec2(t - b, l - r);
  v += normalize(toEddy + 1e-5) * c * 2.4 * uDt;

  float smoke = texture(uSmoke, uv).x;
  v.y += min(smoke, 1.0) * 0.17 * uDt;

  vec3 p = vec3(uv.x * uAspect * 1.8, uv.y * 1.8, uTime * 0.14);
  float e = 0.05;
  vec2 draught = vec2(
    noise(p + vec3(0.0, e, 0.0)) - noise(p - vec3(0.0, e, 0.0)),
    noise(p - vec3(e, 0.0, 0.0)) - noise(p + vec3(e, 0.0, 0.0))
  ) / (2.0 * e);
  v += draught * 0.34 * uDt;
  // A slow current along the floor, one way on the left and the other on the right, meeting off centre.
  v.x += (0.62 - uv.x) * 0.05 * uDt;

  vec2 away = (uv - uPointer.xy) * vec2(uAspect, 1.0);
  v += uPointer.zw * exp(-dot(away, away) / 0.006) * 5.0 * uDt;
  v.y += uScroll * 0.5 * uDt * smoothstep(0.0, 0.12, smoke);

  // The floor and the walls are solid: nothing leaks in through them.
  v.y *= smoothstep(0.0, 0.05, uv.y);
  v.x *= smoothstep(0.0, 0.04, uv.x) * smoothstep(1.0, 0.96, uv.x);
  result = vec4(clamp(v, -1.6, 1.6), 0.0, 1.0);
}
`

export const DIVERGENCE = /* glsl */ `${HEAD}
uniform sampler2D uVelocity;
uniform vec2 uTexel;
void main() {
  float l = texture(uVelocity, uv - vec2(uTexel.x, 0.0)).x;
  float r = texture(uVelocity, uv + vec2(uTexel.x, 0.0)).x;
  float b = texture(uVelocity, uv - vec2(0.0, uTexel.y)).y;
  float t = texture(uVelocity, uv + vec2(0.0, uTexel.y)).y;
  result = vec4(0.5 * (r - l + t - b), 0.0, 0.0, 1.0);
}
`

export const PRESSURE = /* glsl */ `${HEAD}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexel;
void main() {
  float l = texture(uPressure, uv - vec2(uTexel.x, 0.0)).x;
  float r = texture(uPressure, uv + vec2(uTexel.x, 0.0)).x;
  float b = texture(uPressure, uv - vec2(0.0, uTexel.y)).x;
  float t = texture(uPressure, uv + vec2(0.0, uTexel.y)).x;
  result = vec4((l + r + b + t - texture(uDivergence, uv).x) * 0.25, 0.0, 0.0, 1.0);
}
`

/** Removes the squeeze, so the air can only turn and flow, never bunch up. Then carries the air along itself. */
export const PROJECT = /* glsl */ `${HEAD}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 uTexel;
void main() {
  float l = texture(uPressure, uv - vec2(uTexel.x, 0.0)).x;
  float r = texture(uPressure, uv + vec2(uTexel.x, 0.0)).x;
  float b = texture(uPressure, uv - vec2(0.0, uTexel.y)).x;
  float t = texture(uPressure, uv + vec2(0.0, uTexel.y)).x;
  result = vec4(texture(uVelocity, uv).xy - 0.5 * vec2(r - l, t - b), 0.0, 1.0);
}
`

export const CARRY_AIR = /* glsl */ `${HEAD}
uniform sampler2D uVelocity;
uniform float uAspect;
uniform float uDt;
void main() {
  vec2 from = uv - texture(uVelocity, uv).xy * vec2(1.0 / uAspect, 1.0) * uDt;
  result = vec4(texture(uVelocity, from).xy * exp(-uDt * 0.7), 0.0, 1.0);
}
`

/** Carries the smoke with the air, lets it thin out with height, and feeds new smoke in along the floor. */
export const CARRY_SMOKE = /* glsl */ `${HEAD}${NOISE}
uniform sampler2D uVelocity;
uniform sampler2D uSmoke;
uniform vec2 uTexel;
uniform float uAspect;
uniform float uTime;
uniform float uDt;
void main() {
  vec2 scale = vec2(1.0 / uAspect, 1.0) * uDt;
  vec2 from = uv - texture(uVelocity, uv).xy * scale;
  // Look a step ahead and correct for what the blend lost: keeps the filaments thin.
  float carried = texture(uSmoke, from).x;
  vec2 back = from + texture(uVelocity, from).xy * scale;
  float corrected = carried + 0.5 * (texture(uSmoke, uv).x - texture(uSmoke, back).x);
  float a = texture(uSmoke, from + uTexel * vec2(-0.5, -0.5)).x;
  float b = texture(uSmoke, from + uTexel * vec2(0.5, -0.5)).x;
  float c = texture(uSmoke, from + uTexel * vec2(-0.5, 0.5)).x;
  float d = texture(uSmoke, from + uTexel * vec2(0.5, 0.5)).x;
  float smoke = clamp(corrected, min(min(a, b), min(c, d)), max(max(a, b), max(c, d)));

  smoke *= exp(-uDt * mix(0.2, 0.62, smoothstep(0.1, 0.8, uv.y)));

  // New smoke comes in puffs of uneven size that wander along the floor.
  vec2 at = vec2(uv.x * uAspect, uv.y);
  float puff = smoothstep(0.56, 0.76, noise(vec3(at.x * 3.1, at.y * 6.0, uTime * 0.26)));
  float grain = noise(vec3(at * vec2(16.0, 22.0), uTime * 0.6));
  puff *= grain * grain * 2.2;
  smoke += puff * smoothstep(0.26, 0.02, uv.y) * max(0.0, 1.0 - smoke / 1.3) * 1.25 * uDt;
  result = vec4(smoke, 0.0, 0.0, 1.0);
}
`

/**
 * What you see. The smoke is lit from low on one side and shades itself: the
 * edges nearest the light are red and what lies behind them falls to almost
 * black. Premultiplied.
 */
export const SHOW = /* glsl */ `${HEAD}${NOISE}
uniform sampler2D uSmoke;
uniform vec2 uTexel;
uniform float uAspect;
uniform float uTime;
/** The smoke with its edges softened, so it reads as mist and not as a solid. */
float soft(vec2 at, float radius) {
  vec2 r = uTexel * radius;
  return 0.28 * texture(uSmoke, at).x + 0.12 * (
    texture(uSmoke, at + vec2(r.x, 0.0)).x + texture(uSmoke, at - vec2(r.x, 0.0)).x +
    texture(uSmoke, at + vec2(0.0, r.y)).x + texture(uSmoke, at - vec2(0.0, r.y)).x
  ) + 0.06 * (
    texture(uSmoke, at + r * 0.7).x + texture(uSmoke, at - r * 0.7).x +
    texture(uSmoke, at + vec2(r.x, -r.y) * 0.7).x + texture(uSmoke, at + vec2(-r.x, r.y) * 0.7).x
  );
}

void main() {
  float s = soft(uv, 1.5);
  vec2 toLight = vec2(0.86, -0.12) - uv;
  toLight.x *= uAspect;
  float far = length(toLight);
  // How much smoke stands between here and the light: that much less of it arrives.
  vec2 nearer = toLight / max(far, 0.05) * vec2(1.0 / uAspect, 1.0);
  float shade = soft(uv + nearer * 0.03, 6.0) * 0.6 + soft(uv + nearer * 0.085, 14.0) * 0.4;
  float light = (0.3 + 0.8 * exp(-far * far * 0.8)) * exp(-1.15 * shade) * 1.75;
  float thick = 1.0 - exp(-s * 1.7);
  vec3 colour = mix(vec3(0.2, 0.004, 0.006), vec3(0.92, 0.026, 0.018), clamp(light, 0.0, 1.0));
  // Thickest at the floor; by the middle of the screen, where the words are, it is a trace.
  float alpha = thick * (0.27 + 0.45 * light) * (1.0 - 0.82 * smoothstep(0.12, 0.6, uv.y));
  // About one 8-bit step of noise so soft gradients never band.
  float dither = (hash(vec3(gl_FragCoord.xy, uTime)) - 0.5) * (1.6 / 255.0);
  result = max(vec4(colour * alpha, alpha) + dither, 0.0);
}
`
