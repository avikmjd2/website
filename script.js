import { ProjectCard } from "./components/card.js";
import { initTimeLine } from "./components/timeline.js";
import { TypeWriter } from "./components/typingCard.js";
import projectData from './projects.json' with { type: 'json' };
import milestoneData from './milestone.json' with { type: 'json' };
import { stars } from "./components/stars.js";
import { Boot } from "./components/boot.js";
import achievements from './achievement.json' with {type: 'json'}
import { Achievement } from "./components/achievementCard.js";
import { initHorizontalScroll, destroyHorizontalScroll } from "./components/horizontalScroll.js";
import { openProjectPanel, closeProjectPanel, isProjectPanelOpen, toSlug } from "./components/projectPanel.js";
import { initCodeforces } from "./components/codeforces.js";


const boot = new Boot();
const pageCache = new Map();

if (boot)
    boot.start();


// ── Easter egg: replay the boot screen ──
// click "root@avik:~#" in the footer, or type "boot" anywhere outside the form fields.
// the footer is outside #content so this only needs to run once
const footerBrand = document.querySelector('.footer-brand');
if (footerBrand) {
    footerBrand.style.cursor = 'pointer';
    footerBrand.title = 'reboot';
    footerBrand.addEventListener('click', () => boot.replay());
}

let _typedKeys = '';
document.addEventListener('keydown', (e) => {
    const tag = e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target.isContentEditable) return;
    if (e.key.length !== 1) return; // only letters etc, not Shift/Enter/arrows

    _typedKeys = (_typedKeys + e.key.toLowerCase()).slice(-4);
    if (_typedKeys === 'boot') {
        _typedKeys = '';
        boot.replay();
    }
});


const PAGE_ORDER = ['index.html', 'about.html', 'projects.html', 'contact.html'];

let _scrollNav = {
    observer: null,
    wheelHandler: null,
    cooldown: false,
    timeoutId: null,
    resize: null
};

let _typeWriterInstance = null;
let _timelineDestroy = null;
let _autoScroll = window.getSetting('autoscroll') === 'true'; // default lives in theme-init.js

const getCurrentPageFile = () => {
    const path = window.location.pathname;
    const file = path.substring(path.lastIndexOf('/') + 1);
    return file || 'index.html';
};

const getNextPage = () => {
    const current = getCurrentPageFile();
    const idx = PAGE_ORDER.indexOf(current);
    if (idx === -1 || idx >= PAGE_ORDER.length - 1) return null;
    return PAGE_ORDER[idx + 1];
};

const getPrevPage = () => {
    const current = getCurrentPageFile();
    const idx = PAGE_ORDER.indexOf(current);
    if (idx <= 0) return null;
    return PAGE_ORDER[idx - 1];
};

let _settingsCloseHandler = null;

