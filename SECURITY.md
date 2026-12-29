# Security Policy

## Supported versions

Only the version on the site and the latest release receive fixes.

## Reporting a vulnerability

Please do not open a public issue. Use GitHub's **Report a vulnerability** (private security advisory) on the repository's Security tab. Include steps to reproduce and the impact.

## What to know

- The site is static files. There is no server of ours, no account and no third-party script, font or request.
- The best score and the settings are kept in one cookie and in `localStorage`, the unfinished game in `localStorage` only. A cookie is sent with every request to the site, so GitHub Pages, which hosts it, receives those few settings.
- What is read back from the browser is checked before it is used, and thrown away if it does not fit.
- The service worker handles only the files of the game, from its own origin.
