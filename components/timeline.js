export function initTimeLine() {
    // ==========================================
    // JOB 1: Reveal the Bento Cards on Scroll
    // ==========================================
    const animatedCards = document.querySelectorAll('.bento-card');
    const observerOpt = { threshold: 0.1 };

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show');
                observer.unobserve(entry.target);
            }
        });
    }, observerOpt);

    animatedCards.forEach(card => {
        scrollObserver.observe(card);
    });

    // ==========================================
    // JOB 2: Animate the Timeline Progress
    // ==========================================
    const container = document.getElementById('journey-list');
    const progressLine = document.getElementById('scroll-progress-line');
    const items = document.querySelectorAll('.timeline-item');

    if (!container || !progressLine) return;

    window.addEventListener('scroll', () => {
        const containerRect = container.getBoundingClientRect();
    
        const triggerPoint = window.innerHeight * 0.6; 

        let percentage = ((triggerPoint - containerRect.top) / containerRect.height) * 100;
        
        percentage = Math.max(0, Math.min(100, percentage));
        
        progressLine.style.height = `${percentage}%`;

        items.forEach(item => {
            const itemRect = item.getBoundingClientRect();
            if (itemRect.top < triggerPoint) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    });
}