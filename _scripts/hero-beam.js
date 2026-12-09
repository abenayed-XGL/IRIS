/*
  Homepage hero (see _includes/hero-chamber.html).

  A live simulation of the field radiated by the panel antenna in the chamber photo, drawn on the GPU.
  A linear array of N elements lies along the face of the panel. Each element is fed with the phase that
  focuses the array on a point near the probe (near-field focusing), so the summed field converges on
  that point. The focus sweeps slowly in elevation and the probe lights up when the focus lands on it.

  Every pixel shows the photo, darkened, plus:
    - the absorbers lit in proportion to the field intensity |E|^2,
    - the wavefronts of Re{E e^(-jwt)} travelling toward the focus.

  Coordinates are photo pixels (the photo file is 2000 x 1500).
  Without WebGL the section keeps its CSS background (the photo). Reduced motion draws one still frame.
*/
document.addEventListener("DOMContentLoaded", function () {
  var host = document.querySelector(".cine");
  if (!host) return;
  var cv = host.querySelector("canvas");
  var gl = cv.getContext("webgl", { antialias: false, alpha: false });
  if (!gl) return;

  var A = [715, 590], B = [819, 1165]; // ends of the array, along the face of the panel
  var PROBE = [1862, 866]; // probe antenna on the tripod
  var LAMBDA = 56, OMEGA = 5.0; // wavelength (photo px) and animation speed (rad/s)

  var VS = "attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }";
  var FS = [
    "precision highp float;",
    "uniform sampler2D uTex; uniform vec2 uRes; uniform float uDpr; uniform vec2 uO; uniform float uSc;",
    "uniform vec2 uA; uniform vec2 uB; uniform vec2 uFocus; uniform vec2 uProbe;",
    "uniform float uK; uniform float uT; uniform float uW; uniform float uAlign;",
    "const int N = 24;",
    "void main(){",
    "  vec2 css = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;",
    "  vec2 scr = css / (uRes / uDpr);",
    "  vec2 p = (css - uO) / uSc;",
    "  vec3 ph = texture2D(uTex, clamp(p / vec2(2000.0, 1500.0), 0.0, 1.0)).rgb;",
    // the room, graded dark and cool, quieter at the top (text) and on the left (rack)
    "  float l = dot(ph, vec3(0.299, 0.587, 0.114));",
    "  vec3 col = mix(vec3(l), ph, 0.85);",
    "  col = ((col - 0.5) * 1.08 + 0.5) * 0.5;",
    "  col = mix(col, vec3(0.031, 0.118, 0.235), 0.3);",
    "  vec3 navy = vec3(0.016, 0.043, 0.082);",
    "  float v = scr.y < 0.42 ? mix(0.88, 0.25, scr.y / 0.42) : (scr.y < 0.8 ? mix(0.25, 0.2, (scr.y - 0.42) / 0.38) : mix(0.2, 0.9, (scr.y - 0.8) / 0.2));",
    "  col = mix(col, navy, v);",
    "  col = mix(col, navy, 0.75 * clamp(1.0 - scr.x / 0.24, 0.0, 1.0));",
    // field of the array, focused on uFocus
    "  vec2 t = uB - uA; vec2 tn = normalize(t); vec2 n = vec2(-tn.y, tn.x);",
    "  vec2 C = 0.5 * (uA + uB); if (dot(uProbe - C, n) < 0.0) n = -n;",
    "  float re = 0.0, im = 0.0, ws = 0.0;",
    "  for (int i = 0; i < N; i++) {",
    "    float s = (float(i) + 0.5) / float(N);",
    "    vec2 q = uA + t * s;",
    "    float w = 0.3 + 0.7 * sin(3.14159 * s) * sin(3.14159 * s);",
    "    float f = uK * (length(p - q) - length(uFocus - q));",
    "    re += w * cos(f); im += w * sin(f); ws += w;",
    "  }",
    "  float af = sqrt(re * re + im * im) / ws;",
    "  float R = length(p - C);",
    "  float mask = smoothstep(-5.0, 70.0, dot(p - C, n)) * smoothstep(1700.0, 1150.0, R);",
    "  float I = pow(af, 0.9) * mask;",
    // absorbers lit by the field, a little haze, and the wavefronts
    "  vec3 lit = ph * 1.35; lit = mix(vec3(dot(lit, vec3(0.299, 0.587, 0.114))), lit, 1.25) + vec3(0.04, 0.12, 0.26);",
    "  col += lit * I * 0.7;",
    "  col += vec3(0.16, 0.45, 1.0) * I * 0.22;",
    "  float crest = pow(0.5 + 0.5 * cos(atan(im, re) - uT * uW), 6.0);",
    "  col += vec3(0.78, 0.93, 1.0) * crest * pow(af, 1.6) * mask * 0.32;",
    // dust in the air, visible only where the field is strong
    "  vec2 cell = floor(p / 11.0);",
    "  float h = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);",
    "  if (h > 0.975) {",
    "    vec2 cp = (cell + 0.5 + 0.3 * vec2(sin(h * 40.0 + uT * 0.3), cos(h * 70.0 + uT * 0.25))) * 11.0;",
    "    col += vec3(0.85, 0.95, 1.0) * smoothstep(1.8, 0.0, length(p - cp)) * I * (0.6 + 0.4 * sin(uT * 2.0 + h * 90.0)) * 1.3;",
    "  }",
    // the probe glows when the focus is on it
    "  float d = length(p - uProbe);",
    "  col += vec3(0.75, 0.9, 1.0) * exp(-d * d / 7200.0) * uAlign * 0.85;",
    "  gl_FragColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  function shader(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  }
  var vs = shader(gl.VERTEX_SHADER, VS), fs = shader(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return;
  var prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  var U = {};
  ["uTex", "uRes", "uDpr", "uO", "uSc", "uA", "uB", "uFocus", "uProbe", "uK", "uT", "uW", "uAlign"].forEach(function (k) {
    U[k] = gl.getUniformLocation(prog, k);
  });
  gl.uniform2fv(U.uA, A);
  gl.uniform2fv(U.uB, B);
  gl.uniform2fv(U.uProbe, PROBE);
  gl.uniform1f(U.uK, (2 * Math.PI) / LAMBDA);
  gl.uniform1f(U.uW, OMEGA);
  gl.uniform1i(U.uTex, 0);

  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ready = false, visible = true, running = false, W = 0, H = 0;

  function size() {
    W = cv.clientWidth;
    H = cv.clientHeight;
    if (!W || !H) return;
    var phone = W / H < 1;
    var dpr = Math.min(window.devicePixelRatio || 1, phone ? 1.25 : 1.5);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    gl.viewport(0, 0, cv.width, cv.height);
    // cover the section with the photo, keeping the antenna and the beam in view
    var sc = Math.max(W / (phone ? 1300 : 1720), H / 1500);
    var fx = phone ? 950 : 1150, fy = phone ? 870 : 760;
    var ox = Math.min(0, Math.max(W - 2000 * sc, W * 0.5 - fx * sc));
    var oy = Math.min(0, Math.max(H - 1500 * sc, H * (phone ? 0.62 : 0.56) - fy * sc));
    gl.uniform2f(U.uRes, cv.width, cv.height);
    gl.uniform1f(U.uDpr, dpr);
    gl.uniform2f(U.uO, ox, oy);
    gl.uniform1f(U.uSc, sc);
  }

  function draw(ms) {
    // the focus sweeps in elevation and rests on the probe at the middle of each sweep
    var s = Math.sin(ms / 3400), off = 170 * s * s * s;
    gl.uniform2f(U.uFocus, PROBE[0], PROBE[1] + off);
    gl.uniform1f(U.uAlign, Math.exp(-(off * off) / (2 * 22 * 22)));
    gl.uniform1f(U.uT, ms / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function loop(ms) {
    if (!visible || still) { running = false; return; }
    draw(ms);
    requestAnimationFrame(loop);
  }
  function start() {
    if (!ready) return;
    if (still) { draw(0); return; }
    if (!running && visible) { running = true; requestAnimationFrame(loop); }
  }

  var img = new Image();
  img.onload = function () {
    var tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    ready = true;
    size();
    start();
  };
  img.src = cv.dataset.src;

  window.addEventListener("resize", function () { size(); if (still && ready) draw(0); });
  // stop drawing while the hero is scrolled out of view
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; start(); }).observe(host);
  }
});
