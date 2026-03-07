# About Page — Design & Implementation Explained

## Overview

The About page is a scroll-driven, path-based interactive timeline that tells a personal journey through milestones. Instead of a static list or boring sections, it uses a **winding SVG path** that fills with color as the user scrolls, revealing milestone cards along the way.

---

## Architecture

```
about.html          → Page structure (hero, statement, milestones container, footer cards)
milestone.json      → Milestone data (loaded dynamically)
components/timeline.js → All the JS logic (rendering, path, scroll, stars, effects)
styles.css          → Styling (lines 723–1436)
script.js           → Imports milestone.json + calls initTimeLine(data)
```

---

## How Each Feature Works

### 1. Dynamic Milestone Rendering (from JSON)

**File:** `milestone.json` → `timeline.js`

Milestones are NOT hardcoded in HTML. The `#milestones` container starts empty. When `initTimeLine(milestones)` is called, it loops through the JSON array and creates each milestone element dynamically:

```js
milestones.forEach((m, i) => {
    const el = document.createElement('div');
    el.className = `ms ms-${m.side}`;
    el.innerHTML = `<div class="ms-dot">...</div><div class="ms-card">...</div>`;
    container.appendChild(el);
});
```

Each milestone has: `year`, `title`, `description`, `tags[]`, `side` (left/right), and optionally `current: true`.

---

### 2. The Winding SVG Path

**File:** `timeline.js` → `buildPath()`

A smooth bezier curve is drawn through waypoints collected from the DOM:

1. **Hero orb** → starting point
2. **Each `.ms-dot`** → intermediate waypoints
3. **Page bottom** → end point

```js
// Collect positions relative to the wrapper
const r = dot.getBoundingClientRect();
const pr = wrap.getBoundingClientRect();
pts.push({ x: r.left - pr.left + r.width/2, y: r.top - pr.top + r.height/2 });
```

Then a cubic bezier SVG path is built:
```js
d += ` C ${prev.x} ${midY}, ${curr.x} ${midY}, ${curr.x} ${curr.y}`;
```

Two `<path>` elements share the same `d` attribute:
- `#road-bg` — faint dashed line (always visible, shows the full trail)
- `#road-fill` — gradient-colored line (revealed progressively via `stroke-dashoffset`)

---

### 3. Scroll-Driven Path Progress

**File:** `timeline.js` → `onScroll()`

The colored path fills using the **stroke-dasharray trick**:

```js
// On init: hide the entire path
fillPath.setAttribute('stroke-dasharray', totalLength);
fillPath.setAttribute('stroke-dashoffset', totalLength);   // fully hidden

// On scroll: reveal proportionally
const pct = scrolled / totalScrollable;
fillPath.setAttribute('stroke-dashoffset', totalLength * (1 - pct));
```

When `dashoffset = totalLength`, nothing is visible. When `dashoffset = 0`, the full path is shown. By varying it with scroll percentage, the path "fills" as you scroll.

---

### 4. Traveler Dot

A `<circle>` element in the SVG moves along the path using:

```js
const point = fillPath.getPointAtLength(pct * pathLen);
traveler.setAttribute('cx', point.x);
traveler.setAttribute('cy', point.y);
```

`getPointAtLength()` is a native SVG method that returns the x/y coordinate at any distance along the path.

---

### 5. Milestone Activation

As the user scrolls, each milestone's dot position is checked:

```js
const dotRect = dot.getBoundingClientRect();
if (dotRect.top < window.innerHeight * 0.7) {
    ms.classList.add('active');
}
```

When `active` is added, CSS transitions kick in:
- The dot glows and scales up
- The card slides in from the side with opacity animation

---

### 6. Star Background

**File:** `timeline.js` → `initStars()` + `drawStars()`

A `<canvas>` element fills the page background with 120 randomly placed stars. Each star has a flickering opacity driven by `Math.sin(time * speed)`, creating a subtle twinkling effect using `requestAnimationFrame`.

---

### 7. Scroll Progress Bar

A fixed `<div>` at the top of the page. Its width is set as a percentage of how far the user has scrolled:

```js
const pct = (scrollY / (scrollHeight - innerHeight)) * 100;
progressBar.style.width = pct + '%';
```

Styled with a gradient matching the path colors.

---

### 8. Mouse Ambient Glow

A fixed `<div>` with a large radial gradient follows the cursor:

```js
window.addEventListener('mousemove', (e) => {
    mouseGlow.style.left = e.clientX + 'px';
    mouseGlow.style.top = e.clientY + 'px';
});
```

CSS handles the smooth trailing with `transition: left 0.3s, top 0.3s`.

---

### 9. Animated Gradient Border (Statement Card)

Uses `@property` and `conic-gradient`:

```css
@property --angle {
    syntax: "<angle>";
    initial-value: 0deg;
    inherits: false;
}

.statement-body::before {
    background: conic-gradient(from var(--angle), #818cf8, #a855f7, #ec4899, #22d3ee, #818cf8);
    animation: rotateBorder 4s linear infinite;
}

@keyframes rotateBorder {
    to { --angle: 360deg; }
}
```

A `::before` pseudo-element draws the rotating gradient behind, and a `::after` fills the interior with the background color, creating the illusion of an animated border.

---

### 10. Personal Statement

A 150+ word personal statement in the "Who I Am" section satisfies the assignment requirement. It covers:
- Background and motivation
- Philosophy of building from scratch
- Interest in computational linguistics
- Quantum computing exploration

---

## CSS Class Naming Convention

Simple, short class names throughout:

| Class | Purpose |
|-------|---------|
| `.ms` | Milestone container |
| `.ms-left` / `.ms-right` | Side alternation |
| `.ms-dot` | Dot on the path |
| `.ms-card` | Content card |
| `.ms-tag` | Emoji tag pill |
| `.sk` | Skill cloud tag |
| `.about-wrap` | Page wrapper |
| `.road-svg` | SVG path layer |

---

## Page Navigation Fix

The scroll-down-to-next-page navigation required an additional check in `script.js` because the IntersectionObserver with `threshold: 1.0` wasn't reliably triggering on scrollable pages:

```js
const atBottom = scrollTop + clientHeight >= scrollHeight - 10;
if (e.deltaY > 0 && atBottom && !pageHasNoScroll) {
    navigateTo(getNextPage());
}
```

This ensures scrolling past the bottom of the about page correctly transitions to the projects page.
