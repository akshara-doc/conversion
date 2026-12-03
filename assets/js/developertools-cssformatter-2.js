document.addEventListener('DOMContentLoaded', function () {
            const cssInput = document.getElementById('css-input');
            const validateBtn = document.getElementById('validate-btn');
            const formatBtn = document.getElementById('format-btn');
            const minifyBtn = document.getElementById('minify-btn');
            const clearBtn = document.getElementById('clear-btn');
            const fullscreenBtn = document.getElementById('fullscreen-btn');
            const copyBtn = document.getElementById('copy-btn');
            const outputContent = document.getElementById('output-content');
            const cssOutput = document.getElementById('css-output');
            const header = document.querySelector('.topbar');
            const inputSection = document.querySelector('.workspace > .panel:first-child');
            const footer = document.querySelector('footer');
            const toolHead = document.querySelector('.tool-head');
            const fullscreenButtons = document.querySelector('.fullscreen-buttons');
            const fullscreenToggleBtn = document.getElementById('fullscreen-toggle-btn');
            const fullscreenCopyBtn = document.getElementById('fullscreen-copy-btn');

            let outputText = '';
            let isFullscreen = false;

            function escapeHtml(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

            // Strip comments, then check braces balance
            function validateCSS() {
                const css = cssInput.value.trim();
                if (!css) { outputContent.innerHTML = '<div class="error">Please enter CSS</div>'; return false; }
                const noComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
                const open = (noComments.match(/{/g) || []).length;
                const close = (noComments.match(/}/g) || []).length;
                if (open !== close) {
                    outputContent.innerHTML = `<div class="error">Unbalanced braces: ${open} "{" vs ${close} "}"</div>`;
                    return false;
                }
                return true;
            }

            // Beautify CSS into indented blocks
            function beautify(css) {
                // Normalise whitespace, keep comments as tokens
                let s = css.replace(/\s*{\s*/g, ' {\n').replace(/;\s*/g, ';\n').replace(/\s*}\s*/g, '\n}\n');
                const lines = s.split('\n');
                let indent = 0;
                const out = [];
                lines.forEach(raw => {
                    let line = raw.trim();
                    if (!line) return;
                    if (line === '}') { indent = Math.max(0, indent - 1); out.push('  '.repeat(indent) + '}'); return; }
                    if (line.endsWith('{')) { out.push('  '.repeat(indent) + line); indent++; return; }
                    // property line — align "prop: value"
                    line = line.replace(/\s*:\s*/, ': ');
                    out.push('  '.repeat(indent) + line);
                });
                return out.join('\n').replace(/\n{2,}/g, '\n').trim();
            }

            function highlight(css) {
                let h = escapeHtml(css);
                h = h.replace(/\/\*[\s\S]*?\*\//g, m => `<span class="css-comment">${m}</span>`);
                // selector lines (end with {)
                h = h.replace(/^(\s*)([^{}\n]+)\{$/gm, (m, sp, sel) => `${sp}<span class="css-selector">${sel.trim()}</span> {`);
                // property: value;
                h = h.replace(/^(\s*)([\w-]+)(:\s*)([^;\n]+)(;)/gm,
                    (m, sp, prop, colon, val, semi) => `${sp}<span class="css-prop">${prop}</span>${colon}<span class="css-value">${val}</span>${semi}`);
                return h;
            }

            function enableOutputBtns() {
                [minifyBtn, fullscreenBtn, copyBtn].forEach(b => b.classList.remove('disabled'));
            }

            function formatCSS() {
                if (!validateCSS()) return;
                try {
                    outputText = beautify(cssInput.value.trim());
                    outputContent.innerHTML = highlight(outputText);
                    enableOutputBtns();
                } catch (e) {
                    outputContent.innerHTML = `<div class="error">Error formatting CSS: ${safeText(e.message)}</div>`;
                }
            }

            function minifyCSS() {
                const css = cssInput.value.trim();
                if (!css) { outputContent.innerHTML = '<div class="error">Please enter CSS</div>'; return; }
                outputText = css.replace(/\/\*[\s\S]*?\*\//g, '')
                                .replace(/\s*([{}:;,])\s*/g, '$1')
                                .replace(/;}/g, '}')
                                .replace(/\s+/g, ' ')
                                .trim();
                outputContent.textContent = outputText;
                enableOutputBtns();
            }

            function clear() {
                cssInput.value = '';
                outputContent.innerHTML = '';
                outputText = '';
                [minifyBtn, fullscreenBtn, copyBtn].forEach(b => b.classList.add('disabled'));
                if (isFullscreen) toggleFullscreen();
            }

            function toggleFullscreen() {
                isFullscreen = !isFullscreen;
                cssOutput.classList.toggle('fullscreen', isFullscreen);
                header.classList.toggle('fullscreen-hidden', isFullscreen);
                inputSection.classList.toggle('fullscreen-hidden', isFullscreen);
                footer.classList.toggle('fullscreen-hidden', isFullscreen);
                if (toolHead) toolHead.classList.toggle('fullscreen-hidden', isFullscreen);
                fullscreenButtons.classList.toggle('hidden', !isFullscreen);
            }

            function copyCSS() {
                navigator.clipboard.writeText(outputText).then(() => {
                    const original = copyBtn.innerHTML;
                    copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied';
                    setTimeout(() => { copyBtn.innerHTML = original; }, 1500);
                }).catch(() => {});
            }

            validateBtn.addEventListener('click', function () {
                if (validateCSS()) outputContent.innerHTML = '<div class="success"><i class="fas fa-check-circle"></i> Valid CSS (braces balanced)</div>';
            });
            formatBtn.addEventListener('click', formatCSS);
            minifyBtn.addEventListener('click', minifyCSS);
            clearBtn.addEventListener('click', clear);
            fullscreenBtn.addEventListener('click', toggleFullscreen);
            copyBtn.addEventListener('click', copyCSS);
            fullscreenToggleBtn.addEventListener('click', toggleFullscreen);
            fullscreenCopyBtn.addEventListener('click', copyCSS);
        });