const setupNavInteractions = () => {
    if (_settingsCloseHandler) {
        document.removeEventListener('click', _settingsCloseHandler);
        _settingsCloseHandler = null;
    }

    const settingsBtn = document.getElementById('settingsBtn');
    const panel = document.getElementById('panel');

    if (settingsBtn && panel) {
        if (!settingsBtn.dataset.initialized) {
            settingsBtn.dataset.initialized = 'true';
            settingsBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const isOpen = panel.classList.toggle('open');
                settingsBtn.classList.toggle('active', isOpen);
                settingsBtn.setAttribute('aria-expanded', isOpen);
            });
        }

        _settingsCloseHandler = (e) => {
            if (!settingsBtn.contains(e.target) && !panel.contains(e.target)) {
                panel.classList.remove('open');
                settingsBtn.classList.remove('active');
                settingsBtn.setAttribute('aria-expanded', 'false');
            }
        };
        document.addEventListener('click', _settingsCloseHandler);
    }

    const themeToggle = document.getElementById('theme-toggle');
    if (!themeToggle) return;

    // default theme comes from SITE_DEFAULTS (theme-init.js), only saved once the user toggles it
    const isDark = window.getSetting('theme') === 'dark';
    document.body.classList.toggle('dark-mode', isDark);
    themeToggle.checked = isDark;

    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');

    if (themeToggle.dataset.initialized) return;
    themeToggle.dataset.initialized = 'true';

    themeToggle.addEventListener('change', () => {
        document.body.classList.toggle('dark-mode');
        const mode = document.body.classList.contains('dark-mode') ? 'dark' : 'light';
        localStorage.setItem('theme', mode);
        themeToggle.setAttribute('aria-label', mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    });

    const autoNavigation = document.getElementById("autoscroll-toggle");
    if (autoNavigation) {
        autoNavigation.checked = _autoScroll;

        autoNavigation.addEventListener('change', () => {
            _autoScroll = !_autoScroll;
            localStorage.setItem('autoscroll', _autoScroll);
            if (_autoScroll) {
                setupScrollNavigation();
            } else {
                cleanupScrollNavigation();
            }
        });
    }

    // terminal mode: boot screen + cinematic home scroll (css is gated on html.terminal-mode)
    const terminalToggle = document.getElementById("terminal-toggle");
    if (terminalToggle) {
        terminalToggle.checked = document.documentElement.classList.contains('terminal-mode');

        terminalToggle.addEventListener('change', () => {
            const isOn = terminalToggle.checked;
            document.documentElement.classList.toggle('terminal-mode', isOn);
            localStorage.setItem('terminalMode', isOn);

            // turning it on plays the boot right away so you see what changed
            if (isOn) boot.replay();
        });
    }


    const hamburger = document.getElementById('hamburger');

    const navLinks = document.querySelector('.nav-links');
    const overlay = document.getElementById('nav-overlay');

    if (hamburger && navLinks && !hamburger.dataset.initialized) {
        hamburger.dataset.initialized = 'true';

        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.setAttribute('aria-controls', 'nav-links'); // Assuming navLinks has or needs an ID, but valid standard context
        navLinks.id = navLinks.id || 'primary-nav';
        hamburger.setAttribute('aria-controls', navLinks.id);

        const closeNav = () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('open');
            hamburger.setAttribute('aria-expanded', 'false');
            if (overlay) overlay.classList.remove('show');
        };

        hamburger.addEventListener('click', () => {
            const isExpanding = !hamburger.classList.contains('active');
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('open');
            hamburger.setAttribute('aria-expanded', isExpanding ? 'true' : 'false');
            if (overlay) overlay.classList.toggle('show');
        });

        if (overlay) {
            overlay.addEventListener('click', closeNav);
        }

        // Close nav when a link is clicked
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', closeNav);
        });
    }
};


const cleanupScrollNavigation = () => {
    if (_scrollNav.observer) {
        _scrollNav.observer.disconnect();
        _scrollNav.observer = null;
    }
    if (_scrollNav.wheelHandler) {
        window.removeEventListener('wheel', _scrollNav.wheelHandler);
        _scrollNav.wheelHandler = null;
    }
    if (_scrollNav.resize) 
    {
        window.removeEventListener('resize', _scrollNav.resize);
        _scrollNav.resize = null;
    }
    if (_scrollNav.timeoutId) {
        clearTimeout(_scrollNav.timeoutId);
        _scrollNav.timeoutId = null;
    }
    _scrollNav.cooldown = false;
};

const setupScrollNavigation = () => {
    cleanupScrollNavigation();

    if(!_autoScroll) return;

    _scrollNav.cooldown = true;
    _scrollNav.timeoutId = setTimeout(() => { _scrollNav.cooldown = false; }, 1200);

    const startCooldown = () => {
        _scrollNav.cooldown = true;
        if (_scrollNav.timeoutId) clearTimeout(_scrollNav.timeoutId);
        _scrollNav.timeoutId = setTimeout(() => { _scrollNav.cooldown = false; }, 1200);
    };

    const sentinel = document.getElementById('page-bottom-reached');
    if (sentinel) {
        _scrollNav.observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && !_scrollNav.cooldown) {
                const next = getNextPage();
                if (next) {
                    console.log('Bottom reached → navigating to', next);
                    startCooldown();
                    navigateTo(next);
                }
            }
        }, { threshold: 1.0 });

        _scrollNav.observer.observe(sentinel);
    }


    let cachedScrollHeight = document.documentElement.scrollHeight;
    let cachedClientHeight = document.documentElement.clientHeight;

    _scrollNav.resize = () => {
        cachedScrollHeight = document.documentElement.scrollHeight;
        cachedClientHeight = document.documentElement.clientHeight;
    };
    window.addEventListener('resize', _scrollNav.resize, { passive: true });

    _scrollNav.wheelHandler = (e) => {
        if (_scrollNav.cooldown) return;

        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const atTop = scrollTop <= 1;
        const pageHasNoScroll = cachedScrollHeight <= cachedClientHeight + 5;

        if (e.deltaY < 0 && atTop) {
            const prev = getPrevPage();
            if (prev) {
                console.log('Top reached → navigating to', prev);
                startCooldown();
                navigateTo(prev, "up");
            }
        }

        if (e.deltaY > 0 && pageHasNoScroll) {
            const next = getNextPage();
            if (next) {
                console.log('No-scroll page, scrolling down → navigating to', next);
                startCooldown();
                navigateTo(next, "down");
            }
        }

        const atBottom = scrollTop + cachedClientHeight >= cachedScrollHeight - 10;
        if (e.deltaY > 0 && atBottom && !pageHasNoScroll) {
            const next = getNextPage();
            if (next) {
                console.log('Bottom of scrollable page → navigating to', next);
                startCooldown();
                navigateTo(next, "down");
            }
        }
    };

    window.addEventListener('wheel', _scrollNav.wheelHandler, { passive: true });
};


