import { expect, test } from '@playwright/test';
import { buildRequestEmail } from '../src/lib/requestEmail.js';
import { estimateGrowth } from '../src/lib/finance.js';
import { pageMeta, SITE_URL } from '../src/data/siteMeta.js';
import { routes } from '../src/data/routes.js';

const contactEmail = 'thefinancialinitiative52@gmail.com';

const decodeHtml = (value) =>
  value
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>');

function metaContent(html, attribute, name) {
  const tag = html.match(
    new RegExp(`<meta\\b[^>]*\\b${attribute}="${name}"[^>]*>`, 'i')
  )?.[0];
  const content = tag?.match(/\bcontent="([^"]*)"/i)?.[1];
  return content === undefined ? undefined : decodeHtml(content);
}

function linkHref(html, rel) {
  const tag = html.match(new RegExp(`<link\\b[^>]*\\brel="${rel}"[^>]*>`, 'i'))?.[0];
  const href = tag?.match(/\bhref="([^"]*)"/i)?.[1];
  return href === undefined ? undefined : decodeHtml(href);
}

function titleText(html) {
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1];
  return title === undefined ? undefined : decodeHtml(title);
}

test.describe('site-wide navigation', () => {
  const pages = [
    ['/', 'Financial Literacy'],
    ['/programs', 'Programs Built to Empower'],
    ['/legal-advocacy', 'Supporting Stronger Financial Education'],
    ['/about', 'About The Financial Initiative'],
    ['/news', 'Stay Informed with Investors Society'],
    ['/get-involved', 'Get Involved'],
    ['/tools', 'Money Tools'],
  ];

  for (const [path, heading] of pages) {
    test(`${path} renders its primary content`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { name: heading })).toBeVisible();
      await expect(page.getByAltText('The Financial Initiative Logo').first()).toBeVisible();
    });
  }

  test('desktop navigation reaches every primary page', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-chromium', 'Desktop links are hidden on mobile.');
    await page.goto('/');

    for (const [path, heading] of pages.slice(1)) {
      await page.locator('.desktop-nav').getByRole('link', { name: heading === 'Supporting Stronger Financial Education' ? 'Legal Advocacy' : heading === 'Programs Built to Empower' ? 'Programs' : heading === 'About The Financial Initiative' ? 'About' : heading === 'Stay Informed with Investors Society' ? 'News' : heading === 'Money Tools' ? 'Tools' : 'Get Involved' }).click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page.getByRole('heading', { name: heading })).toBeVisible();
    }
  });

  test('mobile menu opens, navigates, and closes after selection', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-chromium', 'Mobile menu only appears at the mobile breakpoint.');
    await page.goto('/');
    await page.getByRole('button', { name: 'Open menu' }).click();
    await expect(page.getByRole('link', { name: 'Programs' }).last()).toBeVisible();
    await page.getByRole('link', { name: 'Programs' }).last().click();
    await expect(page).toHaveURL(/\/programs$/);
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeVisible();
  });
});

