export function initTimeLine() {
    const svg = document.getElementById('road-svg');
    const bgPath = document.getElementById('road-bg');
    const fillPath = document.getElementById('road-fill');
    const traveler = document.getElementById('traveler');
    const canvas = document.getElementById('stars-canvas');

    if (!svg || !bgPath || !fillPath) return;

    const wrap = document.querySelector('.about-wrap');
    const allMs = document.querySelectorAll('.ms');
    const footerCards = document.querySelectorAll('[data-reveal]');

    // ───────────────────────────────────────────
    // 1. STARS BACKGROUND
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
    // 2. BUILD THE WINDING SVG PATH
    // ───────────────────────────────────────────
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

        if (pts.length < 2) return;

        // Build smooth curve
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

        // Prepare dash animation
        const len = fillPath.getTotalLength();
        fillPath.style.strokeDasharray = len;
        fillPath.style.strokeDashoffset = len;

        return len;
    }

    let pathLen = buildPath() || 0;

    // ───────────────────────────────────────────
    // 3. SCROLL HANDLER: path progress + milestone activation + traveler
    // ───────────────────────────────────────────
    function onScroll() {
        const rect = wrap.getBoundingClientRect();
        const total = rect.height - window.innerHeight;
        if (total <= 0) return;

        const scrolled = -rect.top;
        const pct = Math.max(0, Math.min(1, scrolled / total));

        // Animate path fill
        if (pathLen > 0) {
            fillPath.style.strokeDashoffset = pathLen * (1 - pct);
        }

        // Move traveler dot along the path
        if (traveler && pathLen > 0) {
            try {
                const point = fillPath.getPointAtLength(pct * pathLen);
                traveler.setAttribute('cx', point.x);
                traveler.setAttribute('cy', point.y);
            } catch (e) { /* ignore if path not ready */ }
        }

        // Activate milestones based on path reaching their dot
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
    // 4. RESIZE HANDLER
    // ───────────────────────────────────────────
    window.addEventListener('resize', () => {
        pathLen = buildPath() || 0;
        onScroll();
    });

    // Initial trigger
    onScroll();
}