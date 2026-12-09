/*
  Homepage hero (see _includes/hero-chamber.html).

  The chamber photo in black and white, in the charcoal and silver of the site's wave banner. A soft light
  passes slowly across the absorbers every 11 seconds, and the view pushes in very slowly toward the
  antenna. Drawn on the GPU from the photo itself; coordinates are photo pixels (the file is 2000 x 1500).
  Without WebGL the section keeps its CSS background (the photo in black and white). Reduced motion shows
  one still frame. Drawing pauses while the hero is off screen.
*/
document.addEventListener("DOMContentLoaded", function () {
  var host = document.querySelector(".cine");
  if (!host) return;
  var cv = host.querySelector("canvas");
  var gl = cv.getContext("webgl", { antialias: false, alpha: false });
  if (!gl) return;

  var VS = "attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }";
  var FS = [
    "precision highp float;",
    "uniform sampler2D uTex; uniform vec2 uRes; uniform float uDpr; uniform vec2 uO; uniform float uSc; uniform float uT;",
    "void main(){",
    "  vec2 css = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;",
    "  vec2 scr = css / (uRes / uDpr);",
    "  vec2 p = (css - uO) / uSc;",
    // a slow push-in toward the antenna, over a minute
    "  float zoom = 1.0 + 0.035 * (1.0 - cos(6.2832 * uT / 60.0));",
    "  vec2 F = vec2(1100.0, 860.0); p = F + (p - F) / zoom;",
    "  vec3 ph = texture2D(uTex, clamp(p / vec2(2000.0, 1500.0), 0.0, 1.0)).rgb;",
    // black and white, in the charcoal and silver of the wave banner
    "  float l = dot(ph, vec3(0.299, 0.587, 0.114));",
    "  vec3 col = vec3(0.07, 0.072, 0.082) + vec3(0.6, 0.61, 0.64) * pow(l, 1.15);",
    "  vec3 ink = vec3(0.07, 0.072, 0.084);",
    "  float v = scr.y < 0.45 ? mix(0.82, 0.18, scr.y / 0.45) : (scr.y < 0.82 ? 0.18 : mix(0.18, 0.85, (scr.y - 0.82) / 0.18));",
    "  col = mix(col, ink, v);",
    "  col = mix(col, ink, 0.6 * clamp(1.0 - scr.x / 0.2, 0.0, 1.0));",
    // a soft light passes slowly across the room every 11 seconds, then rests
    "  float c = mod(uT, 11.0) / 7.0 * 1.5 - 0.25;",
    "  float band = exp(-pow((scr.x - c) / 0.14, 2.0)) * smoothstep(0.38, 0.62, scr.y) * (1.0 - smoothstep(0.86, 0.98, scr.y));",
    "  col += vec3(0.9, 0.92, 0.97) * pow(l, 1.2) * band * 0.85;",
    "  gl_FragColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  function shader(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  }
  var vs = shader(gl.VERTEX_SHADER, VS), fs = shader(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return;
  var prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var U = {};
  ["uTex", "uRes", "uDpr", "uO", "uSc", "uT"].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); });
  gl.uniform1i(U.uTex, 0);

  var still = matchMedia("(prefers-reduced-motion: reduce)").matches, ready = false;
  function size() {
    var W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
    var phone = W / H < 1, dpr = Math.min(window.devicePixelRatio || 1, phone ? 1.25 : 1.5);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); gl.viewport(0, 0, cv.width, cv.height);
    var sc = Math.max(W / (phone ? 1300 : 1720), H / 1500);
    var fx = phone ? 950 : 1150, fy = phone ? 870 : 760;
    var ox = Math.min(0, Math.max(W - 2000 * sc, W * 0.5 - fx * sc));
    var oy = Math.min(0, Math.max(H - 1500 * sc, H * (phone ? 0.62 : 0.56) - fy * sc));
    gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform1f(U.uDpr, dpr); gl.uniform2f(U.uO, ox, oy); gl.uniform1f(U.uSc, sc);
  }
  var visible = true, running = false;
  function draw(ms) { gl.uniform1f(U.uT, ms / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  function loop(ms) {
    if (!visible) { running = false; return; }
    draw(ms);
    requestAnimationFrame(loop);
  }
  function start() {
    if (!ready) return;
    if (still) { draw(4500); return; } // one still frame, with the light in the middle of the room
    if (!running && visible) { running = true; requestAnimationFrame(loop); }
  }
  // stop drawing while the hero is scrolled out of view
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; start(); }).observe(host);
  }
  var img = new Image();
  img.onload = function () {
    var tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    ready = true; size(); start();
  };
  img.src = cv.dataset.src;
  window.addEventListener("resize", function () { size(); if (still && ready) draw(4500); });
});
