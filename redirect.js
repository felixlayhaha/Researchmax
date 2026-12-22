/* Together: the site now lives at together-today.netlify.app. Old GitHub Pages visitors are forwarded there (same page, same link details). */
window.TOGETHER_SITE = 'https://together-today.netlify.app/';
(function () {
  if (/\.github\.io$/i.test(location.hostname)) {
    var p = location.pathname.replace(/^\/Researchmax/i, '') || '/';
    location.replace('https://together-today.netlify.app' + p + location.search + location.hash);
  }
})();