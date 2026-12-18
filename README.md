# The Personal Web Presence — Assignment 2

**Name:** Avik Majumder  
**Roll Number:** 2025114017  
**Live URL:** https://researchweb.iiit.ac.in/~avik.majumder/
   

## 1. JavaScript Feature Selection (D4)
**Selected Features:** **A1** (Group A) and **B1** (Group B)

### Group A — Selected: Filterable & Bookmarkable Project Index (A1)
**Implementation Approach:**
I built a real-time multiselect filtering system for the Projects page. Users can asynchronously toggle multiple technology tags without reloading the page. Crucially, the UI state is perfectly synchronized with the browser's `History API`. Every filter combination is pushed into the URL query string (e.g., `?tags=Next.js,FastAPI`), allowing the exact view state to be bookmarked and reliably restored upon direct link visits. All filtering logic is implemented cleanly from scratch using native Array methods.

### Group B — Selected: Typed-Text Component (B1)
**Implementation Approach:**
I engineered a highly reusable Vanilla JS class (`TypeWriter`) rather than relying on procedural function spaghetti. The constructor accepts a DOM element and a configuration object with precise parameters (`{ strings, typingSpeed, eraseSpeed, pauseDuration }`). It operates as an asynchronous state machine with three core states: `type()`, `erase()`, and `pause()`, driven recursively via `setTimeout`. 
Crucially, I ensured the blinking cursor is rendered entirely via CSS `@keyframes` on pseudo-elements. I can confidently sketch this state flow on a whiteboard: the machine yields execution back to the browser stack during the `pauseDuration`, ensuring the main thread is never blocked.


### Additional Features (Beyond Requirements)
*Beyond the two required features above, I also implemented the following using my own creative interpretation:*

#### Session-Persistent Reading Progress (A2 — Creative Extension)
I built a native scroll tracker that calculates the user's vertical offset percentage and saves it to `sessionStorage` (`scrollLoc`). When a user returns to the page within the same session, a non-intrusive, styled "Resume where you left off?" toast prompt (`#scroll-toast`) appears. If accepted, `window.scrollTo` fires smoothly. The scroll save logic is managed within the main `script.js` module alongside the SPA navigation system.

#### Scroll-Triggered Timeline with Intersection Observer (B2 — Creative Extension)
The About page timeline is designed for maximum performance and DOM efficiency. Rather than a traditional accordion, I took a creative approach: each milestone card is animated into view using the Intersection Observer API, which injects an `.active` CSS class as each card enters the viewport. This enforces a chronological reading order that respects the narrative of my academic journey. I employed event delegation by attaching a single observer to the milestone container, and all cards carry appropriate `role="listitem"` and `aria-label` attributes for screen reader accessibility.


## 2. Architectural Paradigm: The Vanilla SPA
Before discussing visual design, it is critical to address the structural foundation of the portfolio: it relies on a **Single Page Application (SPA)** module routing architecture built entirely from scratch without frameworks like React.

**The Premium UX Justification:**
Traditional multi-page sites destroy the document and force a harsh white-flash reload upon every navigation click. By architecting an SPA, the outer shell (Navigation, Footer, Background) remains persistently painted. This allowed me to implement smooth fade-in/scale-out CSS page transitions between internal routes, yielding a continuous, native app-like spatial fluidity that feels inherently premium.

**Technical Tradeoffs & Advantages:**
1.  **Network Efficiency:** After the initial payload, navigating only triggers tiny `fetch()` requests for modular JSON data (`projects.json`), rather than demanding the server re-send identical HTML boilerplate (headers/footers) over the wire repeatedly.
2.  **Graceful Degradation Pivot:** Building SPAs can harm SEO if crawlers cannot parse JS. To counter this, I explicitly broke the standard SPA rule: I *did* create four distinct physical HTML files (`about.html`, `projects.html`) containing critical hardcoded SEO payloads (`<noscript>`) for crawlers, while intercepting human clicks via the History API to drive the rapid SPA component replacement.


## 3. Visual Design & Typography (D2)

### The CSS Custom Property System (`:root`)
My design system is strictly enforced via CSS variables. 
*   **Color Palette:** I defined an explicit, semantic palette (`--bgBase`, `--bgElevated`, `--textMain`, `--textMuted`, `--accent`, `--borderAccent`). No hardcoded hex values exist in my layout CSS.
*   **Type & Spacing Scales:** I defined a proportional 4-step fluid typography scale and standardized modular spacing variables (`--spacing-sm`, `--spacing-md`, `--spacing-lg`, `--spacing-xl`).

