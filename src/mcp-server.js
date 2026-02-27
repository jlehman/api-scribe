import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { scrape } from './scraper.js';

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

const transport = new StdioServerTransport();
await server.connect(transport);
