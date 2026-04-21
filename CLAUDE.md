# Project Guidelines

## Dependencies

- Always use the **latest stable versions** of frameworks and libraries when adding or upgrading dependencies.
- Before installing a package, check its latest version (e.g. `npm view <pkg> version`) rather than relying on training-data defaults.
- For framework-specific APIs, consult the current docs (context7 MCP `/vercel/next.js`, etc.) to match behavior to the installed version.
- When bumping versions, review the changelog / migration notes for breaking changes and update call sites accordingly.
