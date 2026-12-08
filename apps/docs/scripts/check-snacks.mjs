import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const docs = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const [baseArg, only] = process.argv.slice(2);
if (!baseArg) {
  console.error('usage: check-snacks.mjs <base-url> [name,name,...]');
  process.exit(2);
}
const base = baseArg.replace(/\/$/, '');
const shotDir = process.env.SNACK_SCREENSHOTS;
const CONCURRENCY = 4;
const TIMEOUT_MS = 120_000;
const POLL_MS = 3_000;
const STABLE_POLLS = 3;
const ERROR = /Evaluating |TypeError|ReferenceError|SyntaxError|Invariant Violation|Unexpected token|is not (a function|defined)|Cannot (read|find)|Unable to resolve|undefined is not/;

const index = JSON.parse(fs.readFileSync(path.join(docs, 'src/generated/registry.json'), 'utf8'));
const wanted = only ? new Set(only.split(',')) : null;
const items = index.filter((item) => {
  if (wanted && !wanted.has(item.name)) return false;
  const file = path.join(docs, 'public/data', `${item.name}.json`);
  return fs.existsSync(file) && JSON.parse(fs.readFileSync(file, 'utf8')).snack;
});
if (!items.length) {
  console.error('no items with a Snack demo found');
  process.exit(1);
}

const clean = (text) => text.replace(/^\s*Did you know:.*$/m, '').replace(/Updating…?/g, '').trim();
const snippet = (text) => text.replace(/\s+/g, ' ').slice(0, 120);

async function probe(page) {
  const frame = page.frames().find((f) => f.url().includes('snack-runtime'));
  if (!frame) return { text: '', content: false };
  try {
    return await frame.evaluate(() => {
      const text = document.body.innerText;
      const shapes = [...document.querySelectorAll('div')].filter((el) => {
        const r = el.getBoundingClientRect();
        const bg = getComputedStyle(el).backgroundColor;
        return r.width > 4 && r.height > 4 && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent';
      });
      return { text, content: document.querySelector('svg') !== null || shapes.length >= 3 };
    });
  } catch {
    return { text: '', content: false };
  }
}

async function attempt(browser, item) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  let result = { ok: false, note: 'timed out without rendered content' };
  try {
    await page.goto(`${base}/docs/${item.kind}/${item.name}`, { waitUntil: 'domcontentloaded' });
    await page.locator('iframe[title="Expo Snack preview"]').scrollIntoViewIfNeeded({ timeout: 30_000 });
    let stable = 0;
    for (const deadline = Date.now() + TIMEOUT_MS; Date.now() < deadline; ) {
      await page.waitForTimeout(POLL_MS);
      const { text, content } = await probe(page);
      const visible = clean(text);
      if (ERROR.test(visible)) {
        result = { ok: false, note: snippet(visible) };
        break;
      }
      stable = visible || content ? stable + 1 : 0;
      if (stable >= STABLE_POLLS) {
        result = { ok: true, note: snippet(visible) };
        break;
      }
    }
  } catch (err) {
    result = { ok: false, note: String(err.message).split('\n')[0] };
  }
  if (!result.ok && shotDir) {
    fs.mkdirSync(shotDir, { recursive: true });
    await page.screenshot({ path: path.join(shotDir, `${item.name}.png`) }).catch(() => {});
  }
  await context.close();
  return result;
}

const browser = await chromium.launch();
const failed = [];
const queue = [...items];
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    for (let item; (item = queue.shift()); ) {
      let result = await attempt(browser, item);
      if (!result.ok) result = await attempt(browser, item);
      console.log(`${result.ok ? 'PASS' : 'FAIL'} ${item.name} ${result.note}`);
      if (!result.ok) failed.push(item.name);
    }
  }),
);
await browser.close();

console.log(`\n${items.length - failed.length}/${items.length} previews rendered`);
if (failed.length) {
  console.error(`failed: ${failed.sort().join(', ')}`);
  process.exit(1);
}
