---
name: verify-daylog
description: Checks Daylog's production build in a real browser and takes a screenshot of each main view. Use before opening a PR that touches src/, public/, index.html, dependencies or the build, and to see the app running against the local code.
---

# Verify Daylog

`npm test` runs every user journey in Chromium, Firefox and WebKit, but against the Vite dev server, which has no CSP, bundle, base path or service worker. `npm run verify` builds the app as it is deployed and opens that in Chromium: every main view, encryption, and working offline.

Both fail on a console error, a page error or a failed request, as well as on a failed assertion.

## Run it

```
npm run verify
```

Then look at `verify-results/screenshots/<view>.png` for each view your change affects. A pass means the assertions held, not that the page looks right. For a failure, the output names a trace, and `verify-results/report` has the whole run.

The assertions are in `e2e/production-build.spec.ts`. A new view needs a step and a screenshot there. Behaviour belongs in the other specs, which run in all three browsers, unless it needs the production build. A test that causes a browser error on purpose lists it in `expectedProblems`, which `e2e/fixtures.ts` explains.

## Look at the app

```
npm run dev
npm run build && npm run preview
```

Use `dev` for most changes, and `preview` for anything that depends on the build. Each stays in the foreground, so run it in the background and wait for the `Local:` line. Open the URL it prints with whatever browser tool you have, and use the app as a person would. Stop it when you are done.

Enter invented data only, and use a fresh browser profile: entries stay in the browser's IndexedDB, and 15 wrong PINs erase them. In a profile that has opened `preview` before, its service worker can show an older build.

## Evidence for the PR

- **`src/`, `public/`, `index.html`, a dependency or the build**: the results of `npm test` and `npm run verify`, and what you saw in the screenshots of the views that changed.
- **A bug fix that a browser can show**: also a check that fails without the fix, and the failure it gave.
- **Something the screenshots do not show**, such as a hover state or a narrow screen: what you saw in the running app.
- **Docs only**: nothing from here.
