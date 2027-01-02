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
- **Docs only**: no run, just the line below saying that nothing visible changed.

Then show what changed on screen:

- **A visible change**: before and after screenshots of only the views that changed, side by side.
- **Movement, such as an animation or a loading state**: a short video, only when a still image cannot show it.
- **Nothing visible changed**: no images, just one line saying so.

An attached file is public when the repository is, so never show a real diary: use only made-up data. Never commit one. Save them outside the repository, in `<media>` below.

Commit your work, run `git switch --detach "$(git merge-base origin/main HEAD)"`, and serve the app as above and save `before.png`. Then `git switch -`, serve it again and save `after.png`. Enter the same data both times.

Show only what changed, or it will be too small to see in the table: use a small window, or give `screenshot` a selector to crop to one element. A video needs a window at least 500 wide. Leave out the `video` lines if you do not need one:

```
npx --no-install playwright cli open <url>
npx --no-install playwright cli resize 500 400
npx --no-install playwright cli fill "#entry-date" 2026-02-24
npx --no-install playwright cli video-start <media>/after.webm --size 500x400
npx --no-install playwright cli click "text=Save"
npx --no-install playwright cli screenshot .entry-item --filename=<media>/after.png
npx --no-install playwright cli video-stop
npx --no-install playwright cli close
```

Put this in the description, `<media>/body.md`. Keep the blank line above the video, which makes it a player:

```markdown
| Before                       | After                      |
| ---------------------------- | -------------------------- |
| ![Green badge](./before.png) | ![Blue badge](./after.png) |

![Recording](./after.webm)
```

Attach the files with `gh` 2.103 or later, which replaces those paths, then check them on the PR page. `gh pr edit <number>` takes the same flags. If you cannot attach them, say so in the PR and ask a person to add them.

```
gh pr create --title "<title>" --body-file <media>/body.md --attach <media>/before.png --attach <media>/after.png --attach <media>/after.webm
```
