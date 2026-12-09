import { writeFileSync } from 'node:fs';
import { routes } from '../src/data/routes.js';
import { SITE_URL } from '../src/data/siteMeta.js';

const urls = routes
  .map(({ path }) => {
    const loc = path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`;
    return `  <url>\n    <loc>${loc}</loc>\n  </url>`;
  })
  .join('\n');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

const robots = `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;

writeFileSync('public/sitemap.xml', sitemap);
writeFileSync('public/robots.txt', robots);

console.log(`Wrote sitemap.xml and robots.txt for ${routes.length} routes.`);
