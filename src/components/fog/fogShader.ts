export const FOG_VERTEX = /* glsl */ `
attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`

/**
 * Shared by every fog layer: value noise, fbm, and the pointer "stir".
 *
 * Space is measured in viewport heights (uUnit = canvas pixels per viewport
 * height), so noise scale and pointer reach look the same on every layer and
 * every screen, whatever the canvas resolution.
 */
const common = (octaves: number) => /* glsl */ `
precision mediump float;

uniform vec2 uResolution;
uniform float uUnit;
uniform float uTime;
uniform vec2 uPointer;   // canvas pixels
uniform vec2 uStir;      // pointer velocity, viewport heights per second
uniform float uPresence; // 0..1, fades out while the pointer is idle

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

const mat2 ROTATE = mat2(1.6, 1.2, -1.2, 1.6);

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < ${octaves}; i++) {
    value += amplitude * noise(p);
    p = ROTATE * p;
    amplitude *= 0.5;
  }
  return value;
}

vec2 toSpace(vec2 px) {
  return (px - 0.5 * uResolution) / uUnit;
}

/*
 * The pointer stirs the smoke: the field swirls around it (harder the faster
 * it moves) and is dragged along the direction of travel. Once the pointer
 * stops, its velocity eases to zero and the smoke settles back.
 */
vec2 stir(vec2 p, out float influence) {
  vec2 centre = toSpace(uPointer);
  vec2 d = p - centre;
  influence = exp(-dot(d, d) / 0.045) * uPresence;
  vec2 velocity = uStir * min(1.0, 2.5 / max(length(uStir), 0.001));
  float angle = influence * (0.3 + 0.75 * length(velocity));
  float s = sin(angle);
  float c = cos(angle);
  return centre + mat2(c, s, -s, c) * d - velocity * influence * 0.1;
}

// About one 8-bit step of noise so soft gradients never band.
float dither() {
  return (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * (1.5 / 255.0);
}
`

/**
 * Site-wide red stage smoke behind the content, lit from above like haze in a
 * projector beam. Two layers of domain-warped noise (fine wisps and slow
 * banks) billow and drift, rise with the page at a quarter of its speed
 * (depth parallax), and pool toward the bottom of the screen.
 * Output is premultiplied alpha over the page's black background.
 */
export const backFogFragment = (octaves: number) => /* glsl */ `
${common(octaves)}
uniform float uScroll;

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float influence;
  vec2 p = stir(toSpace(gl_FragCoord.xy), influence);
  float t = uTime;

  vec2 drift = vec2(t * 0.035, -uScroll * 0.24 - t * 0.012);
  vec2 warp = vec2(
    fbm(p * 1.25 + drift + vec2(0.0, t * 0.03)),
    fbm(p * 1.25 + drift * 1.3 + vec2(5.2, 1.3) - vec2(t * 0.025, 0.0))
  );
  float wisps = fbm(p * 1.6 + 2.1 * warp + drift * 1.5);
  float banks = fbm(p * 0.55 + vec2(-t * 0.02, 0.0) + drift * 0.55 + 9.1);

  float density = smoothstep(0.4, 0.78, wisps) * 0.95 + smoothstep(0.4, 0.78, banks) * 0.5;

  float depthFromTop = 1.0 - uv.y;
  density *= 0.45 + 0.75 * smoothstep(0.0, 1.0, depthFromTop);

  // Soft edge falloff instead of a separate vignette layer.
  vec2 edge = uv - 0.5;
  density *= 1.0 - smoothstep(0.45, 0.95, length(edge * vec2(0.9, 1.1)));

  // The pointer parts the haze a little where it passes.
  density *= 1.0 - 0.4 * influence;

  // Backlight: a wide cone from the top centre brightens the haze it passes through.
  float beam = exp(-pow(edge.x / (0.2 + 0.25 * depthFromTop), 2.0)) * (0.35 + 0.65 * uv.y);

  // Deep crimson in the shadows, hot orange-red in the beam, darker red pooling low.
  vec3 haze = mix(vec3(0.6, 0.04, 0.03), vec3(1.0, 0.27, 0.14), beam * 0.85);
  haze = mix(haze, vec3(0.72, 0.02, 0.02), smoothstep(0.55, 1.0, depthFromTop) * 0.5);

  float alpha = clamp(density * (0.26 + 0.3 * beam), 0.0, 0.5);
  alpha = max(alpha + dither(), 0.0);
  gl_FragColor = vec4(haze * alpha, alpha);
}
`

/**
 * Foreground smoke for the hero, drawn in front of the portrait and behind the
 * text. Two bands of rising smoke:
 *  - A hugs the portrait's foot, so the photo can stay solid with no visible crop;
 *  - B rides the seam between the hero and the next section and swells into a
 *    wall as the hero scrolls away (uSwell 0 to 1), carrying the page through
 *    the transition.
 * Band positions are in viewport heights above the canvas bottom.
 */
export const heroSmokeFragment = (octaves: number) => /* glsl */ `
${common(octaves)}
uniform float uBandA;
uniform float uBandB;
uniform float uSwell;
uniform float uHeight;

void main() {
  float influence;
  vec2 p = stir(toSpace(gl_FragCoord.xy), influence);
  float y = gl_FragCoord.y / uUnit;
  float t = uTime;

  // Sampling further down over time makes the pattern climb: smoke rising.
  vec2 rise = vec2(0.015 * t, -0.075 * t);
  vec2 warp = vec2(
    fbm(p * 1.4 + rise),
    fbm(p * 1.4 + rise * 1.2 + vec2(3.1, 7.4))
  );
  float n = fbm(p * 2.1 + 1.8 * warp + rise * 1.4);

  // Ragged band edges that billow with the noise.
  float wobble = (n - 0.5) * (0.3 + 0.3 * uSwell);

  // Climbs well up the torso, so the figure stands in the smoke rather than on it.
  float dA = y - (uBandA + 0.08) + wobble;
  float bandA = exp(-dA * dA / (dA > 0.0 ? 0.05 : 0.08));
  // Band A belongs to the hero: it never spills past the seam (band B covers that).
  bandA *= smoothstep(uBandB - 0.04, uBandB + 0.1, y + wobble * 0.5);

  float widthB = 0.14 + 0.32 * uSwell;
  // Centred a little above the seam: it swallows the hero, and only its tail
  // reaches over the next section's heading.
  float dB = y - (uBandB + 0.12) + wobble;
  float bandB = exp(-dB * dB / (widthB * widthB)) * (0.55 + 0.45 * uSwell);

  float mask = max(bandA, bandB);
  // Fade out well before the overhang ends, and at the hero's top edge.
  mask *= smoothstep(0.04, 0.3, y) * smoothstep(0.0, 0.12, uHeight - y);

  float density = smoothstep(0.3, 0.8, n) * mask;
  density = max(density, mask * smoothstep(0.12, 0.6, n) * uSwell);
  density *= 1.0 - 0.55 * influence;

  float light = smoothstep(0.42, 0.9, n);
  vec3 colour = mix(vec3(0.4, 0.02, 0.02), vec3(1.0, 0.24, 0.11), light * 0.8);

  float alpha = clamp(density * (0.72 + 0.22 * uSwell), 0.0, 0.8 + 0.12 * uSwell);
  alpha = max(alpha + dither(), 0.0);
  gl_FragColor = vec4(colour * alpha, alpha);
}
`
