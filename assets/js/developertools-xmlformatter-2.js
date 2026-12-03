document.addEventListener('DOMContentLoaded', function () {
            const xmlInput = document.getElementById('xml-input');
            const validateBtn = document.getElementById('validate-btn');
            const formatBtn = document.getElementById('format-btn');
            const clearBtn = document.getElementById('clear-btn');
            const expandAllBtn = document.getElementById('expand-all-btn');
            const collapseAllBtn = document.getElementById('collapse-all-btn');
            const fullscreenBtn = document.getElementById('fullscreen-btn');
            const copyBtn = document.getElementById('copy-btn');
            const outputContent = document.getElementById('output-content');
            const xmlOutput = document.getElementById('xml-output');
            const header = document.querySelector('.topbar');
            const inputSection = document.querySelector('.workspace > .panel:first-child');
            const footer = document.querySelector('footer');
            const toolHead = document.querySelector('.tool-head');
            const fullscreenButtons = document.querySelector('.fullscreen-buttons');
            const fullscreenExpandBtn = document.getElementById('fullscreen-expand-btn');
            const fullscreenCollapseBtn = document.getElementById('fullscreen-collapse-btn');
            const fullscreenToggleBtn = document.getElementById('fullscreen-toggle-btn');
            const fullscreenCopyBtn = document.getElementById('fullscreen-copy-btn');

            let formattedXML = '';
            let isFullscreen = false;

            function toggleAllChildren(element, expand) {
                const childUl = element.querySelector('ul');
                if (childUl) {
                    childUl.style.display = expand ? 'block' : 'none';
                    const childToggles = childUl.querySelectorAll('.xml-toggle');
                    childToggles.forEach(toggle => {
                        toggle.classList.toggle('expanded', expand);
                        toggleAllChildren(toggle.parentElement, expand);
                    });
                }
            }

            function parseXML(xmlString) {
                const parser = new DOMParser();
                const xmlDoc = parser.parseFromString(xmlString, 'application/xml');
                const errorNode = xmlDoc.querySelector('parsererror');
                if (errorNode) throw new Error('Invalid XML');
                return xmlDoc;
            }

            function formatXML(xmlString) {
                const xmlDoc = parseXML(xmlString);
                const xslt = `
                    <xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
                        <xsl:output method="xml" indent="yes" omit-xml-declaration="yes"/>
                        <xsl:strip-space elements="*"/>
                        <xsl:template match="@*|node()">
                            <xsl:copy>
                                <xsl:apply-templates select="@*|node()"/>
                            </xsl:copy>
                        </xsl:template>
                    </xsl:stylesheet>
                `;
                const xsltProcessor = new XSLTProcessor();
                const xsltDoc = parseXML(xslt);
                xsltProcessor.importStylesheet(xsltDoc);
                const resultDoc = xsltProcessor.transformToDocument(xmlDoc);
                return new XMLSerializer().serializeToString(resultDoc);
            }

            function renderXML(node, parentElement, level = 0) {
                if (!node || node.nodeType === 3) return;
                const ul = document.createElement('ul');
                ul.classList.add('xml-node');

                Array.from(node.childNodes).forEach(child => {
                    if (child.nodeType === 1) {
                        const li = document.createElement('li');
                        const toggle = document.createElement('span');
                        toggle.classList.add('xml-toggle');
                        toggle.addEventListener('click', function () {
                            toggle.classList.toggle('expanded');
                            toggleAllChildren(li, toggle.classList.contains('expanded'));
                        });
                        li.appendChild(toggle);

                        const tagSpan = document.createElement('span');
                        tagSpan.classList.add('xml-tag');
                        tagSpan.textContent = `<${child.nodeName}`;
                        li.appendChild(tagSpan);

                        if (child.attributes.length) {
                            Array.from(child.attributes).forEach(attr => {
                                const attrSpan = document.createElement('span');
                                attrSpan.classList.add('xml-attribute');
                                attrSpan.textContent = ` ${attr.name}="${attr.value}"`;
                                li.appendChild(attrSpan);
                            });
                        }
                        tagSpan.textContent += '>';

                        if (child.childNodes.length > 1 || (child.firstChild && child.firstChild.nodeType === 1)) {
                            const childUl = document.createElement('ul');
                            childUl.classList.add('xml-node');
                            childUl.style.display = 'none';
                            li.appendChild(childUl);
                            renderXML(child, childUl, level + 1);
                        } else if (child.textContent.trim()) {
                            const valueSpan = document.createElement('span');
                            valueSpan.classList.add('xml-string');
                            valueSpan.textContent = child.textContent.trim();
                            li.appendChild(valueSpan);
                        }

                        const closeTag = document.createElement('span');
                        closeTag.classList.add('xml-tag');
                        closeTag.textContent = `</${child.nodeName}>`;
                        li.appendChild(closeTag);

                        ul.appendChild(li);
                    }
                });

                if (ul.childNodes.length) parentElement.appendChild(ul);
            }

            function validateXML() {
                try {
                    parseXML(xmlInput.value);
                    outputContent.innerHTML = '<div class="success"><i class="fas fa-check-circle"></i> Valid XML</div>';
                } catch (e) {
                    outputContent.innerHTML = `<div class="error">Invalid XML: ${safeText(e.message)}</div>`;
                }
            }

            function formatXMLHandler() {
                try {
                    formattedXML = formatXML(xmlInput.value);
                    const xmlDoc = parseXML(formattedXML);
                    outputContent.innerHTML = '';
                    renderXML(xmlDoc, outputContent);
                    [expandAllBtn, collapseAllBtn, fullscreenBtn, copyBtn].forEach(b => b.classList.remove('disabled'));
                } catch (e) {
                    outputContent.innerHTML = `<div class="error">Invalid XML: ${safeText(e.message)}</div>`;
                }
            }

            function clear() {
                xmlInput.value = '';
                outputContent.innerHTML = '';
                [expandAllBtn, collapseAllBtn, fullscreenBtn, copyBtn].forEach(b => b.classList.add('disabled'));
                if (isFullscreen) toggleFullscreen();
            }

            function expandAll() {
                document.querySelectorAll('.xml-toggle').forEach(toggle => {
                    toggle.classList.add('expanded');
                    toggleAllChildren(toggle.parentElement, true);
                });
            }
            function collapseAll() {
                document.querySelectorAll('.xml-toggle').forEach(toggle => {
                    toggle.classList.remove('expanded');
                    toggleAllChildren(toggle.parentElement, false);
                });
            }

            function toggleFullscreen() {
                isFullscreen = !isFullscreen;
                xmlOutput.classList.toggle('fullscreen', isFullscreen);
                header.classList.toggle('fullscreen-hidden', isFullscreen);
                inputSection.classList.toggle('fullscreen-hidden', isFullscreen);
                footer.classList.toggle('fullscreen-hidden', isFullscreen);
                if (toolHead) toolHead.classList.toggle('fullscreen-hidden', isFullscreen);
                fullscreenButtons.classList.toggle('hidden', !isFullscreen);
            }

            function copyXML() {
                navigator.clipboard.writeText(formattedXML).then(() => {
                    const original = copyBtn.innerHTML;
                    copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied';
                    setTimeout(() => { copyBtn.innerHTML = original; }, 1500);
                }).catch(() => {});
            }

            validateBtn.addEventListener('click', validateXML);
            formatBtn.addEventListener('click', formatXMLHandler);
            clearBtn.addEventListener('click', clear);
            expandAllBtn.addEventListener('click', expandAll);
            collapseAllBtn.addEventListener('click', collapseAll);
            fullscreenBtn.addEventListener('click', toggleFullscreen);
            copyBtn.addEventListener('click', copyXML);
            fullscreenExpandBtn.addEventListener('click', expandAll);
            fullscreenCollapseBtn.addEventListener('click', collapseAll);
            fullscreenToggleBtn.addEventListener('click', toggleFullscreen);
            fullscreenCopyBtn.addEventListener('click', copyXML);
        });
