import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { sanitize } from './sanitize.js';

/**
 * Write markdown content to a project-organized file.
 * Output path: <cwd>/scribe-me/<project>/YYYY-MM-DD HH:MM:SS-<title>.md
 * Returns the absolute filepath.
 */
export async function writeMarkdown(project, title, markdown) {
  const dir = join(process.cwd(), 'scribe-me', project);
  await mkdir(dir, { recursive: true });

  const now = new Date();
  const ts = now.toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, '');
  const filename = `${ts}-${sanitize(title)}.md`;
  const filepath = join(dir, filename);

  await writeFile(filepath, markdown, 'utf-8');
  return filepath;
}
