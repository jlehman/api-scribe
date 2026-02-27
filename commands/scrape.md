Scrape one or more web pages to clean Markdown.

Arguments: $ARGUMENTS

## Formats

- Single: `<project> <url> -c <class>`
- Batch: `<project> -f <file> -c <class>` (file has one URL per line, `#` lines are comments)

## Steps

1. Parse the arguments. The first argument is the project name. Then either a single URL, or `-f <file>` pointing to a file of URLs. If `-c` is present, the next argument is the CSS class name for the content container. If any required argument (project, url or file, or class) is missing, use `AskUserQuestion` to prompt for the missing values.

2. If a single URL was provided, call the `scrape-to-markdown` MCP tool. If `-f` was provided, read the file to get the list of URLs, then call the `scrape-batch-to-markdown` MCP tool with the full array of URLs.

3. Read each resulting markdown file from the paths returned by the tool.

4. Clean up each markdown file by applying these fixes:
   - Remove UI artifacts that aren't part of the actual content: "Suggest Edits" links, "Did this page help you? Yes/No", "Updated X ago", "Table of Contents" navigation blocks at the end
   - Fix empty headings — if a heading line is empty (e.g. `## ` followed by the actual title on the next line), merge them into a single proper heading
   - Remove anchor-only links like `[](#section-name)` that are leftover navigation artifacts
   - Remove duplicate title if the first heading matches the page title exactly and appears again later
   - Clean up code blocks: if a code block is on a single backtick line but contains newlines/multi-line content, convert to fenced code blocks
   - Preserve all substantive content, links to other pages, code examples, tables, and callouts/admonitions

5. Write each cleaned markdown back to the same file path, overwriting the original.

6. Report what was saved and summarize the key content topics in 1-2 sentences per file.
