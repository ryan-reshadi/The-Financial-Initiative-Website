import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { routes } from '../src/data/routes.js';
import { pageMeta, SITE_URL } from '../src/data/siteMeta.js';

const dist = 'dist';
const template = readFileSync(join(dist, 'index.html'), 'utf8');
const defaultTitle = pageMeta.home.title;
const defaultDescription = pageMeta.home.description;

const escapeHtml = (value) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');

const defaultTitleHtml = escapeHtml(defaultTitle);
const defaultDescriptionHtml = escapeHtml(defaultDescription);

if (
  !template.includes(defaultTitleHtml) ||
  !template.includes(defaultDescriptionHtml)
) {
  throw new Error('dist/index.html does not contain the default home metadata.');
}

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const setTagAttribute = (html, tagPattern, attribute, value) =>
  html.replace(tagPattern, (tag) =>
    tag.replace(new RegExp(`${attribute}="[^"]*"`), `${attribute}="${escapeHtml(value)}"`)
  );

const hasTagAttribute = (html, tagPattern, attribute, value) => {
  const tag = html.match(tagPattern)?.[0];
  return Boolean(tag && new RegExp(`\\b${attribute}="${escapeRegExp(value)}"`).test(tag));
};

for (const route of routes) {
  const url = route.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${route.path}`;
  const title = escapeHtml(route.title);
  const description = escapeHtml(route.description);

  let html = template
    .replaceAll(defaultTitleHtml, title)
    .replaceAll(defaultDescriptionHtml, description);

  html = setTagAttribute(html, /<link\b[^>]*\brel="canonical"[^>]*>/i, 'href', url);
  html = setTagAttribute(html, /<meta\b[^>]*\bproperty="og:url"[^>]*>/i, 'content', url);

  if (!html.includes(`<title>${title}</title>`)) {
    throw new Error(`Title was not written for ${route.path}`);
  }
  if (
    !hasTagAttribute(
      html,
      /<meta\b[^>]*\bname="description"[^>]*>/i,
      'content',
      description
    )
  ) {
    throw new Error(`Description was not written for ${route.path}`);
  }
  if (
    !hasTagAttribute(html, /<meta\b[^>]*\bproperty="og:title"[^>]*>/i, 'content', title)
  ) {
    throw new Error(`Open Graph title was not written for ${route.path}`);
  }
  if (
    !hasTagAttribute(
      html,
      /<meta\b[^>]*\bproperty="og:description"[^>]*>/i,
      'content',
      description
    )
  ) {
    throw new Error(`Open Graph description was not written for ${route.path}`);
  }
  if (
    !hasTagAttribute(html, /<meta\b[^>]*\bproperty="og:url"[^>]*>/i, 'content', url)
  ) {
    throw new Error(`Open Graph URL was not written for ${route.path}`);
  }
  if (
    !hasTagAttribute(html, /<meta\b[^>]*\bname="twitter:title"[^>]*>/i, 'content', title)
  ) {
    throw new Error(`Twitter title was not written for ${route.path}`);
  }
  if (
    !hasTagAttribute(
      html,
      /<meta\b[^>]*\bname="twitter:description"[^>]*>/i,
      'content',
      description
    )
  ) {
    throw new Error(`Twitter description was not written for ${route.path}`);
  }
  if (
    !hasTagAttribute(html, /<link\b[^>]*\brel="canonical"[^>]*>/i, 'href', url)
  ) {
    throw new Error(`Canonical URL was not written for ${route.path}`);
  }

  const output =
    route.path === '/' ? join(dist, 'index.html') : join(dist, route.path, 'index.html');

  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, html);
}

console.log(`Wrote metadata shells for ${routes.length} routes.`);
