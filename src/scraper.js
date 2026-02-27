import { chromium } from 'playwright';
import TurndownService from 'turndown';
import { findContainer } from './container-finder.js';
import { writeMarkdown } from './file-writer.js';

const turndown = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
});

const CONCURRENCY = 3;

function launchBrowser() {
  try {
    return chromium.launch();
  } catch (err) {
    if (err.message.includes('Executable doesn\'t exist')) {
      throw new Error('Chromium not found. Run: npx playwright install chromium');
    }
    throw err;
  }
}

async function scrapePage(browser, { url, project, className }) {
  const page = await browser.newPage();
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded' });

    try {
      await page.waitForLoadState('networkidle', { timeout: 15_000 });
    } catch {
      // Non-fatal — some pages never fully settle
    }

    const title = await page.title();
    const container = await findContainer(page, className);
    const html = await container.evaluate(el => el.innerHTML);
    const markdown = turndown.turndown(html);

    const filepath = await writeMarkdown(project, title, markdown);
    return { filepath, title, url };
  } finally {
    await page.close();
  }
}

/**
 * Scrape a single web page and convert its main content to Markdown.
 */
export async function scrape({ url, project, className }) {
  const browser = await launchBrowser();
  try {
    return await scrapePage(browser, { url, project, className });
  } finally {
    await browser.close();
  }
}

/**
 * Scrape multiple URLs with a shared browser and controlled concurrency.
 * Calls onResult({ url, filepath, title } | { url, error }) for each URL as it completes.
 */
export async function scrapeBatch({ urls, project, className, onResult }) {
  const browser = await launchBrowser();
  try {
    const queue = [...urls];
    const inflight = new Set();

    function next() {
      if (queue.length === 0) return null;
      const url = queue.shift();
      const promise = scrapePage(browser, { url, project, className })
        .then((result) => {
          onResult?.(result);
        })
        .catch((err) => {
          onResult?.({ url, error: err.message });
        })
        .finally(() => {
          inflight.delete(promise);
        });
      inflight.add(promise);
      return promise;
    }

    // Fill initial slots
    for (let i = 0; i < CONCURRENCY && queue.length > 0; i++) {
      next();
    }

    // As each finishes, start the next
    while (inflight.size > 0) {
      await Promise.race(inflight);
      while (inflight.size < CONCURRENCY && queue.length > 0) {
        next();
      }
    }
  } finally {
    await browser.close();
  }
}
