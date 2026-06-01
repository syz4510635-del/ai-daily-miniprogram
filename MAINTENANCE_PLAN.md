# Maintenance Plan

This project is an early open-source release. The goal is to keep it useful,
transparent, and easy to fork while the Mini Program and optional proxy mature.

## Current maintainer priorities

1. Verify the public repository after the first push.
2. Keep private WeChat Developer Tools settings and deployment secrets out of
   the repository.
3. Improve documentation for setup, proxy deployment, and production review.
4. Validate the Mini Program on common mobile viewport sizes.
5. Keep AIHOT source attribution and original links visible in the user
   experience.

## Starter issues to open after publish

### Improve proxy deployment documentation

Add platform-specific deployment notes for the optional Node.js proxy, including
environment assumptions, HTTPS requirements, and WeChat request-domain setup.

### Validate UI on common device sizes

Run the Mini Program in WeChat Developer Tools on several common phone presets
and record any layout issues in home, featured feed, search, bookmarks, and
settings pages.

### Add API response compatibility checks

Add lightweight scripts or documented manual checks for the AIHOT public API
responses used by the app, especially daily feed, featured feed, and search.

### Prepare v0.1.0 release

After the first public push is verified, create a `v0.1.0` release with the
initial feature list, setup notes, and known limitations.

## Release criteria

- README renders correctly on GitHub.
- License, contribution guide, maintainer notes, and issue templates are visible.
- `project.private.config.json` remains untracked.
- No API keys, tokens, private AppIDs, or deployment secrets are committed.
- The optional proxy starts locally with Node.js 18 or newer.
