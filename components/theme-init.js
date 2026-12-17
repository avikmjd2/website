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