// Page currently rendered inside #content (lets popstate tell a same-page
// history change, like a filter, apart from a real page change)
let _renderedPage = null;

// footer has 2026 hardcoded as the no-JS fallback, keep it current
const updateFooterYear = () => {
    const yearEl = document.getElementById('footer-year');
    if (!yearEl) return;

    const year = String(new Date().getFullYear());
    yearEl.textContent = year;
    yearEl.setAttribute('datetime', year);
};

const init = () => {
    const currpage = getCurrentPageFile();
    _renderedPage = currpage;
    updateFooterYear();
    initCodeforces();   // hero badge (home) + quick facts (about), returns early on other pages
    setupNavInteractions();
    setupScrollNavigation();
    loadData();
    updateNavBar(currpage);
    renderSiteWiseComp(currpage)
};

document.addEventListener('DOMContentLoaded', init);


// push: false when called from popstate, since the browser has already
// moved through history and pushing again would break Back/Forward
const navigateTo = (url, dir = 'ukn', { push = true } = {}) => {
    const target = new URL(url, window.location.href);
    const pagePath = target.pathname;
    const pageKey = pagePath.substring(pagePath.lastIndexOf('/') + 1) || 'index.html';

    cleanupScrollNavigation();

    if (_typeWriterInstance) {
        _typeWriterInstance.destroy();
        _typeWriterInstance = null;
    }

    if (_timelineDestroy) {
        _timelineDestroy();
        _timelineDestroy = null;
    }

    destroyHorizontalScroll();

    closeProjectPanel(true);
    _panelInHistory = false;


    const contentDiv = document.getElementById('content');
    
    if(!_autoScroll && dir==='ukn')
    {
        const loader = document.createElement('div');
        loader.id = 'loader';
        loader.className = 'page-loader';
        loader.innerHTML = `<div class="loader-ring"></div><span class="loader-text">Loading</span>`;
        document.body.appendChild(loader);
        requestAnimationFrame(() => loader.classList.add('show'));
        

        dir = 'down'

    }
    

    if (dir == "up")
        contentDiv.classList.add('page-transitioning-up')
    else
        contentDiv.classList.add('page-transitioning-down')


    const changeContent = (title,contentHTML) =>{

        setTimeout(() => {
            if (boot)
                boot.destroy()
    
            document.title = title;
            document.getElementById('content').innerHTML = contentHTML;
            if (push)
                window.history.pushState({ path: pagePath + target.search }, '', pagePath + target.search);
            init();
            if (dir == "up") {
                setTimeout(() => {
                    const scrollPos = document.body.scrollHeight - window.innerHeight - 50;
                    window.scrollTo(0, scrollPos > 0 ? scrollPos : document.body.scrollHeight);
                    contentDiv.classList.remove('page-transitioning-up');
                }, 50);
    
            }
            else {
                window.scrollTo(0, 0);
                contentDiv.classList.remove('page-transitioning-down');
    
            }
    
    
            const existingLoader = document.getElementById('loader');
            if (existingLoader) existingLoader.remove();
            
        }, 300);
    }


    if(pageCache.has(pageKey))
    {
        const cachedData = pageCache.get(pageKey);
        changeContent(cachedData.title, cachedData.content);
    }
    else
    {
        fetch(pagePath)
            .then(response => response.text())
            .then(html => {
    
                const parser = new DOMParser();
                const doc = parser.parseFromString(html, 'text/html');
                const contentEl = doc.getElementById('content');
                if (!contentEl) {
                    console.error('Page has no #content element:', url);
                    return;
                }

                pageCache.set(pageKey, {
                        title: doc.title,
                        content: contentEl.innerHTML
                });

                changeContent(doc.title, contentEl.innerHTML);
            })
            .catch((err) => {
                console.error('Error loading page:', err);
                contentDiv.innerHTML = `<span>WE ENCOUNTERED A PROBLEM. PLEASE RELOAD</span>`;
                const existingLoader = document.getElementById('loader');
                if (existingLoader) existingLoader.remove();
    
            });

    }

        
    
};

