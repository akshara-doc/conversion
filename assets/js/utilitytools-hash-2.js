document.addEventListener('DOMContentLoaded', function () {
            const hashInput = document.getElementById('hash-input');
            const hashAlgorithm = document.getElementById('hash-algorithm');
            const generateBtn = document.getElementById('generate-btn');
            const clearBtn = document.getElementById('clear-btn');
            const copyBtn = document.getElementById('copy-btn');
            const fullscreenBtn = document.getElementById('fullscreen-btn');
            const outputContent = document.getElementById('output-content');
            const hashOutput = document.getElementById('hash-output');
            const header = document.querySelector('.topbar');
            const inputSection = document.querySelector('.workspace > .panel:first-child');
            const footer = document.querySelector('footer');
            const toolHead = document.querySelector('.tool-head');
            const fullscreenButtons = document.querySelector('.fullscreen-buttons');
            const fullscreenToggleBtn = document.getElementById('fullscreen-toggle-btn');
            const fullscreenCopyBtn = document.getElementById('fullscreen-copy-btn');

            let outputHash = '';
            let isFullscreen = false;

            let hashRequest = 0;
            async function generateHash() {
                const request = ++hashRequest;
                try {
                    const hash = await LocalHash.digest(hashAlgorithm.value, hashInput.value);
                    if (request !== hashRequest) return; // a newer request superseded this one
                    outputHash = hash;
                    outputContent.innerHTML = `<div class="success">${safeText(hash)}</div>`;
                    copyBtn.classList.remove('disabled');
                    fullscreenBtn.classList.remove('disabled');
                    fullscreenCopyBtn.classList.remove('disabled');
                } catch (e) {
                    outputContent.innerHTML = `<div class="error">Error: ${safeText(e.message)}</div>`;
                    copyBtn.classList.add('disabled');
                    fullscreenBtn.classList.add('disabled');
                    fullscreenCopyBtn.classList.add('disabled');
                }
            }

            function clear() {
                hashInput.value = '';
                outputContent.innerHTML = '';
                copyBtn.classList.add('disabled');
                fullscreenBtn.classList.add('disabled');
                fullscreenCopyBtn.classList.add('disabled');
                if (isFullscreen) toggleFullscreen();
            }

            function copyOutput() {
                navigator.clipboard.writeText(outputHash).then(() => {
                    const original = copyBtn.innerHTML;
                    copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied';
                    setTimeout(() => { copyBtn.innerHTML = original; }, 1500);
                }).catch(() => {});
            }

            function toggleFullscreen() {
                isFullscreen = !isFullscreen;
                hashOutput.classList.toggle('fullscreen', isFullscreen);
                header.classList.toggle('fullscreen-hidden', isFullscreen);
                inputSection.classList.toggle('fullscreen-hidden', isFullscreen);
                footer.classList.toggle('fullscreen-hidden', isFullscreen);
                if (toolHead) toolHead.classList.toggle('fullscreen-hidden', isFullscreen);
                fullscreenButtons.classList.toggle('hidden', !isFullscreen);
            }

            generateBtn.addEventListener('click', generateHash);
            clearBtn.addEventListener('click', clear);
            copyBtn.addEventListener('click', copyOutput);
            fullscreenBtn.addEventListener('click', toggleFullscreen);
            fullscreenToggleBtn.addEventListener('click', toggleFullscreen);
            fullscreenCopyBtn.addEventListener('click', copyOutput);
        });
