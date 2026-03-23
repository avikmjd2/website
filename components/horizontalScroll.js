export function initHorizontalScroll() {
    const section = document.querySelector('.horizontal-cards');
    const track = document.getElementById('cards');

    if (!section || !track) 
        return;

    const setHeight = () => {
        section.style.height = `${window.innerHeight + track.scrollWidth}px`;
    };

    setHeight();
    window.addEventListener('resize', setHeight);

    const onScroll = () => {
        const rect = section.getBoundingClientRect();
        const total = section.offsetHeight - window.innerHeight;
        if (total <= 0) return;

        const progress = Math.max(0, Math.min(1, -rect.top / total));

        const maxShift = track.scrollWidth - window.innerWidth;
        track.style.transform = `translateX(${-progress * maxShift}px)`;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
}