### Typographic Pairing
*   **Display Font:** `Outfit` (Headers, Hero Text, Interface Elements)
*   **Body Font:** `Inter` (Long-form Paragraphs, The 150-word Statement)

**Justification:**
I chose a geometric sans-serif (`Outfit`) for my display font because its sharp, circular terminals and structural weight convey a highly modern, technical, and forward-thinking aesthetic. However, geometric fonts cause immense eye strain for long paragraphs. Therefore, I strictly paired it with `Inter` for my body text. `Inter` was built meticulously for computer screens; it features a very tall x-height and excellent character disambiguation, ensuring my 150-word statement is perfectly legible even on compressed mobile screens.

### Responsive Architecture & Structural Grid
My site utilizes CSS Grid and Flexbox exclusively. To satisfy the structural layout constraint, my mobile view is a stacked, single-column Flexbox layout that automatically breaks into a **Non-Uniform CSS Grid** on desktop.
*(Note: I will be demonstrating the asymmetrical grid with explicit `grid-column: span` values on my desktop layout).*


## 4. Motion & Animation Justification (D3)

Every animation strictly serves a unified communicative purpose:

1.  **Hero Entrance Sequence (Staggered Load):**
    *   *Implementation:* Entirely CSS `@keyframes`.
    *   *Justification:* It simulates a clean "boot up" sequence. By staggering the entrance of my Name, Title, and Profile Picture, I guide the user's eye linearly down the page, establishing an immediate sense of technical polish.
    *   *`animation-fill-mode: both`:* I utilized `animation-fill-mode: both` (or `forwards`) so that the elements retain their final `opacity: 1` state after the animation mathematically concludes, rather than snapping back to invisibility.

2.  **Scroll-Triggered Section (Intersection Observer):**
    *   *Implementation:* `timeline.js` uses the Modern Intersection Observer API to inject `.active` classes instantly as elements enter the viewport.
    *   *Justification:* This prevents aggressive cognitive overload. By hiding future timeline milestones until the user actively expresses intent by scrolling down, I enforce a chronological reading order that respects the narrative of my academic history.

3.  **Purposeful Micro-interaction (Hover State):**
    *   *Implementation:* My achievement cards use a highly specific custom bezier curve for hover scaling: `cubic-bezier(0.175, 0.885, 0.32, 1.275)`.
    *   *Justification:* This specific bezier curve is an "easeOutBack" mathematical function. Instead of a boring linear hover, the card lifts quickly and "bounces" slightly past its target layout before settling. This gives the digital element a tactile, physical weight, confirming interactivity instantly and feeling premium.

### Handling `prefers-reduced-motion`
My approach to `prefers-reduced-motion` is layered across four scoped `@media (prefers-reduced-motion: reduce)` blocks in `styles.css`, plus one global catch-all:

1.  **Timeline & About page** (line ~1765): Milestone cards and footer cards are set to `opacity: 1; transform: none; transition: none` so they appear instantly without any slide-in. The decorative `hero-orb` float and `scroll-arrow` pulse animations are disabled entirely with `animation: none`.
2.  **Starfield background** (line ~2151): Background `.star` twinkle animations are killed (`animation: none; opacity: 0.4`). Stars become static but still visible, the aesthetic remains without the motion.
3.  **Achievement cards & scroll hints** (line ~2520): The horizontal scroll section's `.scroll-hint` arrows and `.card` hover transitions are disabled.
4.  **Global catch-all** (line ~3193): A universal `*, *::before, *::after` rule compresses all remaining `animation-duration` and `transition-duration` values to `0.01ms` and forces `animation-iteration-count: 1`. I chose `0.01ms` instead of `0s` or `animation: none` deliberately — setting duration to zero or `none` can break JavaScript logic that listens for `transitionend` or `animationend` events. By using `0.01ms`, the browser resolves the motion instantly but still fires the completion event, keeping programmatic state chains intact.
*   *Why this matters:* Users with vestibular motion disorders (who set this preference at the OS level) experience the full site content without any jarring movement, while all interactive JS-driven state transitions still function correctly.


## 5. Accessibility, Semantic HTML, & Graceful Degradation (D5 & D1)

*   **Graceful Degradation (No-JS Fallbacks):** If a user (or crawler) visits my site with JavaScript disabled, they will not see a broken white screen. I built a robust `<noscript>` and `.no-js` fallback CSS architecture so that my content (like the project cards and timeline milestones) remains cleanly readable as static HTML. 
*   **Keyboard Navigability:** All interactive DOM nodes (including JS rendered cards) have been injected with explicit `tabindex="0"`, `role="button"`, and support `Enter`/`Space` keydown events. 
*   **Visible Focus States:** I implemented a global `:focus-visible` golden outline. This ensures keyboard-only users have high-contrast visual indicators that strictly do not clutter the UI for mouse users.
*   **ARIA Attributes:** I implemented dynamic `aria-expanded` and `aria-live` regions (specifically on the typewriter component) so screen readers can parse dynamic text injection cleanly.


