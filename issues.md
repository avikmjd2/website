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
