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
  float v = sin(a * 6.0 + log(r) * 8.0 + u_time * 2.0 + u_low * 4.0);
  vec3 col = 0.5 + 0.5 * cos(vec3(0.0, 2.0, 4.0) + v + u_high * 2.0);
  col *= smoothstep(0.0, 0.1, r);
  gl_FragColor = vec4(col, 1.0);
}