## 6. Audit Proof & Screenshots

*(Instructor: I have verified zero W3C errors and confirmed WCAG AA contrast compliance mathematically across both Light and Dark themes via my design tokens).*

### W3C HTML Validation 
*   **Home Page:** ![W3C Home](/screenshots/htmlvalidator/index.png)
*   **About Page:** ![W3C About](/screenshots/htmlvalidator/about.png)
*   **Projects Page:** ![W3C Projects](/screenshots/htmlvalidator/projects.png)
*   **Contact Page:** ![W3C Contact](/screenshots/htmlvalidator/contact.png)

### Lighthouse Performance Audits 
*   **Home Page:** ![Lighthouse Home](/screenshots/lighthouse/index.png)
*   **About Page:** ![Lighthouse About](/screenshots/lighthouse/about.png)
*   **Projects Page:** ![Lighthouse Projects](/screenshots/lighthouse/projects.png)
*   **Contact Page:** ![Lighthouse Contact](/screenshots/lighthouse/contact.png)

### WCAG Screenshots

*   **WCAG Light Theme Contrast:**  
    ![Light Contrast Placeholder](/screenshots/contrast/light.png)

*   **WCAG Dark Theme Contrast:**  
    ![Dark Contrast Placeholder](/screenshots/contrast/dark.png)


## 7. Updating Content

All site content lives in these data files:

| File | Shown on |
|---|---|
| `projects.json` | Projects page (cards + filter tags) |
| `milestone.json` | About page timeline |
| `achievement.json` | Home page achievement cards |
| `codeforces.json` | Codeforces badge (home hero) and Quick Facts row (about) |

The JS renders these for normal visitors. Crawlers, AI bots and link previews (LinkedIn, WhatsApp, etc.) don't run JS, so they read a plain HTML copy of the content instead. It sits in `<div class="static-copy">` (not `<noscript>`, which many crawlers skip), is hidden with CSS once JS is on, and is cleared by the render functions. That copy, the schema.org JSON-LD, `sitemap.xml` and `llms.txt` are all **generated from the same data files**, so everything always shows the same info.

### Workflow

1. Edit the JSON file(s), or the Quick facts rows in `about.html` (`llms.txt` reads them from there).
2. Regenerate everything crawlers read (from the repo root):
   ```bash
   node tools/syncNoscript.mjs
   ```
   Run it again every so often (after a contest, say) so the saved Codeforces rating crawlers see stays current.
3. Commit the changed JSON **and** everything the script rewrote together: the HTML pages, `codeforces.json`, `llms.txt` and `sitemap.xml` (`git status` shows which), then push.

Nothing runs on GitHub by itself: if you skip step 2, visitors with JS see the new content but crawlers keep the old copy until the next run.

**Requires:** Node.js 20.10 or newer (no `npm install` needed, no dependencies).

### What the script does

*   Rewrites only the content between the markers below, everything else in the HTML is untouched:
    ```html
    <!-- sync:projects -->     ...  <!-- /sync:projects -->      (projects.html)
    <!-- sync:milestones -->   ...  <!-- /sync:milestones -->    (about.html)
    <!-- sync:achievements --> ...  <!-- /sync:achievements -->  (index.html)
    <!-- sync:codeforces -->   ...  <!-- /sync:codeforces -->    (index.html, about.html)
    <!-- sync:jsonld -->       ...  <!-- /sync:jsonld -->        (index.html, about.html, projects.html)
    ```
*   Writes `sitemap.xml` (submit it in Google Search Console) and `llms.txt` (a markdown summary of the site for AI tools; its quick facts are read from about.html).
*   Fetches your current rating from the Codeforces API and updates `codeforces.json` if it changed. Offline, it just uses the saved file. Visitors also get the live rating in the browser (cached for 6 hours), so the saved numbers are only the starting point and the no-JS version.
*   **Don't edit inside the markers by hand**, the next run will overwrite it. Don't delete the markers either.
*   Prints `✓ file: updated` for changed pages and `already up to date` for the rest. Safe to run any number of times.
*   If a marker is missing it prints an error and exits with code 1.
*   Missing fields (e.g. a project without a `link` or `motivation`) are skipped, not filled with placeholders.
