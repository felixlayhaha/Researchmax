/* Together: the site now lives on Cloudflare. Old GitHub Pages visitors are forwarded there (same page, same link details), and invite links are built from this address. */
window.TOGETHER_SITE = 'https://togethertoday.felixlay21.workers.dev/';
(function () {
  if (/\.github\.io$/i.test(location.hostname)) {
    var p = location.pathname.replace(/^\/Researchmax/i, '') || '/';
    location.replace('https://togethertoday.felixlay21.workers.dev' + p + location.search + location.hash);
  }
})();