document.addEventListener('click', (e) => {
    // Let the browser handle new-tab/new-window clicks and already-handled events
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    // closest() so clicks on elements inside a link (e.g. the logo's dot) still count
    const link = e.target.closest('a');
    if (!link || link.target === '_blank' || link.hasAttribute('download')) return;

    const href = link.getAttribute('href');
    if (!href) return;

    const dest = new URL(href, window.location.href);
    if (dest.origin !== window.location.origin || !dest.pathname.endsWith('.html')) return;

    e.preventDefault();
    navigateTo(href);
});

window.onpopstate = () => {
    const page = getCurrentPageFile();

    // Same page (e.g. Back after applying a project filter): re-sync, don't reload
    if (page === _renderedPage) {
        if (page === 'projects.html') {
            // rerender cards only if the filter changed, not just ?p
            const shownTags = Array.from(document.querySelectorAll('.filter-checkbox:checked')).map(cb => cb.value);
            if (getTagsFromURL().sort().join(',') !== shownTags.sort().join(',')) syncFiltersFromURL();

            syncPanelFromURL();
        }
        return;
    }

    navigateTo(window.location.href, 'ukn', { push: false });
};


document.addEventListener("visibilitychange", (e) => {
    if (document.visibilityState === "hidden") {
        let mydata = {
            "page_name": getCurrentPageFile(),
            "scroll_loc_y": window.scrollY,
            "scroll_loc_x": window.scrollX,
        }
        sessionStorage.setItem("scrollLoc", JSON.stringify(mydata));

    }
})


const loadData = () => {
    try {
        const myData = sessionStorage.getItem("scrollLoc");
        if (myData) {
            const actData = JSON.parse(myData)

            if (actData.page_name === getCurrentPageFile()) {


                const toast = document.getElementById('scroll-toast');
                const yesBtn = document.getElementById('toast-yes');
                const noBtn = document.getElementById('toast-no');

                toast.classList.remove('toast-hidden');

                yesBtn.onclick = () => {
                    window.scrollTo({
                        top: actData.scroll_loc_y,
                        left: actData.scroll_loc_x,
                        behavior: 'smooth'
                    });
                    toast.classList.add('toast-hidden');
                };


                noBtn.onclick = () => {
                    toast.classList.add('toast-hidden');
                    sessionStorage.removeItem("scrollLoc");
                };

                setTimeout(() => toast.classList.add('toast-hidden'), 10000);
            }

        }
    }
    catch (e) {
        console.error("Error Encountered: ", e)
    }
}

window.addEventListener("load", loadData)


const updateNavBar = (nw) => {
    const allLinks = document.querySelectorAll(".nav-links a")
    allLinks.forEach(link => {
        if (link.getAttribute("href") === nw)
            link.id = "curr-nav";
        else
            link.removeAttribute("id")
    })

}

