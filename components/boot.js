export class Boot {
    constructor() {
        this.timers = [];
        this._hasRun = false;
        this.lines = [
            { d: 0, h: `<span class="ts">[  0.000]</span> <span class="p">Linux 6.1.0-avik — booting</span>` },
            { d: 250, h: `<span class="ts">[  0.250]</span> <span class="wt">Calibrating delay loop... 3200.00 BogoMIPS</span>` },
            { d: 500, h: `<span class="ts">[  0.501]</span> <span class="wt">insmod </span><span class="cy">caffeine-booster.ko</span><span class="wt"> ............ </span><span class="g">[  OK  ]</span>` },
            { d: 750, h: `<span class="ts">[  0.752]</span> <span class="wt">insmod </span><span class="cy">iiith-proxy-auth.ko</span><span class="wt"> ........... </span><span class="r">[ FAIL ]</span>` },
            { d: 900, h: `<span class="ts">        </span> <span class="y">  └─ Retrying with '12345678' as password...</span>` },
            { d: 1150, h: `<span class="ts">[  1.153]</span> <span class="wt">insmod </span><span class="cy">iiith-proxy-auth.ko</span><span class="wt"> ........... </span><span class="g">[  OK  ]</span>` },
            { d: 1400, h: `<span class="ts">[  1.404]</span> <span class="wt">insmod </span><span class="cy">gdb-auto-fixer.ko</span><span class="wt"> ............. </span><span class="y">[ WARN ]</span>` },
            { d: 1550, h: `<span class="ts">        </span> <span class="y">  └─ Segfault at 0x000000. Applying duct tape.</span>` },
            { d: 1800, h: `<span class="ts">[  1.801]</span> <span class="r">** KERNEL PANIC: out of snacks **</span>` },
            { d: 2100, h: `<span class="ts">[  2.102]</span> <span class="p">Re-routing power from 'sleep' to 'coding'...</span>` },
            { d: 2400, h: `<span class="ts">[  2.403]</span> <span class="g">✓ System restored. Stability: 42%</span>` },
            { d: 2700, h: `<span class="ts">[  2.704]</span> <span class="wt">Reached target </span><span class="p">multi-user.target</span>` },
            { d: 2900, h: `` },
            { d: 3000, h: `<span class="wt">iiith login: </span><span class="p">avik</span>` },
            { d: 3400, h: `<span class="wt">Password: </span><span class="dm">••••••••</span>` },
            { d: 3800, h: `` },
            { d: 3900, h: `<span class="g">Welcome to Avik OS</span>` },
            { d: 4200, h: `<span class="dm">avik@iiith:~$ ./portfolio --mode=showcase</span>` },
        ];
    }

    start() {

        if (this._hasRun) { return; }
        this._hasRun = true;

        // terminal mode off -> no boot screen at all (styles.css also hides #boot)
        if (!document.documentElement.classList.contains('terminal-mode')) { return; }

        const path = window.location.pathname;
        const isHome = path.substring(path.lastIndexOf('/') + 1) === '' || path.substring(path.lastIndexOf('/') + 1) === 'index.html'

        if (!isHome) { this.skip(); return; }

        document.getElementById('content').style.opacity = '0';
        document.querySelector('.main-nav').classList.add('hidden');

        this._runBoot();
    }

    // skip() 
    // {
    //     document.getElementById('boot').classList.add('hide');
    //     document.getElementById('content').style.transition = 'opacity 0.8s ease';
    //     document.getElementById('content').style.opacity = '1';
    //     // document.getElementById('content').classList.remove('hide');
    // }

    skip() {
        this._removeSkipListeners();
        const ele = document.getElementById('boot');

        if (!ele) return;

        document.getElementById('boot').classList.add('hide');
        document.querySelector('.main-nav').classList.remove('hidden');
        const content = document.getElementById('content');
        // content.classList.remove('page-transitioning-down', 'page-transitioning-up');
        content.style.transition = 'opacity 0.8s ease';
        content.style.opacity = '1';

        // kept so replay() can cancel it (otherwise it would hide a replay started right after)
        this._skipTimer = setTimeout(() => {

            // if(ele)
            ele.style.display = 'none';
            // kick scroll-driven animation by scrolling 1px then back
            window.scrollTo(0, 1);

            requestAnimationFrame(() => window.scrollTo(0, 0));

            content.style.transition = '';
            content.style.opacity = '';

        }, 900);
    }

    _runBoot() {
        this.lines.forEach(({ d, h }) => {
            const t = setTimeout(() => this._addLine(h), d);
            this.timers.push(t);
        });

        const last = this.lines[this.lines.length - 1].d;
        const t = setTimeout(() => this.skip(), last + 500);
        this.timers.push(t);

        // click or Esc skips it. added on the next tick so the click that started a replay doesnt skip it straight away
        this._skipHandler = (e) => {
            if (e.type === 'keydown' && e.key !== 'Escape') return;
            this.destroy();
        };
        const t2 = setTimeout(() => {
            document.addEventListener('click', this._skipHandler);
            document.addEventListener('keydown', this._skipHandler);
        }, 0);
        this.timers.push(t2);
    }

    // easter egg: footer "root@avik:~#" or typing "boot". works on any page, even with terminal mode off
    replay() {
        this.destroy();
        clearTimeout(this._skipTimer);

        let ele = document.getElementById('boot');
        if (!ele) {
            // only index.html has the boot markup, build it on the other pages
            ele = document.createElement('div');
            ele.id = 'boot';
            ele.innerHTML = `<div id="boot-lines"></div>`;
            document.body.appendChild(ele);
        }

        document.getElementById('boot-lines').innerHTML = '';
        ele.classList.remove('hide');
        ele.classList.add('replaying'); // lets it show even when styles.css hides #boot (terminal mode off)
        ele.style.display = '';

        window.scrollTo(0, 0);
        document.getElementById('content').style.opacity = '0';
        document.querySelector('.main-nav').classList.add('hidden');

        this._runBoot();
    }

    _removeSkipListeners() {
        if (!this._skipHandler) return;
        document.removeEventListener('click', this._skipHandler);
        document.removeEventListener('keydown', this._skipHandler);
        this._skipHandler = null;
    }

    _addLine(h) {
        const ele = document.getElementById('boot-lines');
        if (!ele) return;

        const div = document.createElement('div');
        div.className = 'bl in';
        div.innerHTML = h;
        ele.appendChild(div);
        ele.scrollTop = ele.scrollHeight;
    }

    destroy() {
        this.timers.forEach(clearTimeout);
        this.timers = [];
        this._removeSkipListeners();

        // stopped half way (skip, or a page change) -> dont leave the black screen up
        const ele = document.getElementById('boot');
        if (ele && !ele.classList.contains('hide') && getComputedStyle(ele).display !== 'none')
            this.skip();
    }
}