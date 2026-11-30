/**
 * Fragment shaders for the art layer. Each one is a whole artwork drawn per pixel:
 *
 *  ribbons   a staircase of soft light bands that enter from one side (navy → blue → lime → ice → surface)
 *  spectrum  a fan of visible-light bands opening from a dark corner, a slow wave running across it
 *  reeded    lime and navy light flowing behind fluted (reeded) glass
 *  prism     radial light refracted through a grid of glass panes, chromatic split per channel
 *
 * All share: R (canvas px), T (seconds), BG (the theme surface, so the art melts into it), DARK, M (pointer,
 * eased, 0..1), DPR and FLIP. Grain is static (hashed from the pixel), so it reads as print, not TV noise.
 */

export type ShaderKind = "ribbons" | "spectrum" | "reeded" | "prism";

export const VERT = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0., 1.); }
`;

const HEAD = `
precision highp float;
uniform vec2 R;
uniform float T;
uniform vec3 BG;
uniform float DARK;
uniform vec2 M;
uniform float DPR;
uniform float FLIP;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * .1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float grain() { return hash(floor(gl_FragCoord.xy / max(1., DPR * .75))) - .5; }
`;

const RIBBONS = `
vec3 ramp(float s) {
  vec3 c = vec3(.11, .10, .21);                         // navy ink
  c = mix(c, vec3(.20, .42, .95), smoothstep(.00, .28, s)); // blue
  c = mix(c, vec3(.59, 1.0, .26), smoothstep(.22, .50, s)); // Solo lime
  return mix(c, vec3(.55, .90, 1.0), smoothstep(.46, .72, s)); // ice
}
void main() {
  vec2 fc = gl_FragCoord.xy;
  float W = R.x / R.y;
  float x = fc.x / R.y;
  float y = 1. - fc.y / R.y;            // 0 top, 1 bottom
  if (FLIP > .5) x = W - x;
  float K = clamp(W * .3, 1., 2.2);     // wide banners spread the stairs further
  x /= K;
  const float N = 7.;
  float i = floor(y * N);
  float v = fract(y * N);
  // each lower band reaches further in; a slow wave travels down the stairs, the pointer leans it
  float lean = (M.x - .5) * .08;
  float front = .1 + i * .12 + .05 * sin(T * .45 - i * .75) + lean * (i / N);
  float s = (x - front + (v - .5) * .34) / (.75 + i * .05);
  vec3 col = ramp(s);
  // the band above casts a soft shadow on the top of each band
  float lit = 1. - smoothstep(.64, 1., s);
  col = mix(col, col * mix(.78, 1., smoothstep(0., .5, v)), lit);
  col += grain() * .08;
  // fade to transparent rather than to a colour: the real surface shows through, so it can never mismatch
  gl_FragColor = vec4(col * lit, lit);
}
`;

const SPECTRUM = `
vec3 band(float i) {
  if (i < .5) return vec3(.27, .13, .80);
  if (i < 1.5) return vec3(.22, .34, .93);
  if (i < 2.5) return vec3(.16, .62, .98);
  if (i < 3.5) return vec3(.20, .86, .84);
  if (i < 4.5) return vec3(.56, .93, .38);
  if (i < 5.5) return vec3(.99, .84, .24);
  if (i < 6.5) return vec3(.99, .57, .17);
  if (i < 7.5) return vec3(.95, .27, .24);
  return vec3(.70, .11, .30);
}
void main() {
  vec2 fc = gl_FragCoord.xy;
  vec2 piv = vec2(R.x + .14 * R.y, -.30 * R.y);   // just past the bottom-right corner
  vec2 p = (fc - piv) / R.y;
  float a = atan(p.y, p.x);
  float sway = .035 * sin(T * .22) + (M.x - .5) * .06;
  const float N = 9.;
  float t = clamp((a - 1.62 - sway) / 1.42, 0., .9999) * N;
  float i = floor(t), f = fract(t);
  float d = length(p);
  // the dark corner's edge ripples band by band
  float r0 = .86 + .045 * (1. - i / N) + .03 * sin(T * .5 - i * .65);
  float s = (d - r0) / (.95 + .09 * i);
  vec3 c = band(i);
  vec3 col = mix(c * .32, c, smoothstep(0., .16, s));
  col = mix(col, c + (1. - c) * .55, smoothstep(.14, 1., s));   // lighten toward the far end…
  float lit = 1. - smoothstep(.2, 1.05, s);                     // …while fading out over the surface
  col *= mix(.78, 1., smoothstep(0., .7, f));
  col += grain() * .085;
  float edge = smoothstep(r0 - .003, r0 + .003, d);
  vec3 ink = vec3(.10, .09, .13) + grain() * .05;
  col = mix(ink, col, edge);
  float alpha = mix(1., lit, edge);
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

const REEDED = `
void main() {
  vec2 fc = gl_FragCoord.xy;
  float W = R.x / R.y;
  float reed = 8. * DPR;
  float k = fract(fc.x / reed);          // position across one reed, 0..1
  float lens = k - .5;
  vec2 q = fc / R.y;
  q.x -= lens * (reed / R.y) * 2.4;      // each reed magnifies its own slice
  q.y += lens * .07;                     // and shifts it: the serrated, stepped edges
  vec2 m = (M - .5) * vec2(.3, .22);
  float t = T * .2;
  float x = q.x / W;
  // a lime stream rising left to right in an S, with a second, fainter one below
  float curve = -.12 + x * .62 + .12 * sin(x * 4.2 - t * 1.4) + m.y;
  float lime = exp(-pow((q.y - curve) * 4.2, 2.));
  float curve2 = curve - .42 + .08 * sin(x * 5. + t);
  lime += .55 * exp(-pow((q.y - curve2) * 5., 2.)) * smoothstep(.2, .9, x);
  vec2 g = q - vec2(W * .98 + m.x, .3 + .1 * sin(t * .9));
  float glow = exp(-dot(g, g) * 3.2);
  vec2 n = q - vec2(W * .12 + .1 * sin(t), .2);
  float navy = exp(-dot(n, n) * 3.5);
  vec3 col = vec3(.008, .01, .014);
  col = mix(col, vec3(.07, .22, .36), navy);
  col = mix(col, vec3(.70, .95, .22), clamp((lime + glow * .8) * .9, 0., 1.));
  // keep the top-left deep, where text sits
  float vig = smoothstep(.0, 1.1, x * .95 + (1. - fc.y / R.y) * .85);
  col *= mix(.22, 1., vig);
  // glass: a dark seam between reeds and a soft specular line on each
  float seam = smoothstep(0., .18, k) * smoothstep(1., .8, k);
  col *= mix(.35, 1., seam);
  col += pow(max(0., 1. - abs(k - .28) * 3.5), 6.) * (.02 + col * .3);
  col += grain() * .05;
  gl_FragColor = vec4(col, 1.);
}
`;

const PRISM = `
vec3 hue(float h) { return .5 + .5 * cos(6.2832 * (h + vec3(0., .33, .67))); }
vec3 scene(vec2 p, float t) {
  float r = length(p);
  float a = atan(p.y, p.x);
  // thin beams of light radiating from the source, slowly turning
  float beams = pow(.5 + .5 * sin(a * 11. + t * .3 + sin(a * 2. - t * .15) * 1.2), 6.);
  float fall = exp(-r * 1.1) * smoothstep(.04, .45, r);
  vec3 c = pow(hue(a / 6.2832 * 2. + t * .01 + r * .25), vec3(1.3));
  return c * beams * fall * 3.2;
}
void main() {
  vec2 fc = gl_FragCoord.xy;
  vec2 p = (fc - .5 * R) / R.y;
  p -= (M - .5) * vec2(R.x / R.y, 1.) * .3;   // the light source follows the pointer
  // tall, narrow glass slats; rows are only a faint break
  vec2 cell = vec2(.105, .36);
  vec2 id = floor(p / cell);
  vec2 lp = fract(p / cell);
  vec2 cc = (id + .5) * cell;
  float lean = clamp(cc.x * 2.2, -1., 1.);
  vec2 off = (p - cc) * vec2(-.42, -.2);
  off.y += (lp.x - .5) * lean * .14;          // each slat is cut on a slant: parallelogram facets
  vec3 col;
  col.r = scene(p + off, T).r;
  col.g = scene(p + off * 1.1, T).g;
  col.b = scene(p + off * 1.22, T).b;
  float gx = smoothstep(0., .1, lp.x) * smoothstep(1., .94, lp.x);
  float gy = smoothstep(0., .015, lp.y) * smoothstep(1., .985, lp.y);
  col *= gx * mix(.7, 1., gy);
  col += pow(lp.x, 22.) * .6 * (col + .02);    // bright bevel on one edge of each slat
  col += vec3(.016, .012, .022);
  col += grain() * .05;
  gl_FragColor = vec4(col, 1.);
}
`;

export const FRAGS: Record<ShaderKind, string> = {
  ribbons: HEAD + RIBBONS,
  spectrum: HEAD + SPECTRUM,
  reeded: HEAD + REEDED,
  prism: HEAD + PRISM,
};

/** What shows if WebGL is unavailable or the context is lost: a CSS sketch of the same idea. */
export const FALLBACK: Record<ShaderKind, string> = {
  ribbons: "linear-gradient(100deg, transparent 40%, #55e5ff 62%, #96ff43 74%, #3369f2 86%, #1c1a36)",
  spectrum: "conic-gradient(from 270deg at 105% 115%, #b31c4d, #f2453d, #fd9230, #fdd63d, #8eed61, #33dbd6, #299ef9, #3857ed, #4521cc 25%, transparent 26%)",
  reeded: "radial-gradient(60% 70% at 90% 60%, #a8f53d, transparent), radial-gradient(50% 60% at 15% 85%, #0f3150, transparent), #030405",
  prism: "radial-gradient(circle at 50% 50%, #ff7a3d33, transparent 60%), conic-gradient(from 0deg, #ff4fd8, #ffb03d, #4fd8ff, #8a5cff, #ff4fd8) center / 100% 100%, #060508",
};
