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
  float r = length(uv);
  float n = 12.0;
  float ring = abs(fract(r * n - u_time * 0.5 - u_low * 2.0) - 0.5);
  float v = smoothstep(0.1, 0.0, ring);
  vec3 col = vec3(v) * (0.6 + 0.4 * sin(u_time + r * 5.0));
  col.r += u_low * 0.6;
  col.b += u_high * 0.5;
  gl_FragColor = vec4(col, 1.0);
}
