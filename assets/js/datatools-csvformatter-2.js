document.addEventListener('DOMContentLoaded', function () {
            const csvInput = document.getElementById('csv-input');
            const validateBtn = document.getElementById('validate-btn');
            const formatBtn = document.getElementById('format-btn');
            const clearBtn = document.getElementById('clear-btn');
            const fullscreenBtn = document.getElementById('fullscreen-btn');
            const copyBtn = document.getElementById('copy-btn');
            const outputContent = document.getElementById('output-content');
            const csvOutput = document.getElementById('csv-output');
            const header = document.querySelector('.topbar');
            const inputSection = document.querySelector('.workspace > .panel:first-child');
            const footer = document.querySelector('footer');
            const toolHead = document.querySelector('.tool-head');
            const fullscreenButtons = document.querySelector('.fullscreen-buttons');
            const fullscreenToggleBtn = document.getElementById('fullscreen-toggle-btn');
            const fullscreenCopyBtn = document.getElementById('fullscreen-copy-btn');

            let formattedCSV = '';
            let isFullscreen = false;

            function parseCSV(csvText) {
                const rows = csvText.trim().split('\n');
                const result = [];
                let headers = [];
                for (let i = 0; i < rows.length; i++) {
                    const row = rows[i].split(',').map(cell => cell.trim());
                    if (i === 0) headers = row;
                    else {
                        const rowObj = {};
                        headers.forEach((header, index) => { rowObj[header] = row[index] || ''; });
                        result.push(rowObj);
                    }
                }
                return { headers, rows: result };
            }

            function escapeHtml(s) {
                return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
            }

            function validateCSV() {
                try {
                    const csvText = csvInput.value.trim();
                    if (!csvText) { outputContent.innerHTML = '<div class="error">CSV input is empty.</div>'; return; }
                    const { headers, rows } = parseCSV(csvText);
                    if (headers.length === 0) { outputContent.innerHTML = '<div class="error">No headers found in CSV.</div>'; return; }
                    const rowLength = headers.length;
                    const invalidRows = rows.filter(row => Object.keys(row).length !== rowLength);
                    if (invalidRows.length > 0) { outputContent.innerHTML = '<div class="error">Inconsistent number of columns in some rows.</div>'; return; }
                    outputContent.innerHTML = '<div class="success"><i class="fas fa-check-circle"></i> Valid CSV</div>';
                } catch (e) {
                    outputContent.innerHTML = `<div class="error">Invalid CSV: ${safeText(e.message)}</div>`;
                }
            }

            function formatCSV() {
                try {
                    const csvText = csvInput.value.trim();
                    if (!csvText) { outputContent.innerHTML = '<div class="error">CSV input is empty.</div>'; return; }
                    const { headers, rows } = parseCSV(csvText);
                    if (headers.length === 0) { outputContent.innerHTML = '<div class="error">No headers found in CSV.</div>'; return; }

                    formattedCSV = headers.join(',') + '\n' + rows.map(row => headers.map(h => row[h]).join(',')).join('\n');

                    let tableHTML = '<table class="csv-table">';
                    tableHTML += '<thead><tr>' + headers.map(h => `<th>${escapeHtml(h)}</th>`).join('') + '</tr></thead>';
                    tableHTML += '<tbody>';
                    rows.forEach(row => {
                        tableHTML += '<tr>' + headers.map(h => `<td>${escapeHtml(row[h])}</td>`).join('') + '</tr>';
                    });
                    tableHTML += '</tbody></table>';

                    outputContent.innerHTML = tableHTML;
                    fullscreenBtn.classList.remove('disabled');
                    copyBtn.classList.remove('disabled');
                    fullscreenCopyBtn.classList.remove('disabled');
                } catch (e) {
                    outputContent.innerHTML = `<div class="error">Invalid CSV: ${safeText(e.message)}</div>`;
                }
            }

            function clear() {
                csvInput.value = '';
                outputContent.innerHTML = '';
                fullscreenBtn.classList.add('disabled');
                copyBtn.classList.add('disabled');
                fullscreenCopyBtn.classList.add('disabled');
                if (isFullscreen) toggleFullscreen();
            }

            function toggleFullscreen() {
                isFullscreen = !isFullscreen;
                csvOutput.classList.toggle('fullscreen', isFullscreen);
                header.classList.toggle('fullscreen-hidden', isFullscreen);
                inputSection.classList.toggle('fullscreen-hidden', isFullscreen);
                footer.classList.toggle('fullscreen-hidden', isFullscreen);
                if (toolHead) toolHead.classList.toggle('fullscreen-hidden', isFullscreen);
                fullscreenButtons.classList.toggle('hidden', !isFullscreen);
            }

            function copyCSV() {
                navigator.clipboard.writeText(formattedCSV).then(() => {
                    const original = copyBtn.innerHTML;
                    copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied';
                    setTimeout(() => { copyBtn.innerHTML = original; }, 1500);
                }).catch(() => {});
            }

            validateBtn.addEventListener('click', validateCSV);
            formatBtn.addEventListener('click', formatCSV);
            clearBtn.addEventListener('click', clear);
            fullscreenBtn.addEventListener('click', toggleFullscreen);
            copyBtn.addEventListener('click', copyCSV);
            fullscreenToggleBtn.addEventListener('click', toggleFullscreen);
            fullscreenCopyBtn.addEventListener('click', copyCSV);
        });
