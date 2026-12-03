document.addEventListener('DOMContentLoaded', function () {
            const jsonInput = document.getElementById('json-input');
            const validateBtn = document.getElementById('validate-btn');
            const formatBtn = document.getElementById('format-btn');
            const clearBtn = document.getElementById('clear-btn');
            const expandAllBtn = document.getElementById('expand-all-btn');
            const collapseAllBtn = document.getElementById('collapse-all-btn');
            const fullscreenBtn = document.getElementById('fullscreen-btn');
            const copyBtn = document.getElementById('copy-btn');
            const outputContent = document.getElementById('output-content');
            const jsonOutput = document.getElementById('json-output');
            const header = document.querySelector('.topbar');
            const inputSection = document.querySelector('.workspace > .panel:first-child');
            const footer = document.querySelector('footer');
            const toolHead = document.querySelector('.tool-head');
            const fullscreenButtons = document.querySelector('.fullscreen-buttons');
            const fullscreenExpandBtn = document.getElementById('fullscreen-expand-btn');
            const fullscreenCollapseBtn = document.getElementById('fullscreen-collapse-btn');
            const fullscreenToggleBtn = document.getElementById('fullscreen-toggle-btn');
            const fullscreenCopyBtn = document.getElementById('fullscreen-copy-btn');

            let formattedJSON = '';
            let isFullscreen = false;

            function toggleAllChildren(element, expand) {
                const childUl = element.querySelector('ul');
                if (childUl) {
                    childUl.style.display = expand ? 'block' : 'none';
                    const childToggles = childUl.querySelectorAll('.json-toggle');
                    childToggles.forEach(toggle => {
                        toggle.classList.toggle('expanded', expand);
                        toggleAllChildren(toggle.parentElement, expand);
                    });
                }
            }

            function renderJSON(data, parentElement) {
                if (typeof data === 'object' && data !== null) {
                    const ul = document.createElement('ul');
                    ul.classList.add('json-node');
                    for (const key in data) {
                        const li = document.createElement('li');
                        const toggle = document.createElement('span');
                        toggle.classList.add('json-toggle');
                        toggle.addEventListener('click', function () {
                            toggle.classList.toggle('expanded');
                            toggleAllChildren(li, toggle.classList.contains('expanded'));
                        });
                        li.appendChild(toggle);
                        const keySpan = document.createElement('span');
                        keySpan.classList.add('json-key');
                        keySpan.textContent = key + ': ';
                        li.appendChild(keySpan);
                        if (typeof data[key] === 'object' && data[key] !== null) {
                            const childUl = document.createElement('ul');
                            childUl.classList.add('json-node');
                            childUl.style.display = 'none';
                            li.appendChild(childUl);
                            renderJSON(data[key], childUl);
                        } else {
                            const valueSpan = document.createElement('span');
                            valueSpan.classList.add('json-value');
                            if (typeof data[key] === 'string') valueSpan.classList.add('json-string');
                            else if (typeof data[key] === 'number') valueSpan.classList.add('json-number');
                            else if (typeof data[key] === 'boolean') valueSpan.classList.add('json-boolean');
                            else if (data[key] === null) valueSpan.classList.add('json-null');
                            valueSpan.textContent = JSON.stringify(data[key]);
                            li.appendChild(valueSpan);
                        }
                        ul.appendChild(li);
                    }
                    parentElement.appendChild(ul);
                }
            }

            function validateJSON() {
                try {
                    JSON.parse(jsonInput.value);
                    outputContent.innerHTML = '<div class="success"><i class="fas fa-check-circle"></i> Valid JSON</div>';
                } catch (e) {
                    outputContent.innerHTML = `<div class="error">Invalid JSON: ${safeText(e.message)}</div>`;
                }
            }

            function formatJSON() {
                try {
                    const parsedJSON = JSON.parse(jsonInput.value);
                    formattedJSON = JSON.stringify(parsedJSON, null, 4);
                    outputContent.innerHTML = '';
                    renderJSON(parsedJSON, outputContent);
                    [expandAllBtn, collapseAllBtn, fullscreenBtn, copyBtn].forEach(b => b.classList.remove('disabled'));
                } catch (e) {
                    outputContent.innerHTML = `<div class="error">Invalid JSON: ${safeText(e.message)}</div>`;
                }
            }

            function clear() {
                jsonInput.value = '';
                outputContent.innerHTML = '';
                [expandAllBtn, collapseAllBtn, fullscreenBtn, copyBtn].forEach(b => b.classList.add('disabled'));
                if (isFullscreen) toggleFullscreen();
            }

            function expandAll() {
                document.querySelectorAll('.json-toggle').forEach(toggle => {
                    toggle.classList.add('expanded');
                    toggleAllChildren(toggle.parentElement, true);
                });
            }
            function collapseAll() {
                document.querySelectorAll('.json-toggle').forEach(toggle => {
                    toggle.classList.remove('expanded');
                    toggleAllChildren(toggle.parentElement, false);
                });
            }

            function toggleFullscreen() {
                isFullscreen = !isFullscreen;
                jsonOutput.classList.toggle('fullscreen', isFullscreen);
                header.classList.toggle('fullscreen-hidden', isFullscreen);
                inputSection.classList.toggle('fullscreen-hidden', isFullscreen);
                footer.classList.toggle('fullscreen-hidden', isFullscreen);
                if (toolHead) toolHead.classList.toggle('fullscreen-hidden', isFullscreen);
                fullscreenButtons.classList.toggle('hidden', !isFullscreen);
            }

            function copyJSON() {
                navigator.clipboard.writeText(formattedJSON).then(() => {
                    const original = copyBtn.innerHTML;
                    copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied';
                    setTimeout(() => { copyBtn.innerHTML = original; }, 1500);
                }).catch(() => {});
            }

            validateBtn.addEventListener('click', validateJSON);
            formatBtn.addEventListener('click', formatJSON);
            clearBtn.addEventListener('click', clear);
            expandAllBtn.addEventListener('click', expandAll);
            collapseAllBtn.addEventListener('click', collapseAll);
            fullscreenBtn.addEventListener('click', toggleFullscreen);
            copyBtn.addEventListener('click', copyJSON);
            fullscreenExpandBtn.addEventListener('click', expandAll);
            fullscreenCollapseBtn.addEventListener('click', collapseAll);
            fullscreenToggleBtn.addEventListener('click', toggleFullscreen);
            fullscreenCopyBtn.addEventListener('click', copyJSON);
        });
