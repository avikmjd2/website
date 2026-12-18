let _hScrollCleanup = null;

// called by the SPA router when leaving the home page
export function destroyHorizontalScroll() {
    if (_hScrollCleanup) {
        _hScrollCleanup();
        _hScrollCleanup = null;
    }
}

export function initHorizontalScroll() {
    // Clean up previous listeners
    if (_hScrollCleanup) {
        _hScrollCleanup();
        _hScrollCleanup = null;
    }

    const section = document.querySelector('.horizontal-cards');
    const track = document.getElementById('cards');

    if (!section || !track) 
        return;

    // Skip horizontal scroll on mobile — cards stack vertically via CSS
    if (window.innerWidth <= 768) {
        section.style.height = '';
        track.style.transform = '';
        return;
    }

    const setHeight = () => {
        if (window.innerWidth <= 768) {
            section.style.height = '';
            track.style.transform = '';
            return;
        }
        // pin only as long as the strip has to move (no pin at all when every card fits on screen)
        const maxShift = Math.max(0, track.scrollWidth - window.innerWidth);
        section.style.height = `${window.innerHeight + maxShift}px`;
    };

    setHeight();
    window.addEventListener('resize', setHeight);

    const onScroll = () => {
        if (window.innerWidth <= 768) return;
        
        const rect = section.getBoundingClientRect();
        const total = section.offsetHeight - window.innerHeight;
        if (total <= 0) return;

        const progress = Math.max(0, Math.min(1, -rect.top / total));

        const maxShift = Math.max(0, track.scrollWidth - window.innerWidth);
        track.style.transform = `translateX(${-progress * maxShift}px)`;
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    // Store cleanup function
    _hScrollCleanup = () => {
        window.removeEventListener('resize', setHeight);
        window.removeEventListener('scroll', onScroll);
    };
}