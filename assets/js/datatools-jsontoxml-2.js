document.addEventListener('DOMContentLoaded', function () {
            const jsonInput = document.getElementById('json-input');
            const validateBtn = document.getElementById('validate-btn');
            const convertBtn = document.getElementById('convert-btn');
            const clearBtn = document.getElementById('clear-btn');
            const fullscreenBtn = document.getElementById('fullscreen-btn');
            const copyBtn = document.getElementById('copy-btn');
            const outputContent = document.getElementById('output-content');
            const xmlOutput = document.getElementById('xml-output');
            const header = document.querySelector('.topbar');
            const inputSection = document.querySelector('.workspace > .panel:first-child');
            const footer = document.querySelector('footer');
            const toolHead = document.querySelector('.tool-head');
            const fullscreenButtons = document.querySelector('.fullscreen-buttons');
            const fullscreenToggleBtn = document.getElementById('fullscreen-toggle-btn');
            const fullscreenCopyBtn = document.getElementById('fullscreen-copy-btn');

            let formattedXML = '';
            let isFullscreen = false;

            function escapeXML(str) {
                return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
            }

            function jsonToXML(json, root = 'root', indent = 0) {
                let xml = '';
                const indentStr = '  '.repeat(indent);
                if (Array.isArray(json)) {
                    json.forEach((item) => {
                        xml += `${indentStr}<item>${jsonToXML(item, '', indent + 1)}\n${indentStr}</item>\n`;
                    });
                } else if (typeof json === 'object' && json !== null) {
                    for (const key in json) {
                        const tagName = key.match(/^[a-zA-Z_][a-zA-Z0-9_]*$/) ? key : 'item';
                        if (Array.isArray(json[key])) {
                            xml += jsonToXML(json[key], tagName, indent);
                        } else if (typeof json[key] === 'object' && json[key] !== null) {
                            xml += `${indentStr}<${tagName}>\n${jsonToXML(json[key], '', indent + 1)}${indentStr}</${tagName}>\n`;
                        } else {
                            const value = json[key] === null ? '' : escapeXML(json[key].toString());
                            xml += `${indentStr}<${tagName}>${value}</${tagName}>\n`;
                        }
                    }
                } else {
                    xml += json === null ? '' : escapeXML(json.toString());
                }
                return xml;
            }

            function highlightXML(xml) {
                return xml.replace(/</g, '&lt;').replace(/>/g, '&gt;')
                          .replace(/(&lt;[a-zA-Z0-9_]+)(.*?)(&gt;)/g, '<span class="xml-tag">$1$2$3</span>')
                          .replace(/([a-zA-Z-]+)="([^"]*)"/g, '<span class="xml-attribute">$1</span>="<span class="xml-value">$2</span>"')
                          .replace(/&lt;!--[\s\S]*?--&gt;/g, '<span class="xml-comment">$&</span>');
            }

            function validateJSON() {
                try {
                    JSON.parse(jsonInput.value);
                    outputContent.innerHTML = '<div class="success"><i class="fas fa-check-circle"></i> Valid JSON</div>';
                } catch (e) {
                    outputContent.innerHTML = `<div class="error"><i class="fas fa-exclamation-circle"></i> Invalid JSON: ${safeText(e.message)}</div>`;
                }
            }

            function convertToXML() {
                try {
                    const parsedJSON = JSON.parse(jsonInput.value);
                    formattedXML = `<?xml version="1.0" encoding="UTF-8"?>\n<root>\n${jsonToXML(parsedJSON, 'root', 1)}</root>`;
                    outputContent.innerHTML = `<pre>${highlightXML(formattedXML)}</pre>`;
                    fullscreenBtn.classList.remove('disabled');
                    copyBtn.classList.remove('disabled');
                    fullscreenCopyBtn.classList.remove('disabled');
                } catch (e) {
                    outputContent.innerHTML = `<div class="error"><i class="fas fa-exclamation-circle"></i> Invalid JSON: ${safeText(e.message)}</div>`;
                }
            }

            function clear() {
                jsonInput.value = '';
                outputContent.innerHTML = '';
                fullscreenBtn.classList.add('disabled');
                copyBtn.classList.add('disabled');
                fullscreenCopyBtn.classList.add('disabled');
                if (isFullscreen) toggleFullscreen();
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

            validateBtn.addEventListener('click', validateJSON);
            convertBtn.addEventListener('click', convertToXML);
            clearBtn.addEventListener('click', clear);
            fullscreenBtn.addEventListener('click', toggleFullscreen);
            copyBtn.addEventListener('click', copyXML);
            fullscreenToggleBtn.addEventListener('click', toggleFullscreen);
            fullscreenCopyBtn.addEventListener('click', copyXML);
        });
