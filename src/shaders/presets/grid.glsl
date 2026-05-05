precision highp float;
uniform float u_time;
uniform vec2 u_resolution;
uniform float u_low;
uniform float u_mid;
uniform float u_high;
uniform float u_beat;
uniform float u_bpm;

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  uv.x *= u_resolution.x / u_resolution.y;
  vec2 g = fract(uv * 8.0 + vec2(u_time * 0.2, 0.0)) - 0.5;
  float d = max(abs(g.x), abs(g.y));
  float line = smoothstep(0.5, 0.45, d);
  float pulse = step(0.5, fract(u_beat));
  vec3 col = mix(
    vec3(0.05),
    vec3(1.0, 0.3, 0.1) * pulse + vec3(0.1, 0.6, 1.0) * (1.0 - pulse),
    line
  );
  col += u_low * 0.3;
  gl_FragColor = vec4(col, 1.0);
}
