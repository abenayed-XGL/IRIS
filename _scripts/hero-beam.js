/*
  Homepage hero (see _includes/hero-chamber.html).

  The chamber photo in black and white, in the charcoal and silver of the site's wave banner, with the
  banner's silk-like wave travelling from the face of the panel antenna to the probe on the tripod.
  The strands converge on the probe, the absorbers along the path catch a little light, and the probe
  glows softly. Drawn on the GPU; coordinates are photo pixels (the photo file is 2000 x 1500).
  Without WebGL the section keeps its CSS background (the photo). Reduced motion draws one still frame.
*/
document.addEventListener("DOMContentLoaded", function () {
  var host = document.querySelector(".cine");
  if (!host) return;
  var cv = host.querySelector("canvas");
  var gl = cv.getContext("webgl", { antialias: false, alpha: false });
  if (!gl) return;

  var S = [812, 872]; // face of the panel antenna, where the wave leaves
  var P = [1862, 866]; // probe antenna on the tripod, where it arrives

  var VS = "attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }";
  var FS = [
    "precision highp float;",
    "uniform sampler2D uTex; uniform vec2 uRes; uniform float uDpr; uniform vec2 uO; uniform float uSc;",
    "uniform vec2 uS; uniform vec2 uP; uniform float uT;",
    "float strand(float v, float y, float w) { float d = (v - y) / w; return exp(-d * d); }",
    "void main(){",
    "  vec2 css = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;",
    "  vec2 scr = css / (uRes / uDpr);",
    "  vec2 p = (css - uO) / uSc;",
    "  vec3 ph = texture2D(uTex, clamp(p / vec2(2000.0, 1500.0), 0.0, 1.0)).rgb;",
    // black and white, in the charcoal and silver of the wave banner
    "  float l = pow(dot(ph, vec3(0.299, 0.587, 0.114)), 1.2);",
    "  vec3 col = vec3(0.075, 0.078, 0.09) + vec3(0.53, 0.54, 0.575) * l;",
    "  vec3 ink = vec3(0.07, 0.072, 0.084);",
    "  float v = scr.y < 0.42 ? mix(0.86, 0.3, scr.y / 0.42) : (scr.y < 0.8 ? mix(0.3, 0.25, (scr.y - 0.42) / 0.38) : mix(0.25, 0.9, (scr.y - 0.8) / 0.2));",
    "  col = mix(col, ink, v);",
    "  col = mix(col, ink, 0.7 * clamp(1.0 - scr.x / 0.24, 0.0, 1.0));",
    "  vec2 c = scr - vec2(0.56, 0.62); col += vec3(0.05, 0.05, 0.056) * exp(-dot(c, c) / 0.08);",
    // a frame along the path from antenna to probe: u from 0 to 1 along it, w across it
    "  vec2 d = uP - uS; float L = length(d); vec2 e = d / L; vec2 nrm = vec2(-e.y, e.x);",
    "  float u = dot(p - uS, e) / L; float w = dot(p - uS, nrm);",
    "  float env = mix(115.0, 9.0, smoothstep(0.0, 1.0, u));",
    "  float fade = smoothstep(0.0, 0.1, u) * (1.0 - smoothstep(0.97, 1.03, u));",
    "  float px = 1.0 / uSc;",
    // silk-like strands, as in the banner, travelling from the antenna and converging on the probe
    "  float lines = 0.0, glow = 0.0, fill = 0.0, prev = 0.0;",
    "  for (int j = 0; j < 5; j++) {",
    "    float f = float(j);",
    "    float amp = (0.45 + 0.55 * fract(0.37 + f * 0.61)) * env;",
    "    float y = amp * sin(6.2832 * (1.15 + 0.22 * f) * u - uT * (0.6 + 0.08 * f) + f * 1.9);",
    "    lines += strand(w, y, 1.0 * px * (1.0 + 0.6 * (1.0 - u)));",
    "    glow += strand(w, y, 10.0 * px);",
    "    if (j > 0) fill += smoothstep(min(prev, y) - px, min(prev, y) + px, w) * (1.0 - smoothstep(max(prev, y) - px, max(prev, y) + px, w));",
    "    prev = y;",
    "  }",
    // the absorbers along the path catch a little of the light
    "  float beam = exp(-pow(w / (env * 1.3 + 24.0), 2.0)) * fade;",
    "  col += vec3(0.86, 0.88, 0.94) * (0.3 + 0.7 * dot(ph, vec3(0.299, 0.587, 0.114))) * beam * 0.2;",
    "  col += vec3(0.95, 0.96, 1.0) * (lines * 0.6 + glow * 0.14 + fill * 0.07) * fade;",
    // the probe glows softly as the wave arrives
    "  float dp = length(p - uP);",
    "  col += vec3(0.95, 0.96, 1.0) * exp(-dp * dp / 6000.0) * (0.5 + 0.12 * sin(uT * 1.3));",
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
  ["uTex", "uRes", "uDpr", "uO", "uSc", "uS", "uP", "uT"].forEach(function (k) {
    U[k] = gl.getUniformLocation(prog, k);
  });
  gl.uniform2fv(U.uS, S);
  gl.uniform2fv(U.uP, P);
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
    if (still) { draw(4000); return; }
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

  window.addEventListener("resize", function () { size(); if (still && ready) draw(4000); });
  // stop drawing while the hero is scrolled out of view
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; start(); }).observe(host);
  }
});
