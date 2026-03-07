export function initTimeLine(milestones) {
    const svg = document.getElementById('road-svg');
    const bgPath = document.getElementById('road-bg');
    const fillPath = document.getElementById('road-fill');
    const traveler = document.getElementById('traveler');
    const canvas = document.getElementById('stars-canvas');
    const container = document.getElementById('milestones');

    if (!svg || !bgPath || !fillPath) return;

    const wrap = document.querySelector('.about-wrap');

    // ───────────────────────────────────────────
    // 1. RENDER MILESTONES FROM JSON
    // ───────────────────────────────────────────
    if (container && milestones && milestones.length > 0) {
        container.innerHTML = '';

        milestones.forEach((m, i) => {
            const side = m.side || (i % 2 === 0 ? 'left' : 'right');
            const isCurrent = m.current === true;

            const el = document.createElement('div');
            el.className = `ms ms-${side}`;
            el.id = `ms-${i}`;

            let tagsHtml = '';
            if (m.tags && m.tags.length > 0) {
                tagsHtml = `<div class="ms-tags">${m.tags.map(t => `<span class="ms-tag">${t}</span>`).join('')}</div>`;
            }

            let ctaHtml = '';
            if (isCurrent) {
                ctaHtml = `<a href="projects.html" class="ms-cta">Explore My Projects →</a>`;
            }

            el.innerHTML = `
                <div class="ms-dot ${isCurrent ? 'ms-dot-now' : ''}"></div>
                <div class="ms-card ${isCurrent ? 'ms-card-now' : ''}">
                    <div class="ms-year">${m.year}</div>
                    <h2 class="ms-title">${m.title}</h2>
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

    // ───────────────────────────────────────────
    // 2. STARS BACKGROUND
    // ───────────────────────────────────────────
    if (canvas) {
        const ctx = canvas.getContext('2d');
        const stars = [];
        const COUNT = 120;

        function initStars() {
            canvas.width = wrap.offsetWidth;
            canvas.height = wrap.offsetHeight;
            stars.length = 0;
            for (let i = 0; i < COUNT; i++) {
                stars.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    r: Math.random() * 1.4 + 0.3,
                    a: Math.random() * 0.5 + 0.1,
                    speed: Math.random() * 0.005 + 0.002
                });
            }
        }

        function drawStars() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const t = Date.now();
            stars.forEach(s => {
                const flicker = Math.sin(t * s.speed) * 0.3 + 0.7;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255,255,255,${s.a * flicker})`;
                ctx.fill();
            });
            requestAnimationFrame(drawStars);
        }

        initStars();
        drawStars();
        window.addEventListener('resize', initStars);
    }

    // ───────────────────────────────────────────
    // 3. BUILD THE WINDING SVG PATH
    // ───────────────────────────────────────────
    let pathLen = 0;

    function buildPath() {
        const w = wrap.offsetWidth;
        const h = wrap.offsetHeight;

        svg.setAttribute('width', w);
        svg.setAttribute('height', h);
        svg.setAttribute('viewBox', `0 0 ${w} ${h}`);

        // Collect waypoints: hero orb → each ms-dot → bottom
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

        // End point
        pts.push({ x: w / 2, y: h - 60 });

        if (pts.length < 2) return 0;

        // Build smooth bezier curve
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

        // Get total path length
        const len = fillPath.getTotalLength();

        // Set stroke-dasharray to total length so we can reveal it with dashoffset
        fillPath.setAttribute('stroke-dasharray', len);
        fillPath.setAttribute('stroke-dashoffset', len);

        pathLen = len;
        return len;
    }

    // ───────────────────────────────────────────
    // 4. SCROLL HANDLER
    // ───────────────────────────────────────────
    function onScroll() {
        const rect = wrap.getBoundingClientRect();
        const total = rect.height - window.innerHeight;
        if (total <= 0) return;

        const scrolled = -rect.top;
        const pct = Math.max(0, Math.min(1, scrolled / total));

        // Animate path fill — reveal the colored path up to current scroll
        if (pathLen > 0) {
            const offset = pathLen * (1 - pct);
            fillPath.setAttribute('stroke-dashoffset', offset);
        }

        // Move traveler dot along path
        if (traveler && pathLen > 0) {
            try {
                const point = fillPath.getPointAtLength(pct * pathLen);
                traveler.setAttribute('cx', point.x);
                traveler.setAttribute('cy', point.y);
            } catch (e) { /* path not ready */ }
        }

        // Activate milestones when scrolled past their dot
        allMs.forEach(ms => {
            const dot = ms.querySelector('.ms-dot');
            if (!dot) return;
            const dotRect = dot.getBoundingClientRect();
            const trigger = window.innerHeight * 0.7;
            if (dotRect.top < trigger) {
                ms.classList.add('active');
            }
        });

        // Footer card reveals
        footerCards.forEach(card => {
            const r = card.getBoundingClientRect();
            if (r.top < window.innerHeight * 0.85) {
                card.classList.add('show');
            }
        });
    }

    window.addEventListener('scroll', onScroll, { passive: true });

    // ───────────────────────────────────────────
    // 5. INITIALIZE — wait for layout to settle
    // ───────────────────────────────────────────
    // Use multiple rAF + setTimeout to ensure DOM is fully laid out
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            buildPath();
            onScroll();
        });
    });

    // Also rebuild after a short delay for safety
    setTimeout(() => {
        buildPath();
        onScroll();
    }, 300);

    window.addEventListener('resize', () => {
        buildPath();
        onScroll();
    });

    // ───────────────────────────────────────────
    // 6. SCROLL PROGRESS BAR
    // ───────────────────────────────────────────
    const progressBar = document.getElementById('scroll-progress');
    if (progressBar) {
        window.addEventListener('scroll', () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
            progressBar.style.width = pct + '%';
        }, { passive: true });
    }

    // ───────────────────────────────────────────
    // 7. MOUSE AMBIENT GLOW
    // ───────────────────────────────────────────
    const mouseGlow = document.getElementById('mouse-glow');
    if (mouseGlow) {
        window.addEventListener('mousemove', (e) => {
            mouseGlow.style.left = e.clientX + 'px';
            mouseGlow.style.top = e.clientY + 'px';
        }, { passive: true });
    }
}