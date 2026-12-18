export function initTimeLine(milestones) {
    const svg = document.getElementById('road-svg');
    const bgPath = document.getElementById('road-bg');
    const fillPath = document.getElementById('road-fill');
    const traveler = document.getElementById('traveler');
    const container = document.getElementById('milestones');

    if (!svg || !bgPath || !fillPath) return;

    const wrap = document.querySelector('.about-wrap');

    if (container && milestones && milestones.length > 0) {
        container.innerHTML = '';
        container.setAttribute('role', 'list');
        container.setAttribute('aria-label', 'Career Timeline');

        milestones.forEach((m, i) => {
            const side = m.side || (i % 2 === 0 ? 'left' : 'right');
            const isCurrent = m.current === true;

            const el = document.createElement('div');
            el.className = `ms ms-${side}`;
            el.id = `ms-${i}`;
            el.setAttribute('role', 'listitem');
            el.setAttribute('tabindex', '0');
            el.setAttribute('aria-label', `Milestone: ${m.year}, ${m.title}`);

            let tagsHtml = '';
            if (m.tags && m.tags.length > 0) {
                tagsHtml = `<div class="ms-tags" aria-label="Technologies used: ${m.tags.join(', ')}">${m.tags.map(t => `<span class="ms-tag">${t}</span>`).join('')}</div>`;
            }

            let ctaHtml = '';
            if (isCurrent) {
                ctaHtml = `<a href="projects.html" class="ms-cta" aria-label="Explore My Projects related to this milestone">Explore My Projects →</a>`;
            }

            el.innerHTML = `
                <div class="ms-dot ${isCurrent ? 'ms-dot-now' : ''}" aria-hidden="true"></div>
                <div class="ms-card ${isCurrent ? 'ms-card-now' : ''}">
                    <div class="ms-year" aria-hidden="true">${m.year}</div>
                    <h2 class="ms-title" aria-hidden="true">${m.title}</h2>
                    <p class="ms-text">${m.description}</p>
                    ${tagsHtml}
                    ${ctaHtml}
                </div>
            `;

            container.appendChild(el);
        });
    }

    const allMs = document.querySelectorAll('.ms');
    const footerCards = document.querySelectorAll('[data-reveal]');

    let pathLen = 0;
    let pathTop = 0;
    let pathBottom = 0;

    function buildPath() {
        const w = wrap.offsetWidth;
        const h = wrap.offsetHeight;

        svg.setAttribute('width', w);
        svg.setAttribute('height', h);
        svg.setAttribute('viewBox', `0 0 ${w} ${h}`);

        const pts = [];
        const heroOrb = document.querySelector('.hero-orb');
        if (heroOrb) {
            const r = heroOrb.getBoundingClientRect();
            const pr = wrap.getBoundingClientRect();
            pts.push({ x: r.left - pr.left + r.width / 2, y: r.top - pr.top + r.height });
        }

        allMs.forEach(ms => {
            const dot = ms.querySelector('.ms-dot');
            if (dot) {
                const r = dot.getBoundingClientRect();
                const pr = wrap.getBoundingClientRect();
                pts.push({
                    x: r.left - pr.left + r.width / 2,
                    y: r.top - pr.top + r.height / 2
                });
            }
        });

        // line stops at the last milestone, the quick facts below have no boxes to hide it behind

        if (pts.length < 2) return 0;

        // where the line starts and ends, so the scroll can follow the line itself
        pathTop = pts[0].y;
        pathBottom = pts[pts.length - 1].y;

        let d = `M ${pts[0].x} ${pts[0].y}`;
        for (let i = 1; i < pts.length; i++) {
            const prev = pts[i - 1];
            const curr = pts[i];
            const cy1 = prev.y + (curr.y - prev.y) * 0.5;
            const cy2 = prev.y + (curr.y - prev.y) * 0.5;
            d += ` C ${prev.x} ${cy1}, ${curr.x} ${cy2}, ${curr.x} ${curr.y}`;
        }

        bgPath.setAttribute('d', d);
        fillPath.setAttribute('d', d);

        const len = fillPath.getTotalLength();
        fillPath.setAttribute('stroke-dasharray', len);
        fillPath.setAttribute('stroke-dashoffset', len);

        pathLen = len;
        return len;
    }

    let scrollTicking = false;

    function onScroll() {
        if (!scrollTicking) {
            window.requestAnimationFrame(() => {
                const rect = wrap.getBoundingClientRect();
                const total = pathBottom - pathTop;
                
                if (total > 0) {
                    // progress = how far down the line the middle of the screen is, not the whole page
                    // (the line only covers the milestones now, so whole page progress fell behind)
                    const screenY = -rect.top + window.innerHeight * 0.6;
                    const pct = Math.max(0, Math.min(1, (screenY - pathTop) / total));
                    
                    if (pathLen > 0) {
                        fillPath.setAttribute('stroke-dashoffset', pathLen * (1 - pct));
                    }
                    
                    if (traveler && pathLen > 0) {
                        try {
                            const point = fillPath.getPointAtLength(pct * pathLen);
                            traveler.setAttribute('cx', point.x);
                            traveler.setAttribute('cy', point.y);
                        } catch (e) {}
                    }
                }
                scrollTicking = false;
            });
            scrollTicking = true;
        }
    }

    const msObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                msObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0, rootMargin: '0px 0px -30% 0px' });

    allMs.forEach(ms => msObserver.observe(ms));

    const cardObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show');
                cardObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0, rootMargin: '0px 0px -15% 0px' });

    footerCards.forEach(card => cardObserver.observe(card));

    const _onResize = () => { buildPath(); onScroll(); };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', _onResize);

    setTimeout(() => {
        buildPath();
        onScroll();
    }, 300);

    const progressBar = document.getElementById('scroll-progress');
    // named (not anonymous) so the cleanup below can remove it
    const _onProgressScroll = () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        progressBar.style.width = pct + '%';
    };
    if (progressBar) {
        window.addEventListener('scroll', _onProgressScroll, { passive: true });
    }

    const mouseGlow = document.getElementById('mouse-glow');
    const _onMouseMove = (e) => {
        mouseGlow.style.left = e.clientX + 'px';
        mouseGlow.style.top = e.clientY + 'px';
    };
    if (mouseGlow) window.addEventListener('mousemove', _onMouseMove, { passive: true });

    return () => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', _onResize);
        if (progressBar) window.removeEventListener('scroll', _onProgressScroll);
        if (mouseGlow) window.removeEventListener('mousemove', _onMouseMove);
        msObserver.disconnect();
        cardObserver.disconnect();
    };
}