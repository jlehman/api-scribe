/**
 * Sanitize a string for use as a filename.
 * Strips illegal filesystem chars, collapses runs of hyphens, trims to 100 chars.
 */
export function sanitize(name) {
  return name
    .replace(/[/\\:*?"<>|]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100);
}
