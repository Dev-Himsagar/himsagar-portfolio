// Simplex 2D noise — Ian McEwan, Ashima Arts (MIT License). https://github.com/ashima/webgl-noise
const noise = /* glsl */ `
vec3 permute(vec3 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
float snoise(vec2 v){
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
  m = m*m; m = m*m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
`;

/**
 * "An ocean of snow": one grid of points. The near field moves as a slow swell; toward the
 * horizon the same surface rises into ridged peaks. The cursor lifts a soft ripple and warms
 * the points it touches with the accent colour.
 */
export const vertexShader = /* glsl */ `
uniform float uTime;
uniform vec2 uMouse;
uniform float uMouseStrength;
uniform float uSize;
uniform float uPixelRatio;
varying float vAlpha;
varying float vHeat;
${noise}
float ridge(vec2 p){ float n = 1.0 - abs(snoise(p)); return n * n; }

void main(){
  vec3 p = position;
  float t = uTime;
  float far = smoothstep(0.8, -5.0, p.z);

  vec2 q = vec2(p.x * 0.26 + t * 0.006, p.z * 0.34);
  float m = ridge(q + vec2(3.1, 0.0)) * 0.62 + ridge(q * 2.1 + 7.0) * 0.26 + ridge(q * 4.4 - 3.0) * 0.12;
  float mountains = m * pow(far, 1.6) * 2.4;

  float swell = sin(p.x * 0.9 + t * 0.55 + p.z * 0.4) * 0.05
              + sin(p.x * 0.33 - t * 0.32 + p.z * 1.1) * 0.07
              + snoise(vec2(p.x * 0.45 + t * 0.10, p.z * 0.6 - t * 0.07)) * 0.09;
  float sea = swell * (1.0 - far * 0.55);

  float d = distance(p.xz, uMouse);
  float fall = exp(-d * d * 0.75) * uMouseStrength;
  float ripple = fall * (0.20 + 0.07 * sin(d * 6.5 - t * 2.6));

  p.y = mountains + sea + ripple;
  vHeat = fall;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float depth = -mv.z;
  gl_PointSize = uSize * uPixelRatio / depth * (1.0 + fall * 0.6);
  vAlpha = smoothstep(15.0, 5.5, depth) * mix(0.28, 1.0, smoothstep(3.0, 6.5, depth)) * (0.5 + 0.5 * smoothstep(0.0, 1.2, p.y + 0.15));
  vAlpha = max(vAlpha, fall * 0.85);
}
`;

export const fragmentShader = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uAccent;
varying float vAlpha;
varying float vHeat;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  if (r > 0.5) discard;
  float a = smoothstep(0.5, 0.18, r) * vAlpha;
  vec3 col = mix(uColor, uAccent, smoothstep(0.25, 0.85, vHeat));
  gl_FragColor = vec4(col, a);
}
`;
