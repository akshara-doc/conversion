document.addEventListener('DOMContentLoaded', function () {
            const excelInput = document.getElementById('excel-input');
            const fileInput = document.getElementById('fileInput');
            const uploadArea = document.getElementById('uploadArea');
            const uploadMessage = document.getElementById('uploadMessage');
            const uploadText = document.getElementById('uploadText');
            const fileNameSpan = document.getElementById('fileName');
            const convertBtn = document.getElementById('convert-btn');
            const clearBtn = document.getElementById('clear-btn');
            const copyBtn = document.getElementById('copy-btn');
            const downloadBtn = document.getElementById('download-btn');
            const expandAllBtn = document.getElementById('expand-all-btn');
            const collapseAllBtn = document.getElementById('collapse-all-btn');
            const fullscreenBtn = document.getElementById('fullscreen-btn');
            const outputContent = document.getElementById('output-content');
            const jsonOutput = document.getElementById('json-output');
            const sheetName = document.getElementById('sheetName');
            const header = document.querySelector('.topbar');
            const inputSection = document.querySelector('.workspace > .panel:first-child');
            const footer = document.querySelector('footer');
            const toolHead = document.querySelector('.tool-head');
            const fullscreenButtons = document.querySelector('.fullscreen-buttons');
            const fullscreenExpandBtn = document.getElementById('fullscreen-expand-btn');
            const fullscreenCollapseBtn = document.getElementById('fullscreen-collapse-btn');
            const fullscreenToggleBtn = document.getElementById('fullscreen-toggle-btn');
            const fullscreenCopyBtn = document.getElementById('fullscreen-copy-btn');
            const fullscreenDownloadBtn = document.getElementById('fullscreen-download-btn');

            let workbook = null;
            let fileName = '';
            let formattedJSON = '';
            let isFullscreen = false;

            uploadArea.addEventListener('click', function (e) {
                if (e.target !== fileInput) fileInput.click();
            });

            function updateUploadArea(name) {
                fileName = name;
                uploadText.style.display = 'none';
                fileNameSpan.textContent = `Uploaded: ${name}`;
                fileNameSpan.style.display = 'block';
                uploadMessage.style.display = 'inline';
            }
            function resetUploadArea() {
                fileName = '';
                uploadText.style.display = 'block';
                fileNameSpan.textContent = '';
                fileNameSpan.style.display = 'none';
                uploadMessage.style.display = 'none';
            }

            function parseCSV(text) {
                const rows = text.trim().split('\n').map(row => row.split(',').map(cell => cell.trim()));
                if (rows.length <= 1) return {};
                const headers = rows[0].slice(1);
                const jsonData = {};
                for (let i = 1; i < rows.length; i++) {
                    const row = rows[i];
                    if (row.length < 1) continue;
                    const key = row[0];
                    if (!key) continue;
                    const obj = {};
                    headers.forEach((header, index) => {
                        let value = row[index + 1] || '';
                        value = value === '' ? null : String(value);
                        obj[header] = value;
                    });
                    jsonData[key] = obj;
                }
                return jsonData;
            }

            function convertToJSON() {
                try {
                    let jsonData = {};
                    if (workbook) {
                        const sheet = sheetName.value
                            ? workbook.Sheets[sheetName.value]
                            : workbook.Sheets[workbook.SheetNames[0]];
                        if (!sheet) throw new Error('Sheet not found');
                        const sheetData = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '', raw: false });
                        if (sheetData.length <= 1) throw new Error('Sheet is empty or has only headers');
                        const headers = sheetData[0].slice(1);
                        for (let i = 1; i < sheetData.length; i++) {
                            const row = sheetData[i];
                            if (row.length < 1) continue;
                            const key = row[0];
                            if (!key) continue;
                            const obj = {};
                            headers.forEach((header, index) => {
                                let value = row[index + 1] || '';
                                value = value === '' ? null : String(value);
                                obj[header] = value;
                            });
                            jsonData[key] = obj;
                        }
                    } else if (excelInput.value.trim()) {
                        jsonData = parseCSV(excelInput.value);
                    } else {
                        outputContent.innerHTML = '<div class="error">Please upload an Excel file or paste tabular data</div>';
                        return;
                    }

                    formattedJSON = JSON.stringify(jsonData, null, 4);
                    outputContent.innerHTML = '';
                    renderJSON(jsonData, outputContent);
                    [expandAllBtn, collapseAllBtn, fullscreenBtn, copyBtn, downloadBtn,
                     fullscreenExpandBtn, fullscreenCollapseBtn, fullscreenCopyBtn, fullscreenDownloadBtn]
                        .forEach(b => b.classList.remove('disabled'));
                } catch (e) {
                    outputContent.innerHTML = `<div class="error">Conversion error: ${safeText(e.message)}</div>`;
                }
            }

            function renderJSON(data, parentElement) {
                if (typeof data === 'object' && data !== null) {
                    const ul = document.createElement('ul');
                    ul.classList.add('json-node');
                    const entries = Array.isArray(data) ? data.map((v, i) => [i, v, true]) : Object.keys(data).map(k => [k, data[k], false]);
                    entries.forEach(([key, val, isArr]) => {
                        const li = document.createElement('li');
                        const toggle = document.createElement('span');
                        toggle.classList.add('json-toggle');
                        toggle.addEventListener('click', function () {
                            toggle.classList.toggle('expanded');
                            const childUl = li.querySelector('ul');
                            if (childUl) childUl.style.display = toggle.classList.contains('expanded') ? 'block' : 'none';
                        });
                        li.appendChild(toggle);
                        const keySpan = document.createElement('span');
                        keySpan.classList.add('json-key');
                        keySpan.textContent = isArr ? `[${key}]: ` : key + ': ';
                        li.appendChild(keySpan);
                        if (typeof val === 'object' && val !== null) {
                            const childUl = document.createElement('ul');
                            childUl.classList.add('json-node');
                            childUl.style.display = 'none';
                            li.appendChild(childUl);
                            renderJSON(val, childUl);
                        } else {
                            const valueSpan = document.createElement('span');
                            valueSpan.classList.add('json-value');
                            if (typeof val === 'string') valueSpan.classList.add('json-string');
                            else if (typeof val === 'number') valueSpan.classList.add('json-number');
                            else if (typeof val === 'boolean') valueSpan.classList.add('json-boolean');
                            else if (val === null) valueSpan.classList.add('json-null');
                            valueSpan.textContent = JSON.stringify(val);
                            li.appendChild(valueSpan);
                        }
                        ul.appendChild(li);
                    });
                    parentElement.appendChild(ul);
                }
            }

            function clear() {
                excelInput.value = '';
                fileInput.value = '';
                workbook = null;
                resetUploadArea();
                outputContent.innerHTML = '';
                [expandAllBtn, collapseAllBtn, fullscreenBtn, copyBtn, downloadBtn,
                 fullscreenExpandBtn, fullscreenCollapseBtn, fullscreenCopyBtn, fullscreenDownloadBtn]
                    .forEach(b => b.classList.add('disabled'));
                if (isFullscreen) toggleFullscreen();
            }

            function expandAll() {
                document.querySelectorAll('.json-toggle').forEach(toggle => {
                    toggle.classList.add('expanded');
                    const childUl = toggle.parentElement.querySelector('ul');
                    if (childUl) childUl.style.display = 'block';
                });
            }
            function collapseAll() {
                document.querySelectorAll('.json-toggle').forEach(toggle => {
                    toggle.classList.remove('expanded');
                    const childUl = toggle.parentElement.querySelector('ul');
                    if (childUl) childUl.style.display = 'none';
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

            function downloadJSON() {
                if (!formattedJSON) return;
                const blob = new Blob([formattedJSON], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = (fileName || 'data').replace(/\.[^/.]+$/, '') + '.json';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }

            function readFile(file) {
                if (!file) return;
                updateUploadArea(file.name);
                const reader = new FileReader();
                reader.onload = function (e) {
                    try {
                        const data = new Uint8Array(e.target.result);
                        workbook = XLSX.read(data, { type: 'array' });
                    } catch (error) {
                        resetUploadArea();
                        outputContent.innerHTML = `<div class="error">Error reading Excel file: ${safeText(error.message)}</div>`;
                    }
                };
                reader.onerror = function () {
                    resetUploadArea();
                    outputContent.innerHTML = '<div class="error">Error reading file</div>';
                };
                reader.readAsArrayBuffer(file);
            }

            fileInput.addEventListener('change', function (e) { readFile(e.target.files[0]); });

            uploadArea.addEventListener('dragover', function (e) {
                e.preventDefault();
                uploadArea.style.borderColor = 'var(--brand)';
                uploadArea.style.background = 'var(--brand-weak)';
            });
            uploadArea.addEventListener('dragleave', function () {
                uploadArea.style.borderColor = '';
                uploadArea.style.background = '';
            });
            uploadArea.addEventListener('drop', function (e) {
                e.preventDefault();
                uploadArea.style.borderColor = '';
                uploadArea.style.background = '';
                const file = e.dataTransfer.files[0];
                if (!file) return;
                fileInput.files = e.dataTransfer.files;
                readFile(file);
            });

            convertBtn.addEventListener('click', convertToJSON);
            clearBtn.addEventListener('click', clear);
            expandAllBtn.addEventListener('click', expandAll);
            collapseAllBtn.addEventListener('click', collapseAll);
            fullscreenBtn.addEventListener('click', toggleFullscreen);
            copyBtn.addEventListener('click', copyJSON);
            downloadBtn.addEventListener('click', downloadJSON);
            fullscreenExpandBtn.addEventListener('click', expandAll);
            fullscreenCollapseBtn.addEventListener('click', collapseAll);
            fullscreenToggleBtn.addEventListener('click', toggleFullscreen);
            fullscreenCopyBtn.addEventListener('click', copyJSON);
            fullscreenDownloadBtn.addEventListener('click', downloadJSON);
        });
