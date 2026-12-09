import { pageMeta, SITE_NAME } from './siteMeta.js';
import { programs } from './programContent.js';

export const routes = [
  { path: '/', ...pageMeta.home },
  { path: '/programs', ...pageMeta.programs },
  ...programs.map((program) => ({
    path: `/programs/${program.slug}`,
    title: `${program.title} — ${SITE_NAME}`,
    description: program.desc,
  })),
  { path: '/tools', ...pageMeta.tools },
  { path: '/legal-advocacy', ...pageMeta.legalAdvocacy },
  { path: '/about', ...pageMeta.about },
  { path: '/news', ...pageMeta.news },
  { path: '/get-involved', ...pageMeta.getInvolved },
];
