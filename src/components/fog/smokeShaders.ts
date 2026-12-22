/** GLSL for the fire in smoke.ts. Velocity is in screen heights per second. The smoke texture holds smoke in x and heat in y. */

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
  v += normalize(toEddy + 1e-5) * c * 4.6 * uDt;

  vec2 burning = texture(uSmoke, uv).xy;
  float smoke = burning.x;
  // Heat is what lifts: flames shoot up, cold smoke only drifts.
  v.y += (min(burning.y, 1.4) * 2.1 + min(smoke, 1.2) * 0.2) * uDt;

  vec3 p = vec3(uv.x * uAspect * 1.8, uv.y * 1.8, uTime * 0.14);
  float e = 0.05;
  vec2 draught = vec2(
    noise(p + vec3(0.0, e, 0.0)) - noise(p - vec3(0.0, e, 0.0)),
    noise(p - vec3(e, 0.0, 0.0)) - noise(p + vec3(e, 0.0, 0.0))
  ) / (2.0 * e);
  v += draught * mix(0.3, 0.75, smoothstep(0.1, 0.6, uv.y)) * uDt;
  // A slow current along the floor, one way on the left and the other on the right, meeting off centre.
  v.x += (0.5 - uv.x) * 0.06 * uDt;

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

  smoke *= exp(-uDt * mix(0.1, 0.42, smoothstep(0.25, 0.8, uv.y)));

  // Heat travels with the air and is lost quickly, the hotter the faster. What it leaves behind is smoke.
  float heat = texture(uSmoke, from).y;
  float cooled = heat * exp(-uDt * (0.72 + 1.15 * heat));
  smoke += (heat - cooled) * 0.9 * max(0.0, 1.0 - smoke / 1.7);
  heat = cooled;

  // The fire bed: tongues of uneven size that wander along the floor, fiercest in the middle.
  vec2 at = vec2(uv.x * uAspect, uv.y);
  float bed = noise(vec3(at.x * 3.4, at.y * 5.0 - uTime * 0.7, uTime * 0.55));
  float tongue = noise(vec3(at.x * 11.0, at.y * 9.0 - uTime * 1.6, uTime * 1.3));
  float centre = exp(-pow((uv.x - 0.5) / 0.26, 2.0));
  float fire = smoothstep(0.5, 0.84, bed * 0.8 + tongue * 0.36) * (0.85 + 0.3 * centre);
  float floorLine = smoothstep(0.085, 0.012, uv.y);
  heat += fire * floorLine * max(0.0, 1.0 - heat / 1.5) * 9.0 * uDt;

  // Smoke machines: banks of it roll in low down and in the wings, all the time, so the room never clears.
  float bank = noise(vec3(at.x * 1.7 + uTime * 0.05, at.y * 3.2, uTime * 0.13));
  float wings = smoothstep(0.24, 0.5, abs(uv.x - 0.5));
  float reach = smoothstep(mix(0.62, 0.9, wings), 0.05, uv.y);
  smoke += smoothstep(0.44, 0.66, bank) * reach * 0.16 * max(0.0, 1.0 - smoke / 0.8) * uDt;
  result = vec4(smoke, heat, 0.0, 1.0);
}
`

/**
 * What you see, one depth at a time: haze lit from below by the fire that
 * drives it. The page gets two depths at once, one far and fine, one near and
 * soft; the hero takes the other two for the space around him. Premultiplied.
 */
export const SHOW = /* glsl */ `${HEAD}${NOISE}
uniform sampler2D uSmoke;
uniform vec2 uTexel;
uniform float uTime;
uniform int uLayer;     // 0 the page, 1 behind him, 2 in front of him
uniform float uBlaze;   // 1 in the opening frame, less behind text
uniform vec2 uShift;    // parallax, in screens
uniform float uGathered; // 0 before the smoke has come in, 1 when it is all there

