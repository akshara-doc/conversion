(function () {
            const root = document.documentElement, t = document.getElementById('theme-toggle');
            let saved = null; try { saved = localStorage.getItem('theme'); } catch (e) {}
            const dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
            apply(saved || (dark ? 'dark' : 'light'));
            function apply(x){ root.setAttribute('data-theme', x); t.innerHTML = x==='dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>'; }
            t.addEventListener('click', () => { const n = root.getAttribute('data-theme')==='dark'?'light':'dark'; apply(n); try { localStorage.setItem('theme', n); } catch(e){} });
        })();
        (function () {
            const io = new IntersectionObserver((e)=>e.forEach(x=>{if(x.isIntersecting)x.target.classList.add('visible');}),{threshold:.08});
            document.querySelectorAll('.fade-in').forEach(el=>io.observe(el));
        })();
