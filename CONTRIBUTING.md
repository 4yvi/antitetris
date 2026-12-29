# Contributing

Thanks for helping! Bug reports, ideas and pull requests are welcome.

## Setup

Requires a browser, Node.js 22 or later for the tests, and any static server. There is nothing to install or build.

```sh
python3 -m http.server 8000    # http://localhost:8000
node --test
node scripts/stamp.mjs         # after changing any file of the site
```

The service worker keeps serving the version it has stored. While you work, turn on **Bypass for network** in the *Application* tab of the browser's developer tools.

How it is put together: [docs/architecture.md](docs/architecture.md).

## Guidelines

- No dependencies, no build step, no requests to other sites.
- The rules live in `js/rules.js`, without the DOM, and are covered by tests.
- Every text is in `js/i18n.js`, in English and Russian.
- After changing a file that the browser loads, run `node scripts/stamp.mjs` and commit `sw.js` with it: CI checks this, and without it players keep the old version.
- Do not rename the keys and the cookie in `js/storage.js`, or the `id` in the manifest: players would lose their score or the installed game.
- Look at a change on a phone screen (375×550), on its side (667×375) and on a computer. The game must fit without scrolling.
- Follow [Conventional Commits](https://www.conventionalcommits.org/) and update `CHANGELOG.md` under *Unreleased*.

By contributing you agree that your contributions are licensed under the MIT License.
