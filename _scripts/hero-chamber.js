/*
  Home page: while the menu bar is over the chamber photo it is dark glass (class "over-photo", see
  _styles/refresh.scss section 9); once you scroll past the photo it becomes the normal light bar.
*/
document.addEventListener("DOMContentLoaded", function () {
  var hero = document.querySelector(".cine");
  var header = document.querySelector("header");
  if (!hero || !header) return;

  var queued = false;
  function update() {
    queued = false;
    var over = window.scrollY < hero.offsetHeight - header.offsetHeight;
    header.classList.toggle("over-photo", over);
  }
  window.addEventListener("scroll", function () {
    if (!queued) { queued = true; window.requestAnimationFrame(update); }
  }, { passive: true });
  update();
});
