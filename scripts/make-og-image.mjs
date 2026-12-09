import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const mark = readFileSync('public/brand-emblem-color.png').toString('base64');

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700&family=Inter:wght@400;500&family=Instrument+Serif:ital@1&display=swap');

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body { width: 1200px; height: 630px; }

    .card {
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: center;
      width: 1200px;
      height: 630px;
      padding: 0 88px;
      overflow: hidden;
      background: radial-gradient(1100px 680px at 82% -10%, #1a3a6b 0%, #0d2347 48%, #0a1628 100%);
      color: #ffffff;
      font-family: 'Inter', 'Segoe UI', sans-serif;
    }

    .grid {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(rgba(255, 255, 255, 0.055) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.055) 1px, transparent 1px);
      background-size: 64px 64px;
      mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.9), transparent 82%);
    }

    .curve {
      position: absolute;
      right: -40px;
      bottom: -30px;
      width: 620px;
      opacity: 0.28;
    }

    .accent {
      position: absolute;
      top: 72px;
      left: 88px;
      width: 76px;
      height: 5px;
      background: #c8171f;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 22px;
      margin-bottom: 42px;
    }

    .plate {
      display: grid;
      place-items: center;
      width: 92px;
      height: 92px;
      padding: 10px;
      background: #ffffff;
      border-radius: 8px;
    }

    .plate img { width: 100%; height: 100%; object-fit: contain; }

    .brand-name {
      font-family: 'Inter Tight', 'Inter', sans-serif;
      font-size: 27px;
      font-weight: 600;
      line-height: 1.1;
      letter-spacing: -0.02em;
    }

    .brand-sub {
      margin-top: 6px;
      color: rgba(255, 255, 255, 0.62);
      font-size: 15px;
      font-weight: 500;
      letter-spacing: 0.16em;
      text-transform: uppercase;
    }

    h1 {
      font-family: 'Inter Tight', 'Inter', sans-serif;
      font-size: 92px;
      font-weight: 700;
      line-height: 0.94;
      letter-spacing: -0.04em;
    }

    h1 em {
      font-family: 'Instrument Serif', Georgia, serif;
      font-style: italic;
      font-weight: 400;
      letter-spacing: -0.01em;
      color: #ff4b3e;
    }

    .lede {
      max-width: 760px;
      margin-top: 28px;
      color: rgba(255, 255, 255, 0.68);
      font-size: 25px;
      line-height: 1.4;
    }

    .url {
      position: absolute;
      right: 88px;
      bottom: 58px;
      color: rgba(255, 255, 255, 0.45);
      font-size: 16px;
      letter-spacing: 0.04em;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="grid"></div>
    <svg class="curve" viewBox="0 0 520 380" fill="none" aria-hidden="true">
      <path d="M24 328 C 96 320, 132 300, 186 262 C 240 224, 268 190, 322 142 C 372 98, 428 76, 496 54"
        stroke="#c8171f" stroke-width="3.5" stroke-linecap="round" />
      <circle cx="496" cy="54" r="5" fill="#c8171f" />
    </svg>
    <div class="accent"></div>

    <div class="brand">
      <div class="plate"><img src="data:image/png;base64,${mark}" alt="" /></div>
      <div>
        <p class="brand-name">The Financial Initiative</p>
        <p class="brand-sub">Student-led nonprofit</p>
      </div>
    </div>

    <h1>Financial literacy<br /><em>for every student.</em></h1>
    <p class="lede">Free, student-led workshops on budgeting, investing, credit, and more.</p>
    <p class="url">the-financial-initiative.vercel.app</p>
  </div>
</body>
</html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });

await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(400);
await page.screenshot({ path: 'public/og-image.png' });
await browser.close();
console.log('Wrote public/og-image.png');
