/*
  Homepage hero (see _includes/hero-chamber.html): as you scroll, the chamber photo moves at a third
  of the page's speed, so it looks like it sits behind the page. Nothing moves until you scroll, and
  nothing moves at all for visitors who ask for reduced motion.
*/
document.addEventListener("DOMContentLoaded", function () {
  var hero = document.querySelector(".cine");
  var photo = hero && hero.querySelector(".cine-photo");
  if (!photo || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var queued = false;
  function move() {
    queued = false;
    var y = Math.min(window.scrollY, hero.offsetHeight);
    photo.style.transform = "translate3d(0, " + (y * 0.3).toFixed(1) + "px, 0)";
  }
  window.addEventListener("scroll", function () {
    if (!queued) { queued = true; window.requestAnimationFrame(move); }
  }, { passive: true });
  move();
});
