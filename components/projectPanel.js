// project detail panel (projectView: 'panel')
// clicking a card opens a centered panel over a blurred page with everything about the project.
// closes on the X, Esc, or a click on the blurred background

let _overlay = null;    // the overlay while the panel is open
let _lastCard = null;   // card that opened it, focus goes back there on close
let _onKey = null;
let _onClose = null;   // runs when the visitor closes it

const githubIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>`;

// "Tiny Slurm" -> "tiny-slurm", for the terminal style header
export const toSlug = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const buildPanelHTML = (project) =>
{
    const tagsHTML = (project.tech_stack || []).map(tech => `<span class="tag">${tech}</span>`).join('');

    // same rule as the card: only the sections this project has
    const sectionsHTML = [
        ["Why I Built It", project.motivation],
        ["Tradeoffs", project.tradeoffs],
        ["Looking Back", project.reflection],
    ]
        .filter(([, text]) => text)
        .map(([heading, text]) => `
            <section class="panel-section">
                <h3 class="back-subtitle">${heading}</h3>
                <p>${text}</p>
            </section>`)
        .join('');

    const linkHTML = project.link ? `
            <a class="panel-link" href="${project.link}" target="_blank" rel="noopener noreferrer">
                ${githubIcon} View source
            </a>` : '';

    return `
        <div class="project-panel" role="dialog" aria-modal="true" aria-labelledby="project-panel-title" tabindex="-1">
            <button class="panel-close" type="button" aria-label="Close project details">&times;</button>
            <p class="panel-path">~/avik$ cat ./projects/${toSlug(project.title)}.md</p>
            <h2 id="project-panel-title" class="panel-title">${project.title}</h2>
            <div class="panel-meta">
                ${project.status ? `<span class="panel-status">${project.status}</span>` : ''}
                ${tagsHTML}
            </div>
            <p class="panel-desc">${project.description}</p>
            ${sectionsHTML}
            ${linkHTML}
        </div>`;
};

// keep Tab inside the panel while it is open
const trapFocus = (e) =>
{
    const focusables = _overlay.querySelectorAll('button, a[href]');
    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey && document.activeElement === first)
    {
        e.preventDefault();
        last.focus();
    }
    else if (!e.shiftKey && document.activeElement === last)
    {
        e.preventDefault();
        first.focus();
    }
};

// transform that puts the panel exactly over the card (for growing out of it / back into it)
const cardTransform = (panel, card) =>
{
    const from = card.getBoundingClientRect();
    const to = panel.getBoundingClientRect();

    const dx = (from.left + from.width / 2) - (to.left + to.width / 2);
    const dy = (from.top + from.height / 2) - (to.top + to.height / 2);

    return `translate(${dx}px, ${dy}px) scale(${from.width / to.width}, ${from.height / to.height})`;
};

// grow only on bigger screens (phone gets the bottom sheet) and if the visitor is ok with motion
const canGrow = (card) =>
    card && document.contains(card) &&
    !window.matchMedia('(max-width: 768px)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function openProjectPanel(project, card, onClose = null)
{
    if (_overlay) closeProjectPanel(true);

    _lastCard = card || null;
    _onClose = onClose;

    _overlay = document.createElement('div');
    _overlay.className = 'project-overlay';
    _overlay.innerHTML = buildPanelHTML(project);
    document.body.appendChild(_overlay);

    // background stays still while the panel is open
    document.documentElement.classList.add('panel-open');

    // wheel inside the panel shouldnt reach the autoscroll (page change) listener on window
    _overlay.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });

    _overlay.addEventListener('click', (e) =>
    {
        // click on the blurred background (not the panel) or on the X
        if (e.target === _overlay || e.target.closest('.panel-close')) closeProjectPanel(false, true);
    });

    _onKey = (e) =>
    {
        if (e.key === 'Escape') closeProjectPanel(false, true);
        if (e.key === 'Tab') trapFocus(e);
    };
    document.addEventListener('keydown', _onKey);

    // next frame so the css transition actually runs
    requestAnimationFrame(() =>
    {
        if (!_overlay) return;
        const panel = _overlay.querySelector('.project-panel');

        if (canGrow(card))
        {
            // start sitting on top of the card, then let the transition take it to the middle
            _overlay.classList.add('grow');
            panel.style.transition = 'none';
            panel.style.transform = 'none';
            panel.style.transform = cardTransform(panel, card);
            panel.offsetWidth;      // apply that start position before animating
            panel.style.transition = '';
            panel.style.transform = '';
        }

        _overlay.classList.add('is-open');
        _overlay.querySelector('.project-panel').focus({ preventScroll: true });
    });
}

// byUser = closed with X / Esc / background, not by Back or a page change
export function closeProjectPanel(instant = false, byUser = false)
{
    if (!_overlay) return;

    const onClose = _onClose;
    _onClose = null;

    const overlay = _overlay;
    _overlay = null;

    document.removeEventListener('keydown', _onKey);
    _onKey = null;
    document.documentElement.classList.remove('panel-open');

    const card = _lastCard;
    if (card && document.contains(card)) card.focus({ preventScroll: true });
    _lastCard = null;

    if (byUser && onClose) onClose();

    if (instant)
    {
        overlay.remove();
        return;
    }

    // shrink back into the card if it is still there, otherwise just fade
    if (overlay.classList.contains('grow') && canGrow(card))
    {
        const panel = overlay.querySelector('.project-panel');
        panel.style.transform = cardTransform(panel, card);
    }

    overlay.classList.remove('is-open');
    setTimeout(() => overlay.remove(), 450);
}

export const isProjectPanelOpen = () => _overlay !== null;
