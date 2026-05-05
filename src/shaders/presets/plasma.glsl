precision highp float;
uniform float u_time;
uniform vec2 u_resolution;
uniform float u_low;
uniform float u_mid;
uniform float u_high;
uniform float u_beat;
uniform float u_bpm;

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy * 4.0;
  float t = u_time * 0.5 + u_low;
  float v = sin(uv.x + t) + sin(uv.y * 1.3 + t * 1.1) + sin((uv.x + uv.y) * 0.7 + t * 0.9);
  v += sin(length(uv - 2.0) * 3.0 - t * 2.0) * (0.5 + u_mid);
  vec3 col = 0.5 + 0.5 * cos(vec3(0.0, 2.1, 4.2) + v * 1.5);
  gl_FragColor = vec4(col, 1.0);
}