test.describe('metadata and crawlability', () => {
  test('every page sets its title, description, canonical URL, and link preview tags', async ({ page }) => {
    for (const route of routes) {
      await page.goto(route.path);
      const url = `${new URL(page.url()).origin}${route.path}`;

      await expect(page).toHaveTitle(route.title);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        'content',
        route.description
      );
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
        'content',
        route.title
      );
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
        'content',
        route.description
      );
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', url);
      await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute(
        'content',
        route.title
      );
      await expect(page.locator('meta[name="twitter:description"]')).toHaveAttribute(
        'content',
        route.description
      );
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        'content',
        `${SITE_URL}/og-image.png`
      );
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', url);
    }
  });

  test('raw HTML shells carry each route metadata without JavaScript', async ({ request }) => {
    for (const route of routes) {
      const response = await request.get(route.path);
      expect(response.status()).toBe(200);
      const html = await response.text();
      const url = route.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${route.path}`;

      expect(titleText(html), `${route.path} title`).toBe(route.title);
      expect(metaContent(html, 'name', 'description'), `${route.path} description`).toBe(
        route.description
      );
      expect(linkHref(html, 'canonical'), `${route.path} canonical`).toBe(url);
      expect(metaContent(html, 'property', 'og:title'), `${route.path} og:title`).toBe(
        route.title
      );
      expect(
        metaContent(html, 'property', 'og:description'),
        `${route.path} og:description`
      ).toBe(route.description);
      expect(metaContent(html, 'property', 'og:url'), `${route.path} og:url`).toBe(url);
      expect(metaContent(html, 'property', 'og:image'), `${route.path} og:image`).toBe(
        `${SITE_URL}/og-image.png`
      );
      expect(metaContent(html, 'name', 'twitter:card'), `${route.path} twitter:card`).toBe(
        'summary_large_image'
      );
      expect(metaContent(html, 'name', 'twitter:title'), `${route.path} twitter:title`).toBe(
        route.title
      );
      expect(
        metaContent(html, 'name', 'twitter:description'),
        `${route.path} twitter:description`
      ).toBe(route.description);
      expect(metaContent(html, 'name', 'twitter:image'), `${route.path} twitter:image`).toBe(
        `${SITE_URL}/og-image.png`
      );
    }
  });

  test('leaving a page restores the default metadata when no page replaces it', async ({ page }) => {
    await page.goto('/');
    await page.locator('.site-footer').getByRole('link', { name: 'Tools' }).click();
    await expect(page).toHaveURL(/\/tools$/);
    await expect(page).toHaveTitle(pageMeta.tools.title);

    await page.evaluate(() => {
      window.history.pushState({}, '', '/not-a-page');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });

    await expect(page, 'title should return to the home default').toHaveTitle(
      pageMeta.home.title
    );
    await expect(
      page.locator('meta[name="description"]'),
      'description should return to the home default'
    ).toHaveAttribute('content', pageMeta.home.description);
    await expect(
      page.locator('meta[property="og:title"]'),
      'og:title should return to the home default'
    ).toHaveAttribute('content', pageMeta.home.title);
    await expect(
      page.locator('meta[property="og:description"]'),
      'og:description should return to the home default'
    ).toHaveAttribute('content', pageMeta.home.description);
    await expect(
      page.locator('meta[property="og:url"]'),
      'og:url should return to the home default'
    ).toHaveAttribute('content', `${SITE_URL}/`);
    await expect(
      page.locator('meta[name="twitter:title"]'),
      'twitter:title should return to the home default'
    ).toHaveAttribute('content', pageMeta.home.title);
    await expect(
      page.locator('meta[name="twitter:description"]'),
      'twitter:description should return to the home default'
    ).toHaveAttribute('content', pageMeta.home.description);
    await expect(
      page.locator('link[rel="canonical"]'),
      'canonical should return to the home default'
    ).toHaveAttribute('href', `${SITE_URL}/`);
  });

  test('the static shell, social image, sitemap, and robots file expose crawl metadata', async ({ request }) => {
    const shellResponse = await request.get('/');
    expect(shellResponse.status()).toBe(200);
    const shell = await shellResponse.text();
    expect(shell).toContain(`<title>${pageMeta.home.title}</title>`);
    expect(shell).toContain(`content="${pageMeta.home.description}"`);
    expect(shell).toContain(`href="${SITE_URL}/"`);
    expect(shell).toContain('name="twitter:card"');
    expect(shell).toContain(`content="${SITE_URL}/og-image.png"`);

    const imageResponse = await request.get('/og-image.png');
    expect(imageResponse.status()).toBe(200);
    expect(imageResponse.headers()['content-type']).toContain('image/png');
    const image = await imageResponse.body();
    expect(image.readUInt32BE(16)).toBe(1200);
    expect(image.readUInt32BE(20)).toBe(630);

    const sitemapResponse = await request.get('/sitemap.xml');
    expect(sitemapResponse.status()).toBe(200);
    const sitemap = await sitemapResponse.text();
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    const expected = routes.map(({ path }) =>
      path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`
    );
    expect(locs.sort()).toEqual(expected.sort());

    const robotsResponse = await request.get('/robots.txt');
    expect(robotsResponse.status()).toBe(200);
    const robots = await robotsResponse.text();
    expect(robots).toContain('User-agent: *');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  });
});