const renderSiteWiseComp = (currSite) => {
    // console.log("Checking page for components:", currSite);



    const starDelay = !boot._hasRun ? 4500 : 0;
    setTimeout(() => stars(), starDelay);


    if (currSite === "index.html" || currSite === "/") {
        const containerAchievement = document.getElementById('cards');
        if (containerAchievement) {
            containerAchievement.innerHTML = "";
            renderAchievementCards();
            initHorizontalScroll();
        }
    }

    if (currSite === "projects.html") {
        const container = document.getElementById('project-list');

        if (container) {
            container.innerHTML = '';
            setUpTagFilter();
            setUpFilter();
            renderprojectCards();
            syncPanelFromURL(true);   // shared link eg projects.html?p=tiny-slurm
        } else {
            console.error("FAILED: #project-list not found in HTML structure!");
        }
    }


    //contact page
    if (currSite === "contact.html") {
        renderContactText();
        setUpContactForm();
    }

    //about page

    if (currSite === "about.html") {
        renderAboutPage();
    }
};


const getTagsFromURL = () => {
    const params = new URLSearchParams(window.location.search);

    const tagsString = params.get('tags');

    return tagsString ? tagsString.split(',') : [];
};

// myProjects = JSON.parse(projectData)
const renderprojectCards = () => {
    const activeTags = getTagsFromURL();
    if (activeTags.length > 0) {
        activeTags.forEach(tag => {
            const checkbox = document.querySelector(`.filter-checkbox[value="${tag}"]`);
            if (checkbox)
                checkbox.checked = true
        })

        filterAndRenderProjects(activeTags);
    }
    else {
        document.getElementById('project-list').classList.remove('is-filtered');
        document.getElementById('project-list').innerHTML = '';     // static copy for crawlers, or the old filtered cards
        projectData.projects.forEach((project, index) => {
            const myProject = new ProjectCard(project.title, project.description, project.image, project.link, project.tech_stack, project.motivation, project.tradeoffs, project.reflection, project.id, project.featured);
            myProject.render('project-list', index);

        })
        updateProjectCount(projectData.projects.length);
    }

    //add event listener
    // const list = document.getElementById("project-list");
    // list.addEventListener("click", (e) => {
    //     if (!e)
    //         return;
    //     const card = e.target.closest('.project-card');
    //     if (!card) return;
    //     card.classList.toggle('is-flipped');

    // })

    // list.addEventListener("click",(e)=>{
    //     if(!e) return;
    //     const git = e.target.closest(".github");
    //     if(!git) return;

    //     e.preventDefault();
    // })


    //combine both
    const list = document.getElementById("project-list");

    const handleProjectInteraction = (e) => {
        if (!e) return;

        // If it's a keydown event, only proceed on Enter or Space
        if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;

        // Prevent default spacebar scrolling if it's a project card
        if (e.type === 'keydown' && e.key === ' ') e.preventDefault();

        const card = e.target.closest('.project-card');
        const git = e.target.closest(".github");

        if (!card && !git) return;

        // github icon -> let the browser open the repo (new tab), dont flip the card
        if (git) return;

        if (window.getSetting('projectView') === 'panel') {
            openProjectCard(card);
            return;
        }

        card.classList.toggle('is-flipped');

    };

    list.addEventListener("click", handleProjectInteraction);
    list.addEventListener("keydown", handleProjectInteraction);
}


//project panel
// opening a project adds ?p=slug to the url, so Back closes it and the link can be shared
// _panelInHistory -> we pushed that entry, so closing = going back one step
let _panelInHistory = false;

const getProjectSlugFromURL = () => new URLSearchParams(window.location.search).get('p');

const showProjectPanel = (project, card) => {
    openProjectPanel(project, card, onPanelClosedByUser);
};

// panel mode: open the detail panel for the clicked card
const openProjectCard = (card) => {
    const project = projectData.projects.find(p => String(p.id) === card.dataset.projectId);
    if (!project) return;

    const url = new URL(window.location);
    url.searchParams.set('p', toSlug(project.title));
    window.history.pushState({ path: url.pathname + url.search }, '', url);
    _panelInHistory = true;

    showProjectPanel(project, card);
};

// closed by the visitor -> remove ?p from the url
const onPanelClosedByUser = () => {
    if (_panelInHistory) {
        _panelInHistory = false;
        window.history.back();
        return;
    }

    // came from a shared link, nothing to go back to
    const url = new URL(window.location);
    url.searchParams.delete('p');
    window.history.replaceState({ path: url.pathname + url.search }, '', url);
};

