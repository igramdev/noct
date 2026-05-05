precision highp float;
uniform float u_time;
uniform vec2 u_resolution;
uniform float u_low;
uniform float u_mid;
uniform float u_high;
uniform float u_beat;
uniform float u_bpm;

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution) / u_resolution.y;
  float a = atan(uv.y, uv.x);
  float r = length(uv);
  float t = u_time * 0.6 + u_low * 2.0;
  float v = sin(1.0 / r * 6.0 + t) * cos(a * 8.0 + t);
  vec3 col = 0.5 + 0.5 * cos(vec3(0.0, 2.0, 4.0) + v + u_mid * 3.0);
  col *= smoothstep(0.0, 0.3, r);
  gl_FragColor = vec4(col, 1.0);
}
