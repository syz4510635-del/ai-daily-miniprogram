# Contributing

Thanks for taking an interest in AI Daily Mini Program.

## Useful contribution areas

- Fix Mini Program UI bugs across common phone sizes.
- Improve category filtering, search behavior, and local bookmark handling.
- Improve the optional proxy server and deployment notes.
- Add tests or lightweight validation scripts for formatting and API responses.
- Improve documentation for WeChat Developer Tools setup.

## Before opening a pull request

1. Keep changes focused and explain the user-facing behavior.
2. Do not commit private WeChat Developer Tools files, API keys, tokens, or
   deployment secrets.
3. Preserve source attribution for AIHOT data and original links.
4. If you change API behavior, include a short note in the pull request.

## Local development

Open this folder in WeChat Developer Tools. The public `project.config.json`
uses `touristappid` so contributors can run the project without a private AppID.

The optional proxy can be tested with:

```bash
cd server
node index.js
```
