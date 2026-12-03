document.addEventListener('DOMContentLoaded', function () {
            const yamlInput = document.getElementById('yaml-input');
            const validateBtn = document.getElementById('validate-btn');
            const formatBtn = document.getElementById('format-btn');
            const clearBtn = document.getElementById('clear-btn');
            const fullscreenBtn = document.getElementById('fullscreen-btn');
            const copyBtn = document.getElementById('copy-btn');
            const outputContent = document.getElementById('output-content');
            const yamlOutput = document.getElementById('yaml-output');
            const header = document.querySelector('.topbar');
            const inputSection = document.querySelector('.workspace > .panel:first-child');
            const footer = document.querySelector('footer');
            const toolHead = document.querySelector('.tool-head');
            const fullscreenButtons = document.querySelector('.fullscreen-buttons');
            const fullscreenToggleBtn = document.getElementById('fullscreen-toggle-btn');
            const fullscreenCopyBtn = document.getElementById('fullscreen-copy-btn');

            let formattedYAML = '';
            let isFullscreen = false;

            function validateYAML() {
                const yamlText = yamlInput.value.trim();
                if (!yamlText) { outputContent.innerHTML = '<div class="error">Please enter YAML data</div>'; return; }
                try {
                    jsyaml.load(yamlText);
                    outputContent.innerHTML = '<div class="success"><i class="fas fa-check-circle"></i> Valid YAML</div>';
                } catch (e) {
                    outputContent.innerHTML = `<div class="error">Invalid YAML: ${safeText(e.message)}</div>`;
                }
            }

            function formatYAML() {
                const yamlText = yamlInput.value.trim();
                if (!yamlText) { outputContent.innerHTML = '<div class="error">Please enter YAML data</div>'; return; }
                try {
                    const parsedYAML = jsyaml.load(yamlText);
                    formattedYAML = jsyaml.dump(parsedYAML, { indent: 2 });
                    let highlighted = formattedYAML.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
                    highlighted = highlighted.replace(/^(\s*)([^\s:]+):/gm, `$1<span class="yaml-key">$2</span>:`);
                    highlighted = highlighted.replace(/: (["']?[^"'\n]+["']?)$/gm, `: <span class="yaml-string">$1</span>`);
                    highlighted = highlighted.replace(/: (\d+)$/gm, `: <span class="yaml-number">$1</span>`);
                    highlighted = highlighted.replace(/: (true|false)$/gmi, `: <span class="yaml-boolean">$1</span>`);
                    highlighted = highlighted.replace(/: (null)$/gmi, `: <span class="yaml-null">$1</span>`);
                    outputContent.innerHTML = highlighted;
                    fullscreenBtn.classList.remove('disabled');
                    copyBtn.classList.remove('disabled');
                    fullscreenCopyBtn.classList.remove('disabled');
                } catch (e) {
                    outputContent.innerHTML = `<div class="error">Invalid YAML: ${safeText(e.message)}</div>`;
                }
            }

            function clear() {
                yamlInput.value = '';
                outputContent.innerHTML = '';
                fullscreenBtn.classList.add('disabled');
                copyBtn.classList.add('disabled');
                fullscreenCopyBtn.classList.add('disabled');
                if (isFullscreen) toggleFullscreen();
            }

            function toggleFullscreen() {
                isFullscreen = !isFullscreen;
                yamlOutput.classList.toggle('fullscreen', isFullscreen);
                header.classList.toggle('fullscreen-hidden', isFullscreen);
                inputSection.classList.toggle('fullscreen-hidden', isFullscreen);
                footer.classList.toggle('fullscreen-hidden', isFullscreen);
                if (toolHead) toolHead.classList.toggle('fullscreen-hidden', isFullscreen);
                fullscreenButtons.classList.toggle('hidden', !isFullscreen);
            }

            function copyYAML() {
                navigator.clipboard.writeText(formattedYAML).then(() => {
                    const original = copyBtn.innerHTML;
                    copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied';
                    setTimeout(() => { copyBtn.innerHTML = original; }, 1500);
                }).catch(() => {});
            }

            validateBtn.addEventListener('click', validateYAML);
            formatBtn.addEventListener('click', formatYAML);
            clearBtn.addEventListener('click', clear);
            fullscreenBtn.addEventListener('click', toggleFullscreen);
            copyBtn.addEventListener('click', copyYAML);
            fullscreenToggleBtn.addEventListener('click', toggleFullscreen);
            fullscreenCopyBtn.addEventListener('click', copyYAML);
        });
