    export class Boot 
    {
        constructor()
        {
            this.timers=[];
            this._hasRun = false;
            this.lines = [
                    { d: 0,    h: `<span class="ts">[  0.000]</span> <span class="p">Linux 6.1.0-avik — booting</span>` },
                    { d: 200,  h: `<span class="ts">[  0.200]</span> <span class="wt">Calibrating delay loop... 3200.00 BogoMIPS</span>` },
                    { d: 400,  h: `<span class="ts">[  0.401]</span> <span class="wt">insmod </span><span class="cy">distributed-compiler.ko</span><span class="wt"> ...... </span><span class="g">[  OK  ]</span>` },
                    { d: 600,  h: `<span class="ts">[  0.612]</span> <span class="wt">insmod </span><span class="cy">neural-net-scratch.ko</span><span class="wt"> ......... </span><span class="g">[  OK  ]</span>` },
                    { d: 800,  h: `<span class="ts">[  0.823]</span> <span class="wt">insmod </span><span class="cy">nlp-bengali.ko</span><span class="wt"> .............. </span><span class="g">[  OK  ]</span>` },
                    { d: 1000, h: `<span class="ts">[  1.034]</span> <span class="wt">insmod </span><span class="cy">quantum-computing.ko</span><span class="wt"> ........ </span><span class="y">[ WARN ]</span>` },
                    { d: 1100, h: `<span class="ts">        </span> <span class="y">  └─ still exploring. partially loaded.</span>` },
                    { d: 1300, h: `<span class="ts">[  1.301]</span> <span class="wt">Started </span><span class="p">coding-club.service</span><span class="wt"> ............. </span><span class="g">[  OK  ]</span>` },
                    { d: 1500, h: `<span class="ts">[  1.512]</span> <span class="wt">Started </span><span class="p">nlp-research.service</span><span class="wt"> ........... </span><span class="g">[  OK  ]</span>` },
                    { d: 1700, h: `<span class="ts">[  1.723]</span> <span class="g">✓ achievements indexed — sih, icpc, research, compiler</span>` },
                    { d: 1900, h: `<span class="ts">[  1.934]</span> <span class="wt">Reached target </span><span class="p">multi-user.target</span>` },
                    { d: 2100, h: `` },
                    { d: 2200, h: `<span class="wt">iiith login: </span><span class="p">avik</span>` },
                    { d: 2900, h: `<span class="wt">Password: </span><span class="dm">••••••••</span>` },
                    { d: 3400, h: `` },
                    { d: 3500, h: `<span class="g">Welcome to IIIT-H Portfolio OS</span>` },
                    { d: 3700, h: `<span class="dm">avik@iiith:~$ ./portfolio --mode=showcase</span>` },
                ];
        }

        start()
        {

            if (this._hasRun) { return; }
            this._hasRun = true;

            const isHome = window.location.pathname==='/' || window.location.pathname==='/index.html'

            if(!isHome) {this.skip(); return;}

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

        skip()
        {
            const ele = document.getElementById('boot');

            if(!ele) return;

            document.getElementById('boot').classList.add('hide');
            document.querySelector('.main-nav').classList.remove('hidden');
            const content = document.getElementById('content');
            // content.classList.remove('page-transitioning-down', 'page-transitioning-up');
            content.style.transition = 'opacity 0.8s ease';
            content.style.opacity = '1';

            setTimeout(() => {

                // if(ele)
                ele.style.display = 'none';
                // kick scroll-driven animation by scrolling 1px then back
                window.scrollTo(0, 1);
                
                requestAnimationFrame(() => window.scrollTo(0, 0));

                content.style.transition = '';
                content.style.opacity = '';

            }, 900);
        }

        _runBoot()
        {
            this.lines.forEach(({d,h})=>{
                const t = setTimeout(() => this._addLine(h), d);
                this.timers.push(t);
            });

            const last = this.lines[this.lines.length - 1].d;
            const t = setTimeout(() => this.skip(), last + 500);
            this.timers.push(t);
        }

        _addLine(h)
        {
            const ele = document.getElementById('boot-lines');
            if(!ele) return;

            const div = document.createElement('div');
            div.className = 'bl in';
            div.innerHTML = h;
            ele.appendChild(div);
            ele.scrollTop = ele.scrollHeight;
        }

        destroy() 
        {
        this.timers.forEach(clearTimeout);
        this.timers = [];
    }
    }