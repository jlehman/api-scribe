import { chromium } from 'playwright';
import TurndownService from 'turndown';
import { findContainer } from './container-finder.js';
import { writeMarkdown } from './file-writer.js';

const turndown = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
});

/**
 * Scrape a web page and convert its main content to Markdown.
 *
 * @param {Object} opts
 * @param {string} opts.url - URL to scrape
 * @param {string} opts.project - Project name for output directory
 * @param {string} [opts.className] - Optional CSS class to scope extraction
 * @returns {Promise<{ filepath: string, title: string }>}
 */
export async function scrape({ url, project, className }) {
  let browser;
  try {
    browser = await chromium.launch();
  } catch (err) {
    if (err.message.includes('Executable doesn\'t exist')) {
      throw new Error(
        'Chromium not found. Run: npx playwright install chromium'
      );
    }
    throw err;
  }

  try {
    const page = await browser.newPage();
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
    return { filepath, title };
  } finally {
    await browser.close();
  }
}
