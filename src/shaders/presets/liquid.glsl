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
  for (float i = 1.0; i < 5.0; i++) {
    uv.x += 0.3 / i * sin(i * 2.5 * uv.y + u_time + u_low * 3.0);
    uv.y += 0.3 / i * cos(i * 2.0 * uv.x + u_time * 0.8);
  }
  vec3 col = 0.5 + 0.5 * sin(u_time + uv.xyx + vec3(0.0, 2.0, 4.0));
  col *= 0.7 + u_mid * 0.6;
  gl_FragColor = vec4(col, 1.0);
}
