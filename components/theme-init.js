document.documentElement.classList.remove('no-js');
document.documentElement.classList.add('js-enabled');


// ── Site defaults ──
// What a first time visitor gets. Once they flip a toggle in the settings panel
// their choice is saved in localStorage and wins over these.
// (keys are the same as the localStorage keys)
window.SITE_DEFAULTS = {
    theme: 'dark',          // 'dark' | 'light'
    autoscroll: false,      // scrolling past the bottom/top moves to the next/prev page
    terminalMode: false,    // boot screen + cinematic name scroll on the home page
    projectView: 'panel',   // 'flip' | 'panel'  what clicking a project card does
};

// saved choice if there is one, otherwise the default (as a string, like localStorage)
window.getSetting = (key) => {
    const saved = localStorage.getItem(key);
    return saved !== null ? saved : String(window.SITE_DEFAULTS[key]);
};


if (window.getSetting('theme') === 'dark') {
    document.body.classList.add('dark-mode');
}

// terminal mode = boot screen + cinematic home scroll. styles.css only enables those under html.terminal-mode
if (window.getSetting('terminalMode') === 'true') {
    document.documentElement.classList.add('terminal-mode');
}

// project cards: flip (the original) or open a detail panel. css for panel mode lives under html.project-view-panel
if (window.getSetting('projectView') === 'panel') {
    document.documentElement.classList.add('project-view-panel');
}
