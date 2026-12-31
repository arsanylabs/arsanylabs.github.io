// Runs at portfolio.arsanylabs.workers.dev, the site's old address, and sends visitors to GitHub Pages.
const SITE = 'https://arsanylabs.github.io';

export default {
  fetch(request) {
    const { pathname, search } = new URL(request.url);
    // /resume on GitHub Pages belongs to a separate repo, so the résumé lives at /resume.html.
    const path = /^\/resume\/?$/.test(pathname) ? '/resume.html' : pathname;
    return Response.redirect(SITE + path + search, 301);
  },
};
