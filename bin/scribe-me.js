#!/usr/bin/env node

import { program } from 'commander';
import { scrape } from '../src/scraper.js';

program
  .name('scribe-me')
  .description('Scrape a web page to Markdown')
  .requiredOption('-p, --project <name>', 'Project name for output directory')
  .requiredOption('-u, --url <url>', 'URL to scrape')
  .option('-c, --class <className>', 'CSS class of the content container')
  .action(async (opts) => {
    try {
      const { filepath, title } = await scrape({
        url: opts.url,
        project: opts.project,
        className: opts.class,
      });
      console.log(`Saved "${title}" → ${filepath}`);
    } catch (err) {
      console.error(`Error: ${err.message}`);
      process.exit(1);
    }
  });

program.parse();