test.describe('core journeys and outbound actions', () => {
  test('home calls to action reach their intended pages', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Explore Programs' }).click();
    await expect(page).toHaveURL(/\/programs$/);
    await page.goto('/');
    await page.getByRole('link', { name: 'Get Involved', exact: true }).first().click();
    await expect(page).toHaveURL(/\/get-involved$/);
  });

  test('home partnership link opens the partnerships section', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Learn about our partnerships →' }).click();
    await expect(page).toHaveURL(/\/about#partnerships$/);
    await expect(page.locator('#partnerships')).toBeInViewport();
  });

  test('all workshop cards and custom-session CTA are available', async ({ page }) => {
    await page.goto('/programs');
    await expect(page.getByRole('heading', { level: 3 })).toHaveCount(6);
    await expect(page.getByText('Budgeting & Saving')).toBeVisible();
    await expect(page.getByText('ESG & Sustainable Investing')).toBeVisible();
    await page.getByRole('link', { name: 'View this workshop →' }).first().click();
    await expect(page).toHaveURL(/\/programs\/budgeting-saving$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Budgeting & Saving' })).toBeVisible();
    await page.getByRole('link', { name: /All programs/ }).click();
    await expect(page).toHaveURL(/\/programs$/);
    await expect(page.getByRole('link', { name: 'Email us to get started →' })).toHaveAttribute('href', `mailto:${contactEmail}`);
  });

  test('each workshop has its own detail page', async ({ page }) => {
    const workshops = [
      ['budgeting-saving', 'Budgeting & Saving'],
      ['investing-101', 'Investing 101'],
      ['credit-debt', 'Credit & Debt'],
      ['taxes-income', 'Taxes & Income'],
      ['esg-investing', 'ESG & Sustainable Investing'],
    ];

    for (const [slug, title] of workshops) {
      await page.goto(`/programs/${slug}`);
      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'What you leave with' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Request this workshop' })).toHaveAttribute(
        'href',
        `/get-involved?program=${slug}#contact-form`
      );
    }
  });

  test('budget and investing pages link to their money tools', async ({ page }) => {
    await page.goto('/programs/budgeting-saving');
    await page.getByRole('link', { name: /Try the budget splitter/ }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/tools#budget-tool$/);
    await expect(page.locator('#budget-tool')).toBeFocused();

    await page.goto('/programs/investing-101');
    await page.getByRole('link', { name: /Try the compound growth estimate/ }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/tools#compound-tool$/);
    await expect(page.locator('#compound-tool')).toBeFocused();

    await page.goto('/programs/credit-debt');
    await expect(page.getByRole('link', { name: /Try the/ })).toHaveCount(0);
  });

  test('unknown workshop slugs return to the programs page', async ({ page }) => {
    await page.goto('/programs/not-a-workshop');
    await expect(page).toHaveURL(/\/programs$/);
    await expect(page.getByRole('heading', { name: 'Programs Built to Empower' })).toBeVisible();
  });

  test('the Programs nav link stays current on workshop pages', async ({ page }) => {
    await page.goto('/programs/budgeting-saving');
    await expect(page.locator('.desktop-nav a[href="/programs"]')).toHaveAttribute(
      'aria-current',
      'page'
    );
  });

  test('advocacy documents can be opened and downloaded', async ({ page }) => {
    await page.goto('/legal-advocacy');
    await expect(page.getByLabel('Letter of Advocacy PDF')).toBeVisible();
    await expect(page.getByLabel('Letter of Advocacy Template PDF')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Open Original Letter' })).toHaveAttribute('href', '/legal-advocacy-letter.pdf');
    await expect(page.getByRole('link', { name: 'Open Letter Template' })).toHaveAttribute('href', '/letter-of-advocacy-template.pdf');
    await expect(page.getByRole('link', { name: 'Download PDF' }).first()).toHaveAttribute('download', '');
  });

  test('newsletter links point to Substack safely', async ({ page }) => {
    await page.goto('/news');
    const subscribeLink = page.getByRole('link', { name: 'Subscribe on Substack' });
    await expect(subscribeLink).toHaveAttribute('href', 'https://investorsociety.substack.com/');
    await expect(subscribeLink).toHaveAttribute('target', '_blank');
    await expect(subscribeLink).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(page.getByText("What You'll Find")).toBeVisible();
  });

  test('contact form validates required inputs and shows confirmation after submission', async ({ page }) => {
    await page.goto('/get-involved');
    const form = page.locator('form');
    await form.getByRole('button', { name: 'Send Message' }).click();
    await expect(page.getByPlaceholder('Your name')).toBeFocused();

    await page.getByPlaceholder('Your name').fill('Taylor Student');
    await page.getByPlaceholder('you@email.com').fill('taylor@example.com');
    await page.getByPlaceholder('School, company, or group (optional)').fill('Example High School');
    await page.getByPlaceholder('How would you like to get involved?').fill('I would like to volunteer.');
    await form.getByRole('button', { name: 'Send Message' }).click();
    await expect(page.getByRole('heading', { name: 'Check your email app' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Copy details' })).toBeVisible();
    await expect(
      page.locator('.form-success').getByRole('link', { name: contactEmail })
    ).toHaveAttribute('href', `mailto:${contactEmail}`);
  });

  test('program links preselect the workshop request', async ({ page }) => {
    await page.goto('/get-involved?program=investing-101#contact-form');
    await expect(page.getByLabel('Program')).toHaveValue('investing-101');
    await expect(page.locator('#contact-form')).toBeInViewport();
  });

  test('request email helper builds a labelled workshop email', () => {
    const form = {
      name: 'Taylor Student',
      email: 'taylor@example.com',
      org: '',
      program: 'investing-101',
      format: 'in-person',
      preferredMonth: '2026-02',
      groupSize: '30',
      message: 'I would like to book this for our class.',
    };
    const { subject, body } = buildRequestEmail(form, {
      programLabel: 'Investing 101',
      formatLabel: 'In person',
    });

    expect(subject).toBe('Workshop request — Investing 101 — Taylor Student');
    expect(body).toContain('Program: Investing 101');
    expect(body).toContain('Format: In person');
    expect(body).not.toContain('Organization:');

    const general = buildRequestEmail(
      { ...form, program: 'general' },
      { programLabel: 'General question', formatLabel: 'In person' }
    );
    expect(general.subject).toBe('Get Involved — Taylor Student');
    expect(general.body).not.toContain('Program:');
  });

  test('a workshop request builds a structured email', async ({ page }) => {
    await page.goto('/get-involved?program=investing-101#contact-form');
    await page.getByPlaceholder('Your name').fill('Taylor Student');
    await page.getByPlaceholder('you@email.com').fill('taylor@example.com');
    await page.getByPlaceholder('School, company, or group (optional)').fill('Example High School');
    await page.getByLabel('Format').selectOption('in-person');
    await page.getByLabel('Group size (optional)').fill('30');
    await page
      .getByPlaceholder('How would you like to get involved?')
      .fill('I would like to book this for our 10th grade personal finance class.');
    await page.getByRole('button', { name: 'Send Message' }).click();

    const href = await page
      .getByRole('link', { name: 'Open the email app again' })
      .getAttribute('href');
    expect(href).toContain('Workshop%20request');
    expect(href).toContain('Investing%20101');
    expect(href).toContain('Group%20size%3A%2030');
  });

  test('general questions use the general subject', async ({ page }) => {
    await page.goto('/get-involved');
    await page.getByPlaceholder('Your name').fill('Taylor Student');
    await page.getByPlaceholder('you@email.com').fill('taylor@example.com');
    await page.getByPlaceholder('How would you like to get involved?').fill('I have a general question.');
    await page.getByRole('button', { name: 'Send Message' }).click();

    const href = await page
      .getByRole('link', { name: 'Open the email app again' })
      .getAttribute('href');
    expect(href).toContain('Get%20Involved');
    expect(href).not.toContain('Program%3A');
  });

  test('group size must be a whole number from 1 to 500', async ({ page }) => {
    await page.goto('/get-involved');
    await page.getByPlaceholder('Your name').fill('Taylor Student');
    await page.getByPlaceholder('you@email.com').fill('taylor@example.com');
    await page.getByPlaceholder('How would you like to get involved?').fill('A workshop request.');

    const groupSize = page.getByLabel('Group size (optional)');
    for (const value of ['0', '600']) {
      await groupSize.fill(value);
      await page.getByRole('button', { name: 'Send Message' }).click();
      await expect(page.getByText('Enter a whole number from 1 to 500.')).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Check your email app' })).toHaveCount(0);
    }
  });

  test('copy details confirms the copy', async ({ page, context }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'Clipboard permissions use desktop Chromium.');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);

    await page.goto('/get-involved?program=investing-101#contact-form');
    await page.getByPlaceholder('Your name').fill('Taylor Student');
    await page.getByPlaceholder('you@email.com').fill('taylor@example.com');
    await page.getByPlaceholder('How would you like to get involved?').fill('Please book this workshop.');
    await page.getByRole('button', { name: 'Send Message' }).click();
    await page.getByRole('button', { name: 'Copy details' }).click();

    await expect(page.getByText('Copied')).toBeVisible();
  });

  test('copy details shows selectable details when the clipboard fails', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: () => Promise.reject(new Error('blocked')) },
      });
    });

    await page.goto('/get-involved?program=investing-101#contact-form');
    await page.getByPlaceholder('Your name').fill('Taylor Student');
    await page.getByPlaceholder('you@email.com').fill('taylor@example.com');
    await page.getByPlaceholder('How would you like to get involved?').fill('Please book this workshop.');
    await page.getByRole('button', { name: 'Send Message' }).click();
    await page.getByRole('button', { name: 'Copy details' }).click();

    const fallback = page.getByLabel('Email details');
    await expect(fallback).toBeVisible();
    await expect(fallback).toHaveValue(/Program: Investing 101/);
  });

  test('workshop actions scroll to the form and other contact actions use email', async ({ page }) => {
    await page.goto('/get-involved');
    await expect(page.getByRole('link', { name: 'Request a session →' })).toHaveAttribute('href', '#contact-form');
    await expect(page.getByRole('link', { name: 'Join the team →' })).toHaveAttribute('href', `mailto:${contactEmail}`);
    await expect(page.getByRole('link', { name: 'Book a session →' })).toHaveAttribute('href', '#contact-form');
    await expect(page.getByRole('link', { name: 'Become a partner →' })).toHaveAttribute('href', `mailto:${contactEmail}`);
  });

  test('budget tool splits income into needs, wants, and savings', async ({ page }) => {
    await page.goto('/tools');
    await page.getByLabel('Monthly take-home pay').fill('3000');
    await page.getByRole('button', { name: 'Calculate budget' }).click();

    await expect(page.getByText('$1,500', { exact: true })).toBeVisible();
    await expect(page.getByText('$900', { exact: true })).toBeVisible();
    await expect(page.getByText('$600', { exact: true })).toBeVisible();
  });

  test('budget tool accepts zero income and rejects negative income', async ({ page }) => {
    await page.goto('/tools');
    const income = page.getByLabel('Monthly take-home pay');
    const calculate = page.getByRole('button', { name: 'Calculate budget' });

    await income.fill('0');
    await calculate.click();
    await expect(page.getByTestId('budget-result')).toContainText('$0');

    await income.fill('-5');
    await calculate.click();
    await expect(page.getByText('Enter an amount from 0 to 1,000,000.')).toBeVisible();
    await expect(page.getByTestId('budget-result')).toHaveCount(0);
  });

  test('compound tool estimates contributions and growth', async ({ page }) => {
    await page.goto('/tools');
    await page.getByLabel('Starting amount').fill('1000');
    await page.getByLabel('Monthly contribution').fill('100');
    await page.getByLabel('Annual return (%)').fill('7');
    await page.getByLabel('Years').fill('10');
    await page.getByRole('button', { name: 'Estimate growth' }).click();

    await expect(page.getByText('$13,000', { exact: true })).toBeVisible();
    const totalText = await page.getByTestId('compound-total').innerText();
    const total = Number(totalText.replace(/[^0-9.]/g, ''));
    expect(total).toBeGreaterThan(13000);
    expect(totalText).not.toBe('$0');
  });

  test('compound tool rejects an out-of-range return', async ({ page }) => {
    await page.goto('/tools');
    await page.getByLabel('Annual return (%)').fill('20');
    await page.getByRole('button', { name: 'Estimate growth' }).click();

    await expect(page.getByText('Enter an annual return from 0 to 15.')).toBeVisible();
    await expect(page.getByTestId('compound-result')).toHaveCount(0);
  });

  test('workshop pages set their own metadata and the programs page replaces it', async ({ page }) => {
    await page.goto('/programs/investing-101');
    await expect(page).toHaveTitle('Investing 101 — The Financial Initiative');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      /Demystifying the stock market/
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      'content',
      'Investing 101 — The Financial Initiative'
    );

    await page.getByRole('link', { name: /All programs/ }).click();
    await expect(page).toHaveURL(/\/programs$/);
    await expect(page).toHaveTitle(pageMeta.programs.title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      pageMeta.programs.description
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      /\/programs$/
    );
  });

  test('compound estimate handles a zero return and a zero total', () => {
    const zeroRate = estimateGrowth({ principal: 1000, monthly: 100, annualRate: 0, years: 10 });
    expect(zeroRate.contributed).toBe(13000);
    expect(zeroRate.growth).toBe(0);
    expect(zeroRate.total).toBe(13000);

    const empty = estimateGrowth({ principal: 0, monthly: 0, annualRate: 7, years: 10 });
    expect(empty.total).toBe(0);
    expect(empty.growth).toBe(0);
  });

  test('money tools link to their workshops', async ({ page }) => {
    await page.goto('/tools');
    const budgetCard = page.locator('.tool').filter({ hasText: 'Budget splitter' });

    await expect(
      budgetCard.getByRole('link', { name: /From the Budgeting & Saving workshop/ })
    ).toHaveAttribute('href', '/programs/budgeting-saving');
    await expect(
      budgetCard.getByRole('link', { name: /Request this workshop/ })
    ).toHaveAttribute('href', '/get-involved?program=budgeting-saving#contact-form');
  });
});
