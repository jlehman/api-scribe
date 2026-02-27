import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { scrape, scrapeBatch } from './scraper.js';

const server = new McpServer({
  name: 'scribe-me',
  version: '1.0.0',
});

server.tool(
  'scrape-to-markdown',
  'Scrape a web page and save its main content as Markdown',
  {
    url: z.string().url().describe('URL to scrape'),
    project: z.string().describe('Project name for output directory'),
    className: z.string().optional().describe('CSS class of the content container'),
  },
  async ({ url, project, className }) => {
    const { filepath, title } = await scrape({ url, project, className });
    return {
      content: [
        { type: 'text', text: `Saved "${title}" → ${filepath}` },
      ],
    };
  }
);

server.tool(
  'scrape-batch-to-markdown',
  'Scrape multiple web pages and save their main content as Markdown',
  {
    urls: z.array(z.string().url()).describe('URLs to scrape'),
    project: z.string().describe('Project name for output directory'),
    className: z.string().optional().describe('CSS class of the content container'),
  },
  async ({ urls, project, className }) => {
    const results = [];
    await scrapeBatch({
      urls,
      project,
      className,
      onResult: (result) => results.push(result),
    });

    const lines = results.map((r) =>
      r.error ? `FAILED ${r.url}: ${r.error}` : `Saved "${r.title}" → ${r.filepath}`
    );
    return {
      content: [{ type: 'text', text: lines.join('\n') }],
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
