#!/usr/bin/env node

import { readFile } from 'node:fs/promises';
import { program } from 'commander';
import { scrape, scrapeBatch } from '../src/scraper.js';

program
  .name('scribe-me')
  .description('Scrape a web page to Markdown')
  .requiredOption('-p, --project <name>', 'Project name for output directory')
  .option('-u, --url <url>', 'URL to scrape')
  .option('-f, --file <path>', 'File with one URL per line')
  .option('-c, --class <className>', 'CSS class of the content container')
  .action(async (opts) => {
    if (!opts.url && !opts.file) {
      console.error('Error: provide either -u <url> or -f <file>');
      process.exit(1);
    }

    try {
      if (opts.file) {
        const raw = await readFile(opts.file, 'utf-8');
        const urls = raw
          .split('\n')
          .map((line) => line.trim())
          .filter((line) => line && !line.startsWith('#'));

        if (urls.length === 0) {
          console.error('Error: no URLs found in file');
          process.exit(1);
        }

        console.log(`Scraping ${urls.length} URLs (3 concurrent)...\n`);
        let done = 0;

        await scrapeBatch({
          urls,
          project: opts.project,
          className: opts.class,
          onResult: (result) => {
            done++;
            if (result.error) {
              console.log(`[${done}/${urls.length}] FAILED ${result.url}`);
              console.log(`  ${result.error}\n`);
            } else {
              console.log(`[${done}/${urls.length}] "${result.title}"`);
              console.log(`  → ${result.filepath}\n`);
            }
          },
        });

        console.log(`Done. ${done}/${urls.length} pages processed.`);
      } else {
        const { filepath, title } = await scrape({
          url: opts.url,
          project: opts.project,
          className: opts.class,
        });
        console.log(`Saved "${title}" → ${filepath}`);
      }
    } catch (err) {
      console.error(`Error: ${err.message}`);
      process.exit(1);
    }
  });

program.parse();
