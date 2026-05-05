precision highp float;
uniform float u_time;
uniform vec2 u_resolution;
uniform float u_low;
uniform float u_mid;
uniform float u_high;
uniform float u_beat;
uniform float u_bpm;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  vec2 g = floor(uv * (20.0 + u_high * 40.0) + u_time * 8.0);
  float h = hash(g + floor(u_time * 4.0));
  vec3 col = vec3(h) * (0.3 + u_low * 0.7);
  if (h > 0.95) col = vec3(1.0, 0.2, 0.0);
  gl_FragColor = vec4(col, 1.0);
}
