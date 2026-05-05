precision highp float;
uniform float u_time;
uniform vec2 u_resolution;
uniform float u_low;
uniform float u_mid;
uniform float u_high;
uniform float u_beat;
uniform float u_bpm;

float hash(float x) {
  return fract(sin(x * 12.9898) * 43758.5453);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  float b = floor(uv.x * 32.0);
  float h = hash(b + floor(u_time * 2.0)) * (0.3 + u_low * 0.7 + u_mid * 0.5);
  float bar = step(uv.y, h);
  vec3 col = mix(vec3(0.02), vec3(1.0, 0.95, 0.85), bar);
  col.r += step(0.5, fract(u_beat)) * 0.3 * bar;
  gl_FragColor = vec4(col, 1.0);
}
