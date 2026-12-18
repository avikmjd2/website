# Issues

Known problems to fix later.

## Highlights strip pins with nothing to scroll on wide screens

**Where:** `components/horizontalScroll.js`, `updateLayout()`

**What happens:** the section's height is always `innerHeight + track.scrollWidth`, so it stays pinned for a full track width of scrolling. When every highlight already fits on screen (four cards at 1920px wide) the strip has nowhere to move, so you scroll about one screen while nothing happens.

**Tried:** pinning only for `scrollWidth - innerWidth` fixed the dead scroll but made the strip move at the same speed as the page, which felt too fast. Reverted.

**Fix idea:** keep the current height (and speed) when the strip overflows, and skip the pin only when it fits:

```js
const maxShift = Math.max(0, track.scrollWidth - window.innerWidth);
section.style.height = maxShift > 0 ? `${window.innerHeight + track.scrollWidth}px` : '';
```

## Codeforces rating crawlers see only updates when the sync script is run

**Where:** `tools/syncNoscript.mjs`, `codeforces.json`

**What happens:** visitors get the live rating (the browser fetches it), but crawlers read the number saved in the HTML, the json-ld, and `llms.txt`. Those only change when `node tools/syncNoscript.mjs` is run locally, so after a contest they can show an old rating until the next run.

**Fix idea:** a daily GitHub Action (`.github/workflows/sync.yml`) on the website repo that runs the script and commits if anything changed; Pages then redeploys.

```yaml
name: sync
on:
  schedule:
    - cron: "30 0 * * *"   # once a day
  workflow_dispatch:
permissions:
  contents: write
jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: node tools/syncNoscript.mjs
      - run: |
          git config user.name "github-actions"
          git config user.email "github-actions@users.noreply.github.com"
          git add -A
          git diff --cached --quiet || (git commit -m "Sync codeforces rating" && git push)
```

**Catch:** the bot commits to main, so `git pull web main` before working locally.