/** Smoke and heat with their edges softened, so they read as gas and not as a solid. */
vec2 soft(vec2 at, float radius) {
  vec2 r = uTexel * radius;
  return 0.28 * texture(uSmoke, at).xy + 0.12 * (
    texture(uSmoke, at + vec2(r.x, 0.0)).xy + texture(uSmoke, at - vec2(r.x, 0.0)).xy +
    texture(uSmoke, at + vec2(0.0, r.y)).xy + texture(uSmoke, at - vec2(0.0, r.y)).xy
  ) + 0.06 * (
    texture(uSmoke, at + r * 0.7).xy + texture(uSmoke, at - r * 0.7).xy +
    texture(uSmoke, at + vec2(r.x, -r.y) * 0.7).xy + texture(uSmoke, at + vec2(-r.x, r.y) * 0.7).xy
  );
}

/** One sheet of haze: where to look in the simulation, and how far out of focus it is. */
vec4 haze(vec2 at, float blur, float density, float height, vec3 bright) {
  at.y = clamp(at.y, 0.004, 1.0);
  vec2 gas = soft(at, blur);
  float thick = 1.0 - exp(-gas.x * density);
  // The light comes from below: smoke with more smoke under it is in its shadow.
  float under = soft(at - vec2(0.0, 0.045), blur + 7.0).x;
  float lit = exp(-1.7 * under) * 0.85 + 0.24;
  float ember = soft(at - vec2(0.0, 0.03), 26.0).y;
  float light = lit * (0.2 + 0.72 * exp(-height * 2.3)) + ember * 0.5;
  vec3 colour = mix(vec3(0.075, 0.004, 0.006), bright, clamp(light, 0.0, 1.0));
  colour += vec3(0.2, 0.11, 0.02) * smoothstep(0.35, 1.1, ember) * exp(-height * 5.0);
  float alpha = thick * mix(0.5, 0.92, clamp(light, 0.0, 1.0));
  return vec4(colour * alpha, alpha);
}

vec4 over(vec4 front, vec4 back) {
  return front + back * (1.0 - front.a);
}

void main() {
  vec2 at = uv + uShift;
  vec4 sheet;
  if (uLayer == 0) {
    vec4 far = haze(vec2((at.x - 0.5) * 0.98 + 0.5, at.y * 1.05), 1.6, 1.5, uv.y, vec3(0.84, 0.026, 0.016));
    vec4 near = haze(vec2(0.86 - (at.x + uShift.x * 2.0) * 0.6, at.y * 0.7 + 0.05), 9.0, 1.1, uv.y, vec3(0.84, 0.026, 0.016));
    // Behind text only the edges of the room keep their smoke.
    float middle = exp(-pow((uv.x - 0.5) / 0.34, 2.0)) * smoothstep(0.1, 0.5, uv.y);
    sheet = over(near * 0.62, far * (1.0 - middle * 0.62)) * smoothstep(0.9, 0.05, uv.y) * mix(0.5, 0.7, uBlaze);
  } else if (uLayer == 1) {
    // Drifts across the word and behind him, bright where the fire catches it.
    sheet = haze(vec2(0.93 - at.x * 0.84, at.y * 0.95 + 0.03), 2.6, 1.5, uv.y * 0.55, vec3(1.0, 0.2, 0.11)) * smoothstep(0.7, 0.1, uv.y) * 0.55;
  } else {
    // Thickest at his feet; the corners, where the words stand, stay calmer.
    float feet = exp(-pow((uv.x - 0.5) / 0.27, 2.0));
    sheet = haze(vec2((at.x - 0.5) * 0.5 + 0.54, at.y * 0.55 + 0.06), 7.0, 2.0, uv.y, vec3(1.0, 0.09, 0.05)) * smoothstep(0.42, 0.02, uv.y) * mix(0.3, 0.72, feet);
  }
  sheet *= uGathered;
  // About one 8-bit step of noise so soft gradients never band.
  float dither = (hash(vec3(gl_FragCoord.xy, uTime)) - 0.5) * (1.6 / 255.0);
  result = max(sheet + dither * step(0.002, sheet.a), 0.0);
}
`
