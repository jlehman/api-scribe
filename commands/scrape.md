Scrape a web page to clean Markdown.

Arguments: $ARGUMENTS
Format: <project> <url> -c <class>

## Steps

1. Parse the arguments. The first argument is the project name, the second is the URL. If `-c` is present, the next argument is the CSS class name for the content container. If any required argument (project, url, or class) is missing, use `AskUserQuestion` to prompt for the missing values.

2. Call the `scrape-to-markdown` MCP tool with the parsed arguments (project, url, and optionally className).

3. Read the resulting markdown file from the path returned by the tool.

4. Clean up the markdown by applying these fixes:
   - Remove UI artifacts that aren't part of the actual content: "Suggest Edits" links, "Did this page help you? Yes/No", "Updated X ago", "Table of Contents" navigation blocks at the end
   - Fix empty headings — if a heading line is empty (e.g. `## ` followed by the actual title on the next line), merge them into a single proper heading
   - Remove anchor-only links like `[](#section-name)` that are leftover navigation artifacts
   - Remove duplicate title if the first heading matches the page title exactly and appears again later
   - Clean up code blocks: if a code block is on a single backtick line but contains newlines/multi-line content, convert to fenced code blocks
   - Preserve all substantive content, links to other pages, code examples, tables, and callouts/admonitions

5. Write the cleaned markdown back to the same file path, overwriting the original.

6. Report what was saved and summarize the key content topics in 1-2 sentences.
