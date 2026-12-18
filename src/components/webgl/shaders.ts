/**
 * Particle field shaders. Coordinates are CSS px with the origin at the stage center, y up
 * (orthographic camera, zoom 1). Colors are sRGB values written straight to the sRGB canvas.
 *
 * - position.xy: chaos "home" in [-1, 1], scaled by uChaosHalf around uChaosCenter
 * - aTarget.xy: point on the S, normalized by the mark height; aTarget.z: 1 on the folded tails
 * - aColor: the official isotype's own pixel colour at that target (sRGB)
 * - aSeed: per-particle randomness
 * - uRest: 0..1 crossfade to the official raster once converged (particles fade out)
 */
export const vertexShader = /* glsl */ `
uniform float uTime;
uniform float uRest;
uniform float uProgress;
uniform vec2 uMarkCenter;
uniform float uMarkScale;
uniform vec2 uChaosCenter;
uniform vec2 uChaosHalf;
uniform vec3 uPointer;
uniform vec4 uTextRect;
uniform float uPixelRatio;
uniform float uSize;
uniform vec3 uChaos;

attribute vec3 aTarget;
attribute vec4 aSeed;
attribute vec3 aColor;

varying vec3 vColor;
varying float vAlpha;

vec2 drift(vec2 s, float t) {
  return vec2(
    sin(t * (0.19 + s.x * 0.31) + s.y * 6.2831) + 0.5 * sin(t * (0.47 + s.y * 0.37) + s.x * 11.0),
    cos(t * (0.16 + s.y * 0.29) + s.x * 6.2831) + 0.5 * cos(t * (0.43 + s.x * 0.33) + s.y * 9.0)
  );
}

float sdBox(vec2 p, vec4 r) {
  vec2 c = vec2(r.x + r.y, r.z + r.w) * 0.5;
  vec2 h = vec2(r.y - r.x, r.w - r.z) * 0.5;
  vec2 d = abs(p - c) - h;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

void main() {
  // Chaos: a drifting home position.
  vec2 chaos = uChaosCenter + position.xy * uChaosHalf;
  chaos += drift(aSeed.xy, uTime) * (14.0 + aSeed.z * 38.0);

  // Order: a point on the S, breathing by a pixel.
  vec2 target = uMarkCenter + aTarget.xy * uMarkScale;
  target += drift(aSeed.zw, uTime * 0.7) * 0.9;

  // Position along the mark diagonal (0 top-right, 1 bottom-left): drives color and timing.
  float g = clamp(dot(aTarget.xy - vec2(0.36, 0.5), vec2(-0.36, -0.5)) / 0.7592, 0.0, 1.0);

  // Each particle converges on its own schedule, the S assembling top to bottom like a stroke.
  // Paths curve instead of running straight.
  float delay = (aSeed.w * 0.55 + g * 0.45) * 0.42;
  float p = clamp((uProgress - delay) / 0.58, 0.0, 1.0);
  p = p * p * (3.0 - 2.0 * p);
  vec2 dir = target - chaos;
  vec2 perp = vec2(-dir.y, dir.x);
  vec2 pos = mix(chaos, target, p) + perp * sin(p * 3.14159) * (aSeed.x - 0.5) * 0.4;

  // The cursor pushes particles away; much less once they belong to the system.
  vec2 away = pos - uPointer.xy;
  float d = length(away);
  float push = uPointer.z * smoothstep(150.0, 0.0, d) * (1.0 - 0.8 * p);
  pos += (away / max(d, 0.001)) * push * 64.0;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 0.0, 1.0);

  float size = mix(uSize * (0.55 + aSeed.y * 1.15), uSize * (0.92 + aSeed.y * 0.22), p);
  gl_PointSize = size * uPixelRatio;

  // The official mark's own colours: cyan → blue → violet, dark indigo on the folds.
  vec3 brand = aColor;
  vec3 grey = uChaos * (0.75 + aSeed.z * 0.5);
  vColor = mix(grey, brand, smoothstep(0.15, 0.95, p));

  // Keep the copy readable: chaos fades where it would sit behind the text.
  float clear = smoothstep(-24.0, 90.0, sdBox(pos, uTextRect));
  float chaosAlpha = (0.32 + aSeed.z * 0.4) * mix(0.18, 1.0, clear);
  vAlpha = mix(chaosAlpha, 0.96, p) * (1.0 - uRest);
}
`;

export const fragmentShader = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;

void main() {
  float r = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.3, r) * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vColor, a);
}
`;
