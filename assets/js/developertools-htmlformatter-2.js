document.addEventListener('DOMContentLoaded', function () {
            const htmlInput = document.getElementById('html-input');
            const validateBtn = document.getElementById('validate-btn');
            const formatBtn = document.getElementById('format-btn');
            const clearBtn = document.getElementById('clear-btn');
            const expandAllBtn = document.getElementById('expand-all-btn');
            const collapseAllBtn = document.getElementById('collapse-all-btn');
            const fullscreenBtn = document.getElementById('fullscreen-btn');
            const copyBtn = document.getElementById('copy-btn');
            const outputContent = document.getElementById('output-content');
            const htmlOutput = document.getElementById('html-output');
            const header = document.querySelector('.topbar');
            const inputSection = document.querySelector('.workspace > .panel:first-child');
            const footer = document.querySelector('footer');
            const toolHead = document.querySelector('.tool-head');
            const fullscreenButtons = document.querySelector('.fullscreen-buttons');
            const fullscreenExpandBtn = document.getElementById('fullscreen-expand-btn');
            const fullscreenCollapseBtn = document.getElementById('fullscreen-collapse-btn');
            const fullscreenToggleBtn = document.getElementById('fullscreen-toggle-btn');
            const fullscreenCopyBtn = document.getElementById('fullscreen-copy-btn');

            let formattedHTML = '';
            let isFullscreen = false;

            function toggleAllChildren(element, expand) {
                const childUl = element.querySelector('ul');
                if (childUl) {
                    childUl.style.display = expand ? 'block' : 'none';
                    const childToggles = childUl.querySelectorAll('.html-toggle');
                    childToggles.forEach(toggle => {
                        toggle.classList.toggle('expanded', expand);
                        toggleAllChildren(toggle.parentElement, expand);
                    });
                }
            }

            function renderHTML(node, parentElement, level = 0) {
                const ul = document.createElement('ul');
                ul.classList.add('html-node');

                const createNodeItem = (tag, content, classes = []) => {
                    const li = document.createElement('li');
                    const toggle = document.createElement('span');
                    toggle.classList.add('html-toggle');
                    toggle.addEventListener('click', function () {
                        toggle.classList.toggle('expanded');
                        toggleAllChildren(li, toggle.classList.contains('expanded'));
                    });
                    li.appendChild(toggle);
                    const tagSpan = document.createElement('span');
                    tagSpan.classList.add(...classes);
                    tagSpan.textContent = content;
                    li.appendChild(tagSpan);
                    return li;
                };

                if (node.nodeType === Node.ELEMENT_NODE) {
                    const li = createNodeItem(node.tagName.toLowerCase(), `<${node.tagName.toLowerCase()}>`, ['html-tag']);
                    const attributes = Array.from(node.attributes).map(attr => `${attr.name}="${attr.value}"`).join(' ');
                    if (attributes) {
                        const attrSpan = document.createElement('span');
                        attrSpan.classList.add('html-attribute');
                        attrSpan.textContent = ` ${attributes}`;
                        li.appendChild(attrSpan);
                    }
                    if (node.childNodes.length > 0) {
                        const childUl = document.createElement('ul');
                        childUl.classList.add('html-node');
                        childUl.style.display = 'none';
                        Array.from(node.childNodes).forEach(child => renderHTML(child, childUl, level + 1));
                        li.appendChild(childUl);
                    }
                    ul.appendChild(li);
                } else if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
                    const li = createNodeItem('text', node.textContent.trim(), ['html-text']);
                    ul.appendChild(li);
                } else if (node.nodeType === Node.COMMENT_NODE) {
                    const li = createNodeItem('comment', `<!--${node.textContent}-->`, ['html-comment']);
                    ul.appendChild(li);
                }

                if (ul.children.length > 0) parentElement.appendChild(ul);
            }

            function validateHTML() {
                try {
                    const parser = new DOMParser();
                    const doc = parser.parseFromString(htmlInput.value, 'text/html');
                    const errors = doc.querySelector('parsererror');
                    if (errors) {
                        outputContent.innerHTML = `<div class="error">Invalid HTML: Parsing error detected</div>`;
                    } else {
                        outputContent.innerHTML = '<div class="success"><i class="fas fa-check-circle"></i> Valid HTML</div>';
                    }
                } catch (e) {
                    outputContent.innerHTML = `<div class="error">Invalid HTML: ${safeText(e.message)}</div>`;
                }
            }

            function formatHTML() {
                try {
                    const parser = new DOMParser();
                    const doc = parser.parseFromString(htmlInput.value, 'text/html');
                    const errors = doc.querySelector('parsererror');
                    if (errors) { outputContent.innerHTML = `<div class="error">Invalid HTML: Parsing error detected</div>`; return; }
                    function prettyPrint(node, level = 0) {
                        let result = '';
                        const indent = '  '.repeat(level);
                        if (node.nodeType === Node.ELEMENT_NODE) {
                            const attrs = Array.from(node.attributes).map(attr => ` ${attr.name}="${attr.value}"`).join('');
                            result += `${indent}<${node.tagName.toLowerCase()}${attrs}>\n`;
                            Array.from(node.childNodes).forEach(child => { result += prettyPrint(child, level + 1); });
                            result += `${indent}</${node.tagName.toLowerCase()}>\n`;
                        } else if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
                            result += `${indent}${node.textContent.trim()}\n`;
                        } else if (node.nodeType === Node.COMMENT_NODE) {
                            result += `${indent}<!--${node.textContent}-->\n`;
                        }
                        return result;
                    }
                    formattedHTML = prettyPrint(doc.documentElement);
                    outputContent.innerHTML = '';
                    renderHTML(doc.documentElement, outputContent);
                    [expandAllBtn, collapseAllBtn, fullscreenBtn, copyBtn].forEach(b => b.classList.remove('disabled'));
                } catch (e) {
                    outputContent.innerHTML = `<div class="error">Invalid HTML: ${safeText(e.message)}</div>`;
                }
            }

            function toggleFullscreen() {
                isFullscreen = !isFullscreen;
                htmlOutput.classList.toggle('fullscreen', isFullscreen);
                header.classList.toggle('fullscreen-hidden', isFullscreen);
                inputSection.classList.toggle('fullscreen-hidden', isFullscreen);
                footer.classList.toggle('fullscreen-hidden', isFullscreen);
                if (toolHead) toolHead.classList.toggle('fullscreen-hidden', isFullscreen);
                fullscreenButtons.classList.toggle('hidden', !isFullscreen);
            }

            function clear() {
                htmlInput.value = '';
                outputContent.innerHTML = '';
                [expandAllBtn, collapseAllBtn, fullscreenBtn, copyBtn].forEach(b => b.classList.add('disabled'));
                if (isFullscreen) toggleFullscreen();
            }

            function expandAll() {
                document.querySelectorAll('.html-toggle').forEach(toggle => {
                    toggle.classList.add('expanded');
                    toggleAllChildren(toggle.parentElement, true);
                });
            }
            function collapseAll() {
                document.querySelectorAll('.html-toggle').forEach(toggle => {
                    toggle.classList.remove('expanded');
                    toggleAllChildren(toggle.parentElement, false);
                });
            }

            function copyHTML() {
                navigator.clipboard.writeText(formattedHTML).then(() => {
                    const original = copyBtn.innerHTML;
                    copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied';
                    setTimeout(() => { copyBtn.innerHTML = original; }, 1500);
                }).catch(() => {});
            }

            validateBtn.addEventListener('click', validateHTML);
            formatBtn.addEventListener('click', formatHTML);
            clearBtn.addEventListener('click', clear);
            expandAllBtn.addEventListener('click', expandAll);
            collapseAllBtn.addEventListener('click', collapseAll);
            fullscreenBtn.addEventListener('click', toggleFullscreen);
            copyBtn.addEventListener('click', copyHTML);
            fullscreenExpandBtn.addEventListener('click', expandAll);
            fullscreenCollapseBtn.addEventListener('click', collapseAll);
            fullscreenToggleBtn.addEventListener('click', toggleFullscreen);
            fullscreenCopyBtn.addEventListener('click', copyHTML);
        });
