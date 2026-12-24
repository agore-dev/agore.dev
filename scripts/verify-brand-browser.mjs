#!/usr/bin/env node
/** Verify the exported brand page in headless Chromium for both locales and themes. */
import { createServer } from 'node:http';
import { existsSync, statSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const root = process.cwd();
const out = path.join(root, 'out');
const artifacts = process.env.BRAND_ARTIFACTS ?? '/tmp/opencode/agore-brand';
await mkdir(artifacts, { recursive: true });

const mime = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
};

function resolveExport(pathname) {
  const clean = decodeURIComponent(pathname.split(/[?#]/)[0]);
  const candidates = clean.endsWith('/')
    ? [`${clean}index.html`]
    : path.extname(clean)
      ? [clean]
      : [`${clean}.html`, `${clean}/index.html`, clean];
  for (const candidate of candidates) {
    const file = path.resolve(out, `.${candidate}`);
    if (!file.startsWith(`${out}${path.sep}`)) continue;
    if (existsSync(file) && statSync(file).isFile()) return file;
  }
  return null;
}

const server = createServer(async (request, response) => {
  try {
    const pathname = new URL(request.url ?? '/', 'http://localhost').pathname;
    const file = resolveExport(pathname);
    if (!file) {
      response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      response.end('Not found');
      return;
    }
    const body = await readFile(file);
    response.writeHead(200, {
      'content-type': mime[path.extname(file)] ?? 'application/octet-stream',
      'cache-control': 'no-store',
    });
    response.end(body);
  } catch (error) {
    response.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    response.end(error instanceof Error ? error.message : String(error));
  }
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const address = server.address();
if (!address || typeof address === 'string') throw new Error('Could not start the static server');
const origin = `http://127.0.0.1:${address.port}`;
const browser = await chromium.launch({ headless: true });
const results = [];
const failures = [];

function check(condition, message) {
  if (!condition) failures.push(message);
}

try {
  for (const locale of ['zh', 'en']) {
    for (const theme of ['light', 'dark']) {
      const label = `${locale}/${theme}`;
      const context = await browser.newContext({
        viewport: { width: 1440, height: 1000 },
        colorScheme: theme,
        reducedMotion: 'reduce',
        permissions: ['clipboard-read', 'clipboard-write'],
      });
      await context.addInitScript((selectedTheme) => {
        localStorage.setItem('theme', selectedTheme);
      }, theme);
      const page = await context.newPage();
      const consoleErrors = [];
      const hydrationWarnings = [];
      const badResponses = [];
      page.on('console', (message) => {
        if (message.type() === 'error') consoleErrors.push(message.text());
        if (/hydration|hydrated|server rendered|did not match/i.test(message.text())) hydrationWarnings.push(message.text());
      });
      page.on('pageerror', (error) => consoleErrors.push(error.message));
      page.on('response', (response) => {
        if (response.status() >= 400) badResponses.push(`${response.status()} ${response.url()}`);
      });

      await page.goto(`${origin}/${locale}/brand`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => {
        const loaded = (family) => Array.from(document.fonts).some((face) => face.family.replace(/["']/g, '') === family && face.status === 'loaded');
        return loaded('Noto Serif SC') && loaded('Playfair Display') && loaded('Noto Sans SC');
      });

      const inspection = await page.evaluate(() => {
        const familyStatus = (family) => Array.from(document.fonts)
          .filter((face) => face.family.replace(/["']/g, '') === family)
          .reduce((counts, face) => ({ ...counts, [face.status]: (counts[face.status] ?? 0) + 1 }), {});
        const headings = Array.from(document.querySelectorAll('h1, h2, h3')).map((heading) => ({
          tag: heading.tagName,
          text: heading.textContent?.trim().slice(0, 80),
          fontFamily: getComputedStyle(heading).fontFamily,
        }));
        const sections = Array.from(document.querySelectorAll('[data-brand-page] > section')).slice(1).map((section) =>
          section.querySelector('.eyebrow')?.textContent?.trim() ?? '',
        );
        const coloredShadows = Array.from(document.querySelectorAll('[data-brand-page] *'))
          .map((element) => getComputedStyle(element).boxShadow)
          .filter((shadow) => /rgb\((104, 224, 180|138, 143, 240)\)/.test(shadow));
        return {
          background: getComputedStyle(document.body).backgroundColor,
          brandBackground: getComputedStyle(document.querySelector('[data-brand-page]')).backgroundColor,
          fonts: {
            'Noto Serif SC': familyStatus('Noto Serif SC'),
            'Playfair Display': familyStatus('Playfair Display'),
            'Noto Sans SC': familyStatus('Noto Sans SC'),
          },
          headings,
          sections,
          coloredShadows,
          horizontalOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });

      const expectedBackground = theme === 'light' ? 'rgb(247, 247, 242)' : 'rgb(17, 19, 24)';
      check(inspection.background === expectedBackground, `${label}: body background is ${inspection.background}`);
      check(inspection.brandBackground === expectedBackground, `${label}: brand background is ${inspection.brandBackground}`);
      check(consoleErrors.length === 0, `${label}: console errors: ${consoleErrors.join(' | ')}`);
      check(hydrationWarnings.length === 0, `${label}: hydration warnings: ${hydrationWarnings.join(' | ')}`);
      check(badResponses.length === 0, `${label}: failed assets: ${badResponses.join(' | ')}`);
      check(inspection.horizontalOverflow <= 0, `${label}: horizontal overflow ${inspection.horizontalOverflow}px`);
      check(inspection.coloredShadows.length === 0, `${label}: colored hard shadows remain`);
      check(inspection.sections.every((section, index) => section.startsWith(`0${index + 1} /`)), `${label}: section order is ${inspection.sections.join(' | ')}`);
      check((inspection.fonts['Noto Serif SC'].loaded ?? 0) > 0, `${label}: Noto Serif SC not loaded`);
      check((inspection.fonts['Playfair Display'].loaded ?? 0) > 0, `${label}: Playfair Display not loaded`);
      if (locale === 'zh') {
        check(inspection.headings.every((heading) => heading.fontFamily.includes('Noto Serif SC')), `${label}: a heading does not use Noto Serif SC`);
      }

      const screenshot = path.join(artifacts, `${locale}-${theme}.png`);
      await page.screenshot({ path: screenshot, fullPage: true });
      check((await page.getByTestId('primary-lockup').locator('img').getAttribute('src')) === '/brand/agore-lockup.svg', `${label}: default lockup is not AGORE on light`);
      await page.getByRole('button', { name: locale === 'zh' ? '深墨底' : 'Ink', exact: true }).click();
      check((await page.getByTestId('primary-lockup').locator('img').getAttribute('src'))?.includes('-dark.svg'), `${label}: dark lockup did not load`);
      await page.getByRole('button', { name: 'AGORE | SKILL', exact: true }).click();
      check((await page.getByTestId('primary-lockup').locator('img').getAttribute('src'))?.includes('skill-lockup-dark.svg'), `${label}: SKILL lockup did not switch`);
      await page.locator('[data-color-hex="#68E0B4"]').click();
      check(await page.evaluate(() => navigator.clipboard.readText()) === '#68E0B4', `${label}: color copy failed`);

      results.push({ label, screenshot, consoleErrors, hydrationWarnings, badResponses, ...inspection });
      await context.close();
    }
  }

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'light', reducedMotion: 'reduce' });
  const mobilePage = await mobile.newPage();
  await mobilePage.goto(`${origin}/zh/brand`, { waitUntil: 'networkidle' });
  const overflow = await mobilePage.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(overflow <= 0, `zh/mobile: horizontal overflow ${overflow}px`);
  await mobilePage.screenshot({ path: path.join(artifacts, 'zh-mobile-light.png'), fullPage: true });
  await mobile.close();
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

const report = { origin, results, failures };
await writeFile(path.join(artifacts, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
if (failures.length) {
  console.error(`[brand-browser] ${failures.length} failure(s)`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`[brand-browser] ok: 4 locale/theme combinations + mobile; report: ${path.join(artifacts, 'report.json')}`);
}
