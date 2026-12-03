document.addEventListener('DOMContentLoaded', function () {
            const jsInput = document.getElementById('js-input');
            const validateBtn = document.getElementById('validate-btn');
            const formatBtn = document.getElementById('format-btn');
            const clearBtn = document.getElementById('clear-btn');
            const fullscreenBtn = document.getElementById('fullscreen-btn');
            const copyBtn = document.getElementById('copy-btn');
            const outputContent = document.getElementById('output-content');
            const jsOutput = document.getElementById('js-output');
            const header = document.querySelector('.topbar');
            const inputSection = document.querySelector('.workspace > .panel:first-child');
            const footer = document.querySelector('footer');
            const toolHead = document.querySelector('.tool-head');
            const fullscreenButtons = document.querySelector('.fullscreen-buttons');
            const fullscreenToggleBtn = document.getElementById('fullscreen-toggle-btn');
            const fullscreenCopyBtn = document.getElementById('fullscreen-copy-btn');

            let formattedJS = '';
            let isFullscreen = false;

            function escapeHtml(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

            function highlightCode(code) {
                return escapeHtml(code)
                    .replace(/\b(function|return|const|let|var|if|else|for|while|class|new|await|async)\b/g, '<span class="keyword">$1</span>')
                    .replace(/"([^"]*)"/g, '<span class="string">"$1"</span>')
                    .replace(/'([^']*)'/g, `<span class="string">'$1'</span>`)
                    .replace(/\/\/(.*)$/gm, '<span class="comment">//$1</span>');
            }

            function validateJS() {
                try {
                    if (!jsInput.value.trim()) { outputContent.innerHTML = '<div class="error">Input is empty</div>'; return; }
                    new Function(jsInput.value);
                    outputContent.innerHTML = '<div class="success"><i class="fas fa-check-circle"></i> Valid JavaScript</div>';
                } catch (e) {
                    outputContent.innerHTML = `<div class="error">Invalid JavaScript: ${safeText(e.message)}</div>`;
                }
            }

            function formatJS() {
                try {
                    if (!jsInput.value.trim()) { outputContent.innerHTML = '<div class="error">Input is empty</div>'; return; }
                    new Function(jsInput.value);
                    formattedJS = js_beautify(jsInput.value, { indent_size: 4, space_in_empty_paren: true });
                    outputContent.innerHTML = `<pre>${highlightCode(formattedJS)}</pre>`;
                    fullscreenBtn.classList.remove('disabled');
                    copyBtn.classList.remove('disabled');
                    fullscreenCopyBtn.classList.remove('disabled');
                } catch (e) {
                    outputContent.innerHTML = `<div class="error">Invalid JavaScript: ${safeText(e.message)}</div>`;
                }
            }

            function toggleFullscreen() {
                isFullscreen = !isFullscreen;
                jsOutput.classList.toggle('fullscreen', isFullscreen);
                header.classList.toggle('fullscreen-hidden', isFullscreen);
                inputSection.classList.toggle('fullscreen-hidden', isFullscreen);
                footer.classList.toggle('fullscreen-hidden', isFullscreen);
                if (toolHead) toolHead.classList.toggle('fullscreen-hidden', isFullscreen);
                fullscreenButtons.classList.toggle('hidden', !isFullscreen);
            }

            function clear() {
                jsInput.value = '';
                outputContent.innerHTML = '';
                fullscreenBtn.classList.add('disabled');
                copyBtn.classList.add('disabled');
                fullscreenCopyBtn.classList.add('disabled');
                if (isFullscreen) toggleFullscreen();
            }

            function copyJS() {
                if (!formattedJS) return;
                navigator.clipboard.writeText(formattedJS).then(() => {
                    const original = copyBtn.innerHTML;
                    copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied';
                    setTimeout(() => { copyBtn.innerHTML = original; }, 1500);
                }).catch(() => {});
            }

            validateBtn.addEventListener('click', validateJS);
            formatBtn.addEventListener('click', formatJS);
            clearBtn.addEventListener('click', clear);
            fullscreenBtn.addEventListener('click', toggleFullscreen);
            copyBtn.addEventListener('click', copyJS);
            fullscreenToggleBtn.addEventListener('click', toggleFullscreen);
            fullscreenCopyBtn.addEventListener('click', copyJS);

            if (!window.js_beautify) {
                outputContent.innerHTML = '<div class="error">Error: js-beautify library not loaded. Please check your connection.</div>';
            }
        });
