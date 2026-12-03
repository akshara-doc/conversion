document.addEventListener('DOMContentLoaded', function () {
            const urlInput = document.getElementById('url-input');
            const encodeBtn = document.getElementById('encode-btn');
            const decodeBtn = document.getElementById('decode-btn');
            const clearBtn = document.getElementById('clear-btn');
            const copyBtn = document.getElementById('copy-btn');
            const fullscreenBtn = document.getElementById('fullscreen-btn');
            const outputContent = document.getElementById('output-content');
            const urlOutput = document.getElementById('url-output');
            const header = document.querySelector('.topbar');
            const inputSection = document.querySelector('.workspace > .panel:first-child');
            const footer = document.querySelector('footer');
            const toolHead = document.querySelector('.tool-head');
            const fullscreenButtons = document.querySelector('.fullscreen-buttons');
            const fullscreenToggleBtn = document.getElementById('fullscreen-toggle-btn');
            const fullscreenCopyBtn = document.getElementById('fullscreen-copy-btn');

            let outputText = '';
            let isFullscreen = false;

            function showSuccess(text) {
                outputContent.innerHTML = '';
                const div = document.createElement('div');
                div.className = 'success';
                div.textContent = text; // safe: renders <, >, & literally
                outputContent.appendChild(div);
            }
            function showError(msg) {
                outputContent.innerHTML = '';
                const div = document.createElement('div');
                div.className = 'error';
                div.textContent = msg;
                outputContent.appendChild(div);
            }
            function enable(on) {
                copyBtn.classList.toggle('disabled', !on);
                fullscreenBtn.classList.toggle('disabled', !on);
                fullscreenCopyBtn.classList.toggle('disabled', !on);
            }

            function encodeURL() {
                try {
                    outputText = encodeURIComponent(urlInput.value);
                    showSuccess(outputText);
                    enable(true);
                } catch (e) {
                    showError('Encoding Error: ' + e.message);
                    enable(false);
                }
            }

            function decodeURL() {
                try {
                    outputText = decodeURIComponent(urlInput.value);
                    showSuccess(outputText);
                    enable(true);
                } catch (e) {
                    showError('Decoding Error: ' + e.message + ' (check for stray % signs or invalid sequences)');
                    enable(false);
                }
            }

            function clear() {
                urlInput.value = '';
                outputContent.innerHTML = '';
                outputText = '';
                enable(false);
                if (isFullscreen) toggleFullscreen();
            }

            function copyOutput() {
                navigator.clipboard.writeText(outputText).then(() => {
                    const original = copyBtn.innerHTML;
                    copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied';
                    setTimeout(() => { copyBtn.innerHTML = original; }, 1500);
                }).catch(() => {});
            }

            function toggleFullscreen() {
                isFullscreen = !isFullscreen;
                urlOutput.classList.toggle('fullscreen', isFullscreen);
                header.classList.toggle('fullscreen-hidden', isFullscreen);
                inputSection.classList.toggle('fullscreen-hidden', isFullscreen);
                footer.classList.toggle('fullscreen-hidden', isFullscreen);
                if (toolHead) toolHead.classList.toggle('fullscreen-hidden', isFullscreen);
                fullscreenButtons.classList.toggle('hidden', !isFullscreen);
            }

            encodeBtn.addEventListener('click', encodeURL);
            decodeBtn.addEventListener('click', decodeURL);
            clearBtn.addEventListener('click', clear);
            copyBtn.addEventListener('click', copyOutput);
            fullscreenBtn.addEventListener('click', toggleFullscreen);
            fullscreenToggleBtn.addEventListener('click', toggleFullscreen);
            fullscreenCopyBtn.addEventListener('click', copyOutput);
        });
