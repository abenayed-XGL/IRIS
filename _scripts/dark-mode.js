/*
  The site is light only: the dark-mode switch was removed in December 2026. Pages keep
  data-dark="false", which the styles rely on. A choice saved by the old switch is cleared, so
  visitors who had turned dark mode on also get the light site.
*/

{
  document.documentElement.dataset.dark = "false";
  try {
    window.localStorage.removeItem("dark-mode");
  } catch (error) {
    // storage can be blocked (private browsing); nothing to clear then
  }
}
