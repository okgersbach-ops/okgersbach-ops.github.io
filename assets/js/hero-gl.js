/* Generated hero background: anamorphic light streaks at night.
   Zero image or video files, so the site looks finished before you add footage.
   Renders at reduced resolution, pauses off-screen and when the tab is hidden. */

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;

float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

vec3 lamp(float r){
  // low r: tail-light reds and ambers. high r: headlight whites and cool blues.
  vec3 warm = mix(vec3(1.0, 0.16, 0.08), vec3(1.0, 0.58, 0.18), r / 0.5);
  vec3 cool = mix(vec3(0.5, 0.72, 1.0), vec3(0.96, 0.98, 1.0), (r - 0.5) / 0.5);
  return r < 0.5 ? warm : cool;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 m = uMouse - 0.5;
  float hz = 0.47 + m.y * 0.035;
  float dy = uv.y - hz;

  // asphalt haze, brighter at the horizon
  vec3 col = mix(vec3(0.030, 0.034, 0.046), vec3(0.008, 0.009, 0.013), smoothstep(0.0, 0.9, abs(dy) * 1.5));
  col += vec3(0.05, 0.085, 0.16) * exp(-pow(dy * 4.2, 2.0));

  // out-of-focus lights drifting past
  for (int i = 0; i < 3; i++){
    float fi = float(i);
    float sc = 3.2 + fi * 2.4;
    vec2 p = vec2(uv.x * asp + uTime * (0.018 + fi * 0.012) + m.x * 0.06 * (fi + 1.0), uv.y) * sc;
    vec2 id = floor(p);
    vec2 f = fract(p) - 0.5;
    float r = h2(id + fi * 7.3);
    vec2 off = (vec2(h2(id + 3.1), h2(id + 9.7)) - 0.5) * 0.45;
    float d = length(f - off);
    float rad = 0.10 + 0.12 * r;
    float disc = smoothstep(rad, rad * 0.78, d) * step(0.58, r);
    vec3 c = r > 0.82 ? vec3(1.0, 0.34, 0.18) : vec3(0.36, 0.58, 1.0);
    col += c * disc * 0.06 * (1.0 - fi * 0.18) * exp(-pow(dy * 2.2, 2.0));
  }

  // speed streaks
  for (int i = 0; i < 5; i++){
    float fi = float(i);
    float rows = 5.0 + fi * 6.0;
    float y = uv.y * rows + fi * 3.7;
    float id = floor(y);
    float fy = fract(y) - 0.5;
    float r = h2(vec2(id, fi + 1.0));
    float on = step(0.40, r);
    float spd = (0.30 + h2(vec2(id, fi + 9.0)) * 1.3) * (0.55 + fi * 0.34);
    float len = mix(0.28, 1.15, h2(vec2(id, fi + 4.0)));
    float per = mix(1.7, 3.6, h2(vec2(id, fi + 6.0)));
    float x = uv.x * asp + uTime * spd + m.x * 0.07 * (fi + 1.0) + h2(vec2(id, fi)) * 12.0;
    float local = mod(x, per);
    float tail = exp(-local / len * 3.6) * step(local, len * 2.2);
    float head = smoothstep(0.0, 0.02, local);
    float t = 0.035 + 0.05 * h2(vec2(id, fi + 2.0));
    float band = exp(-(fy * fy) / (t * t));
    float glow = 0.22 * exp(-(fy * fy) / (t * t * 14.0));
    float zone = exp(-pow(dy * 1.9, 2.0));
    vec3 c = lamp(h2(vec2(id, fi + 5.0)));
    col += c * (band + glow) * tail * head * on * zone * (0.95 - fi * 0.09);
  }

  // anamorphic flare: the long horizontal blue streak
  float pulse = 0.62 + 0.18 * sin(uTime * 0.7);
  float xf = exp(-pow((uv.x - 0.5 - m.x * 0.12) * 1.25, 2.0));
  float thin = exp(-pow(dy * 150.0, 2.0)) * pulse;
  float soft = exp(-pow(dy * 16.0, 2.0)) * 0.2;
  col += vec3(0.22, 0.52, 1.0) * (thin * 1.25 + soft) * xf;
  col += vec3(0.7, 0.85, 1.0) * exp(-pow(dy * 260.0, 2.0)) * xf * xf * 0.55;

  // tone and vignette
  col = 1.0 - exp(-col * 1.35);
  float vig = smoothstep(1.25, 0.25, length((uv - 0.5) * vec2(asp * 0.75, 1.15)));
  col *= mix(0.55, 1.0, vig);
  col = pow(col, vec3(0.95));
  gl_FragColor = vec4(col, 1.0);
}`;

export function initHeroGL(canvas, { reduce = false } = {}) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    return s;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uTime = gl.getUniformLocation(prog, 'uTime');
  const uMouse = gl.getUniformLocation(prog, 'uMouse');

  const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
  let running = false, raf = 0, t0 = performance.now(), offset = 0, visible = true;

  const resize = () => {
    // Quarter of the pixels is plenty: the look is soft light, not detail.
    const scale = Math.min(window.devicePixelRatio || 1, 1) * 0.7;
    const w = Math.max(2, Math.round(canvas.clientWidth * scale));
    const h = Math.max(2, Math.round(canvas.clientHeight * scale));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const draw = (now) => {
    mouse.x += (mouse.tx - mouse.x) * 0.04;
    mouse.y += (mouse.ty - mouse.y) * 0.04;
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, reduce ? 6.0 : (now - t0) / 1000 + offset);
    gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const loop = (now) => { draw(now); raf = requestAnimationFrame(loop); };
  const play = () => { if (reduce || running || !visible || document.hidden) return; running = true; t0 = performance.now(); raf = requestAnimationFrame(loop); };
  const stop = () => { if (running) offset += (performance.now() - t0) / 1000; running = false; cancelAnimationFrame(raf); };

  const onMove = (e) => { mouse.tx = e.clientX / window.innerWidth; mouse.ty = 1 - e.clientY / window.innerHeight; };
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('resize', () => { resize(); if (!running) draw(performance.now()); });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? play() : stop(); }).observe(canvas);

  resize();
  draw(performance.now());
  play();
  return { stop, play };
}
