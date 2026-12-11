/*
  Home page chamber photo (see _includes/hero-chamber.html and _styles/hero-chamber.scss).

  1. On computers and landscape tablets the photo stays on screen while you scroll the first part of
     the page and eases out from the antenna and the beams (the framing of the first screen) to the
     whole chamber with the rack. The beams are part of the photo, so they stay fixed in it. Phones,
     portrait tablets and visitors who ask for reduced motion get a still photo instead.
  2. While the menu bar is over the photo it is clearer (class "over-photo", see _styles/refresh.scss
     section 9); once you scroll past the photo it becomes the normal glossy bar.
*/
document.addEventListener("DOMContentLoaded", function () {
  var hero = document.querySelector(".cine");
  var header = document.querySelector("header");
  if (!hero) return;
  var stage = hero.querySelector(".cine-stage");
  var img = hero.querySelector(".cine-photo img");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  // the photo in its own pixels (the CSS lays it out at this size and scales it)
  var IW = 2576, IH = 1932;
  // first screen: the antenna and the three beams (fractions of the photo)
  var START = { x0: 0.19, x1: 1.0, y0: 0.2, y1: 0.7 };
  // end: the whole chamber, rack included, centred here
  var END = { cx: 0.5, cy: 0.49 };

  var geo = null;

  function measure() {
    var W = stage.clientWidth;
    var H = window.innerHeight;
    var bar = header ? header.offsetHeight : 0;
    var live = W / (H - bar) >= 1.15 && !!img;
    hero.classList.toggle("is-live", live);
    if (!live) { geo = null; hero.style.removeProperty("--p"); return; }
    var travel = reduce.matches ? 0 : Math.round(H * 0.85);
    hero.style.setProperty("--travel", travel + "px");
    var fw = (START.x1 - START.x0) * IW, fh = (START.y1 - START.y0) * IH;
    geo = {
      W: W, H: H, bar: bar, travel: travel,
      // first screen: the antenna and the beams fit inside the area below the bar
      s0: Math.max(Math.min(W / fw, (H - bar) / fh), W / IW, H / IH),
      x0: (START.x0 + START.x1) / 2 * IW, y0: (START.y0 + START.y1) / 2 * IH,
      s1: Math.max(W / IW, H / IH),
      x1: END.cx * IW, y1: END.cy * IH
    };
  }

  function ease(t) { return t * t * (3 - 2 * t); }

  function place() {
    if (header) header.classList.toggle("over-photo", window.scrollY < hero.offsetHeight - header.offsetHeight);
    if (!geo) return;
    var top = hero.getBoundingClientRect().top;
    var p = geo.travel ? Math.min(1, Math.max(0, -top / geo.travel)) : 0;
    var e = ease(p);
    var s = geo.s0 + (geo.s1 - geo.s0) * e;
    var cx = geo.x0 + (geo.x1 - geo.x0) * e;
    var cy = geo.y0 + (geo.y1 - geo.y0) * e;
    // centre that point in the part of the screen below the bar, but never show past the photo's edges
    var tx = Math.min(0, Math.max(geo.W - IW * s, geo.W / 2 - cx * s));
    var ty = Math.min(0, Math.max(geo.H - IH * s, geo.bar + (geo.H - geo.bar) / 2 - cy * s));
    hero.style.setProperty("--p", p.toFixed(4));
    img.style.transform = "translate3d(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px,0) scale(" + s.toFixed(5) + ")";
  }

  var queued = false;
  function queue() {
    if (!queued) { queued = true; window.requestAnimationFrame(function () { queued = false; place(); }); }
  }
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", function () { measure(); queue(); });
  if (reduce.addEventListener) reduce.addEventListener("change", function () { measure(); queue(); });
  measure();
  place();
});
