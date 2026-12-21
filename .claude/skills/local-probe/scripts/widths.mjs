// Every width from 320 to 1400 in 16px steps: does a page scroll sideways anywhere between
// the named views? The probe looks at three widths; this sweeps the ones between.
//
// Usage: node widths.mjs <dir with playwright-core> /es /en ...   (BASE overrides http://localhost:3000)
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';

const [dir, ...paths] = process.argv.slice(2);
const base = process.env.BASE ?? 'http://localhost:3000';
const { chromium } = createRequire(dir + '/noop.js')('playwright-core');
const exe = [process.env.CHROME_PATH, '/usr/bin/google-chrome-stable', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(
  path => path && existsSync(path)
);
const browser = await chromium.launch({ executablePath: exe, headless: true });
let bad = 0;

for (const path of paths) {
  const context = await browser.newContext({ viewport: { width: 320, height: 900 } });
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: 'load' });
  await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => undefined);
  const hits = [];
  for (let width = 320; width <= 1400; width += 16) {
    await page.setViewportSize({ width, height: 900 });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (over > 1) hits.push(width + 'px +' + over);
  }
  bad += hits.length;
  console.log(hits.length === 0 ? 'ok  ' : 'FAIL', path, hits.join(', '));
  await context.close();
}

await browser.close();
process.exit(bad ? 1 : 0);
