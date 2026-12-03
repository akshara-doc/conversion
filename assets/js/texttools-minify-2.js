document.addEventListener('DOMContentLoaded', function () {
            const codeInput = document.getElementById('code-input');
            const minifyBtn = document.getElementById('minify-btn');
            const clearBtn = document.getElementById('clear-btn');
            const fullscreenBtn = document.getElementById('fullscreen-btn');
            const copyBtn = document.getElementById('copy-btn');
            const outputContent = document.getElementById('output-content');
            const codeOutput = document.getElementById('code-output');
            const languageSelect = document.getElementById('language-select');
            const statsDisplay = document.getElementById('stats-display');
            const header = document.querySelector('.topbar');
            const inputSection = document.querySelector('.workspace > .panel:first-child');
            const footer = document.querySelector('footer');
            const toolHead = document.querySelector('.tool-head');
            const fullscreenButtons = document.querySelector('.fullscreen-buttons');
            const fullscreenToggleBtn = document.getElementById('fullscreen-toggle-btn');
            const fullscreenCopyBtn = document.getElementById('fullscreen-copy-btn');

            let minifiedCode = '';
            let isFullscreen = false;

            function minifyCode() {
                const code = codeInput.value.trim();
                const language = languageSelect.value;
                if (!code) {
                    outputContent.innerHTML = '<div class="error">Please enter some code to minify</div>';
                    statsDisplay.innerHTML = '';
                    return;
                }
                try {
                    let result = '';
                    let originalSize = new Blob([code]).size;
                    switch(language) {
                        case 'javascript': result = minifyJS(code); break;
                        case 'css': result = minifyCSS(code); break;
                        case 'html': result = minifyHTML(code); break;
                        case 'json': result = minifyJSON(code); break;
                        case 'xml': result = minifyXML(code); break;
                        default: result = basicMinify(code);
                    }
                    minifiedCode = result;
                    const minifiedSize = new Blob([result]).size;
                    const reduction = Math.round((1 - minifiedSize / originalSize) * 100);
                    outputContent.textContent = result;
                    statsDisplay.innerHTML = `
                        <div class="stat-item"><i class="fas fa-file-alt"></i><span>Original: <span class="stat-value">${formatBytes(originalSize)}</span></span></div>
                        <div class="stat-item"><i class="fas fa-file-export"></i><span>Minified: <span class="stat-value">${formatBytes(minifiedSize)}</span></span></div>
                        <div class="stat-item"><i class="fas fa-chart-line"></i><span>Reduction: <span class="stat-value">${reduction}%</span></span></div>
                    `;
                    fullscreenBtn.classList.remove('disabled');
                    copyBtn.classList.remove('disabled');
                    fullscreenCopyBtn.classList.remove('disabled');
                } catch (e) {
                    outputContent.innerHTML = `<div class="error">Error minifying ${language.toUpperCase()} code: ${safeText(e.message)}</div>`;
                    statsDisplay.innerHTML = '';
                }
            }

            function minifyJS(code) {
                return code
                    .replace(/\/\/.*|\/\*[\s\S]*?\*\//g, '')
                    .replace(/\s+/g, ' ')
                    .replace(/\s*([=+\-*\/%&|\^~!<>?:;,{}()[\]])\s*/g, '$1')
                    .trim();
            }
            function minifyCSS(code) {
                return code
                    .replace(/\/\*[\s\S]*?\*\//g, '')
                    .replace(/\s+/g, ' ')
                    .replace(/\s*([{}:;,])\s*/g, '$1')
                    .replace(/;}/g, '}')
                    .trim();
            }
            function minifyHTML(code) {
                return code.replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim();
            }
            function minifyJSON(code) { return JSON.stringify(JSON.parse(code)); }
            function minifyXML(code) {
                return code.replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim();
            }
            function basicMinify(code) { return code.replace(/\s+/g, ' ').trim(); }

            function formatBytes(bytes) {
                if (bytes === 0) return '0 Bytes';
                const k = 1024;
                const sizes = ['Bytes', 'KB', 'MB', 'GB'];
                const i = Math.floor(Math.log(bytes) / Math.log(k));
                return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
            }

            function clear() {
                codeInput.value = '';
                outputContent.innerHTML = '';
                statsDisplay.innerHTML = '';
                fullscreenBtn.classList.add('disabled');
                copyBtn.classList.add('disabled');
                fullscreenCopyBtn.classList.add('disabled');
                if (isFullscreen) toggleFullscreen();
            }

            function toggleFullscreen() {
                isFullscreen = !isFullscreen;
                codeOutput.classList.toggle('fullscreen', isFullscreen);
                header.classList.toggle('fullscreen-hidden', isFullscreen);
                inputSection.classList.toggle('fullscreen-hidden', isFullscreen);
                footer.classList.toggle('fullscreen-hidden', isFullscreen);
                if (toolHead) toolHead.classList.toggle('fullscreen-hidden', isFullscreen);
                fullscreenButtons.classList.toggle('hidden', !isFullscreen);
            }

            function copyCode() {
                navigator.clipboard.writeText(minifiedCode).then(() => {
                    const original = copyBtn.innerHTML;
                    copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied';
                    setTimeout(() => { copyBtn.innerHTML = original; }, 1500);
                }).catch(() => {});
            }

            minifyBtn.addEventListener('click', minifyCode);
            clearBtn.addEventListener('click', clear);
            fullscreenBtn.addEventListener('click', toggleFullscreen);
            copyBtn.addEventListener('click', copyCode);
            fullscreenToggleBtn.addEventListener('click', toggleFullscreen);
            fullscreenCopyBtn.addEventListener('click', copyCode);
        });