// open/close the panel to match ?p (shared link, Back, Forward)
const syncPanelFromURL = (fromLoad = false) => {
    if (window.getSetting('projectView') !== 'panel') return;

    const slug = getProjectSlugFromURL();
    const project = slug ? projectData.projects.find(p => toSlug(p.title) === slug) : null;

    if (!project) {
        if (isProjectPanelOpen()) closeProjectPanel();
        _panelInHistory = false;
        return;
    }

    if (isProjectPanelOpen()) closeProjectPanel(true);
    const card = document.querySelector(`#project-list .project-card[data-project-id="${project.id}"]`);
    _panelInHistory = !fromLoad;     // Forward = an entry we pushed before
    showProjectPanel(project, card);
};


let activeTags = new Set();

const toggleTag = (tag) => {
    if (activeTags.has(tag))
        activeTags.delete(tag)
    else
        activeTags.add(tag)

    updateURL();
    renderprojectCards();
}

// const filterBtn = document.getElementById("tag-button")
// filterBtn.addEventListener(("click"),function(){
//     // console.log("click me ");
//     const body1 = document.getElementById("page");
//     const tagcont = document.getElementById("tag-container");
//     body1.classList.add("hidden");
//     tagcont.classList.remove("hidden");

// })


function setUpTagFilter() {

    const btn = document.getElementById("tag-button");
    const close = document.getElementById("close-tag");
    const page = document.getElementById("page");
    const container = document.getElementById("tag-container");


    if (btn && page && container) {
        btn.setAttribute('aria-haspopup', 'dialog');
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-controls', 'tag-container');

        btn.onclick = () => {
            _scrollNav.cooldown = true;
            setTimeout(() => { _scrollNav.cooldown = false; }, 1000);
            page.classList.toggle("hidden");
            container.classList.toggle("hidden");
            btn.setAttribute('aria-expanded', 'true');
        };
    }

    if (close && page && container) {
        close.setAttribute('aria-label', 'Close filter dialog');
        close.onclick = () => {
            _scrollNav.cooldown = true;
            setTimeout(() => { _scrollNav.cooldown = false; }, 1000);
            page.classList.toggle("hidden");
            container.classList.toggle("hidden");
            if (btn) btn.setAttribute('aria-expanded', 'false');
        };
    }
}



function setUpFilter() {
    const group = document.getElementById('checkbox-group');
    const applyBtn = document.getElementById('apply-filters');
    if (!group || !projectData.projects) return;

    const allTags = new Set();
    projectData.projects.forEach(p => p.tech_stack.forEach(t => allTags.add(t)));

    group.innerHTML = Array.from(allTags).map((tag, i) => `
        <label class="checkbox-item" for="filter-tag-${i}">
            <input type="checkbox" id="filter-tag-${i}" value="${tag}" class="filter-checkbox" aria-label="Filter by ${tag}">
            ${tag}
        </label>
    `).join('');

    applyBtn.onclick = () => {
        _scrollNav.cooldown = true;
        setTimeout(() => { _scrollNav.cooldown = false; }, 1000);

        const url = new URL(window.location);
        const selectedTags = Array.from(document.querySelectorAll('.filter-checkbox:checked'))
            .map(cb => cb.value);

        if (selectedTags.length > 0) {
            url.searchParams.set('tags', selectedTags.join(','));
        } else {
            url.searchParams.delete('tags');
        }
        filterAndRenderProjects(selectedTags);

        // Always sync the URL, including clearing ?tags when nothing is selected
        if (url.href !== window.location.href)
            window.history.pushState({ path: url.pathname + url.search }, '', url);


        document.getElementById('page').classList.remove('hidden');
        document.getElementById('tag-container').classList.add('hidden');
    };


}

const syncFiltersFromURL = () => {
    const tags = getTagsFromURL();
    document.querySelectorAll('.filter-checkbox').forEach(cb => {
        cb.checked = tags.includes(cb.value);
    });
    filterAndRenderProjects(tags);
};

const filterAndRenderProjects = (selectedTags) => {
    const container = document.getElementById('project-list');
    container.innerHTML = '';

    // while filtering every card is the same size (featured ones dont stay wide)
    container.classList.toggle('is-filtered', selectedTags.length > 0);



    const filtered = projectData.projects.filter(project => {
        if (selectedTags.length === 0) return true;

        return selectedTags.some(tag => project.tech_stack.includes(tag));
    });

    filtered.forEach((project, index) => {
        const card = new ProjectCard(project.title, project.description, project.image, project.link, project.tech_stack, project.motivation, project.tradeoffs, project.reflection, project.id, project.featured);
        card.render('project-list', index);
    });

    updateProjectCount(filtered.length);
};

