const FALLBACK_SELECTORS = [
  'main',
  'article',
  '[role="main"]',
  '#content',
  '#main-content',
  '.content',
  '.main-content',
];

const MIN_TEXT_LENGTH = 100;

/**
 * Find the best content container on the page.
 * If className is provided, tries that first.
 * Otherwise walks a priority list of semantic selectors.
 * Falls back to <body>.
 */
export async function findContainer(page, className) {
  if (className) {
    const el = await page.$(`.${className}`);
    if (el) return el;
    console.warn(`Warning: .${className} not found, falling back to heuristics`);
  }

  for (const selector of FALLBACK_SELECTORS) {
    const el = await page.$(selector);
    if (!el) continue;
    const textLength = await el.evaluate(node => node.textContent.trim().length);
    if (textLength >= MIN_TEXT_LENGTH) return el;
  }

  return page.$('body');
}
