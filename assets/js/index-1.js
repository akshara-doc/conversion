// Theme
        (function () {
            const root = document.documentElement, t = document.getElementById('theme-toggle');
            let saved = null; try { saved = localStorage.getItem('theme'); } catch (e) {}
            const dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
            apply(saved || (dark ? 'dark' : 'light'));
            function apply(x){ root.setAttribute('data-theme', x); t.innerHTML = x==='dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>'; }
            t.addEventListener('click', () => { const n = root.getAttribute('data-theme')==='dark'?'light':'dark'; apply(n); try { localStorage.setItem('theme', n); } catch(e){} });
        })();

        // Filtering + search
        (function () {
            const cards = Array.from(document.querySelectorAll('.card'));
            const blocks = Array.from(document.querySelectorAll('[data-section-block]'));
            const staticSec = document.querySelector('[data-static]');
            const sideLinks = Array.from(document.querySelectorAll('.side-link'));
            const chips = Array.from(document.querySelectorAll('.chip'));
            const search = document.getElementById('search');
            const empty = document.getElementById('empty'), emptyQ = document.getElementById('empty-q');
            let section = 'all', type = 'all', q = '';

            function refresh() {
                let visible = 0;
                cards.forEach(c => {
                    const okSec = section === 'all' || c.dataset.section === section;
                    const okType = type === 'all' || c.dataset.type === type;
                    const text = (c.querySelector('h3').textContent + ' ' + c.querySelector('p').textContent + ' ' + c.querySelector('.tag').textContent).toLowerCase();
                    const okQ = !q || text.includes(q);
                    const show = okSec && okType && okQ;
                    c.classList.toggle('is-hidden', !show);
                    if (show) visible++;
                });
                blocks.forEach(b => {
                    const anyShown = b.querySelectorAll('.card:not(.is-hidden)').length > 0;
                    b.classList.toggle('is-hidden', !anyShown);
                });
                // Coming-soon only visible when browsing everything with no query/type
                if (staticSec) staticSec.classList.toggle('is-hidden', !(section === 'all' && type === 'all' && !q));
                empty.style.display = visible ? 'none' : 'block';
                emptyQ.textContent = q ? '"' + q + '"' : 'your filters';
            }

            sideLinks.forEach(l => l.addEventListener('click', () => {
                sideLinks.forEach(x => { x.classList.remove('active'); x.removeAttribute('aria-current'); });
                l.classList.add('active'); l.setAttribute('aria-current', 'true');
                section = l.dataset.filter; refresh();
                document.getElementById('main').scrollIntoView({ block: 'start' });
            }));
            chips.forEach(ch => ch.addEventListener('click', () => {
                chips.forEach(x => x.classList.remove('active')); ch.classList.add('active');
                type = ch.dataset.type; refresh();
            }));
            search.addEventListener('input', function () { q = this.value.trim().toLowerCase(); refresh(); });
            search.addEventListener('keydown', function (e) { if (e.key === 'Escape') { this.value = ''; q = ''; refresh(); } });
        })();

        // Reveal on scroll
        (function () {
            const els = document.querySelectorAll('.reveal');
            if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
            const io = new IntersectionObserver((en) => en.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .08 });
            els.forEach(e => io.observe(e));
        })();