// "12 projects" above the grid, or "4 of 12 projects" while a filter is on
const updateProjectCount = (shown) => {
    const countEl = document.getElementById('projects-count');
    if (!countEl) return;

    const total = projectData.projects.length;
    countEl.textContent = shown === total ? `${total} projects` : `${shown} of ${total} projects`;
};


function renderContactText() {
    const target = document.getElementById("type-contact");

    if (!target) return
    const config = {
        // strings: ["Web Developer", "UI Designer", "Problem Solver"],
        strings: [
            "Hello world!",
            "Let's innovate together.",
            "Contact Now",
            "Don't be a stranger.",
            "Got a great idea?",
            "Let’s turn code into reality.",
            "Let’s build the future.",
            "Connect Now!"
        ],
        typingSpeed: 100,
        eraseSpeed: 50,
        pauseDuration: 1500
    };
    _typeWriterInstance = new TypeWriter(target, config);
}


const setUpContactForm = () => {
    const form = document.getElementById('my-contact-form');
    const successState = document.getElementById('success-state');
    const resetBtn = document.getElementById('reset-form-btn');

    if (!form || !successState) return;

    form.addEventListener('submit', (e) => {

        e.preventDefault();

        let isValid = true;

        const name = document.getElementById('user-name');
        const email = document.getElementById('user-email');
        const message = document.getElementById('user-message');

        const setError = (element, msg) => {
            element.classList.add('input-error');
            element.nextElementSibling.innerText = msg;
            isValid = false;
        };

        const clearErrors = () => {
            document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
            document.querySelectorAll('.error-msg').forEach(el => el.innerText = '');
        };


        clearErrors();

        if (name.value.trim() === '') setError(name, 'Name is required');

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (email.value.trim() === '') {
            setError(email, 'Email is required');
        }
        else if (!emailRegex.test(email.value.trim())) {
            setError(email, 'Please enter a valid email address');
        }

        if (message.value.trim() === '') setError(message, 'Message cannot be empty');

        if (isValid) {

            //extra part now for myself NOT A PART OF PROJECT PLEASE IGNORE
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerText;
            const status = document.getElementById('form-status');
            const showSendError = () => {
                if (status) status.innerText = "Couldn't send your message. Please try again in a moment.";
            };

            submitBtn.innerText = "Submitting...";
            submitBtn.disabled = true; // prevent double submits while the request is in flight
            const formData = new FormData(form);

            formData.append("access_key", "d42a90f4-59ba-45ad-8130-767e1d95a88c");



            fetch("https://api.web3forms.com/submit", {
                method: "POST",
                body: formData
            }).then(async (response) => {

                const json = await response.json().catch(() => ({}));

                if (response.ok && json.success !== false) {
                    form.classList.add('hidden');
                    successState.classList.remove('hidden');
                    form.reset();
                }
                else {
                    console.error("ERROR: ", json.message);
                    showSendError();
                }

            }).catch(error => {
                console.error("Error:", error);
                showSendError();
            }).finally(() => {
                submitBtn.innerText = originalText;
                submitBtn.disabled = false;
            });
            //extra part ends

        }
    })

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            successState.classList.add('hidden');
            form.classList.remove('hidden');
        });
    }

}


const renderAboutPage = () => {
    _timelineDestroy = initTimeLine(milestoneData.milestones);
}

function renderAchievementCards() {

    const container = document.getElementById('cards');
    if (!container) return;

    // section heading is plain html in index.html, the track only holds the highlights
    container.innerHTML = '';     // drop the static copy that was there for crawlers
    achievements.achievements.forEach((achieve) => {
        const newAchieve = new Achievement(achieve.title, achieve.desc, achieve.year, achieve.link, achieve.kind);
        newAchieve.render("cards");

    })
}


// document.addEventListener("contextmenu",(e)=>{
//     e.preventDefault
//     alert("NOT ALLOWED");
// })


const images = document.querySelectorAll('img');

images.forEach(img => {
    img.addEventListener('contextmenu', (e) => {
        e.preventDefault();
    });
});


