document.addEventListener('DOMContentLoaded', function () {
            const sqlInput = document.getElementById('sql-input');
            const validateBtn = document.getElementById('validate-btn');
            const formatBtn = document.getElementById('format-btn');
            const clearBtn = document.getElementById('clear-btn');
            const fullscreenBtn = document.getElementById('fullscreen-btn');
            const copyBtn = document.getElementById('copy-btn');
            const outputContent = document.getElementById('output-content');
            const sqlOutput = document.getElementById('sql-output');
            const header = document.querySelector('.topbar');
            const inputSection = document.querySelector('.workspace > .panel:first-child');
            const footer = document.querySelector('footer');
            const toolHead = document.querySelector('.tool-head');
            const fullscreenButtons = document.querySelector('.fullscreen-buttons');
            const fullscreenToggleBtn = document.getElementById('fullscreen-toggle-btn');
            const fullscreenCopyBtn = document.getElementById('fullscreen-copy-btn');

            let formattedSQL = '';
            let isFullscreen = false;

            const sqlKeywords = [
                'SELECT', 'FROM', 'WHERE', 'INSERT', 'INTO', 'UPDATE', 'DELETE',
                'JOIN', 'INNER', 'LEFT', 'RIGHT', 'OUTER', 'GROUP', 'BY', 'HAVING',
                'ORDER', 'ASC', 'DESC', 'CREATE', 'TABLE', 'ALTER', 'DROP', 'AND',
                'OR', 'NOT', 'IN', 'LIKE', 'BETWEEN', 'NULL', 'IS', 'DISTINCT'
            ];

            function validateSQL() {
                const query = sqlInput.value.trim();
                if (!query) { outputContent.innerHTML = '<div class="error">Please enter a SQL query</div>'; return; }
                if (!query.endsWith(';')) { outputContent.innerHTML = '<div class="error">SQL query must end with a semicolon</div>'; return; }
                if ((query.match(/'/g) || []).length % 2 !== 0 || (query.match(/"/g) || []).length % 2 !== 0) {
                    outputContent.innerHTML = '<div class="error">Unbalanced quotes in SQL query</div>'; return;
                }
                outputContent.innerHTML = '<div class="success"><i class="fas fa-check-circle"></i> Valid SQL query</div>';
            }

            function formatSQL() {
                const query = sqlInput.value.trim();
                if (!query) { outputContent.innerHTML = '<div class="error">Please enter a SQL query</div>'; return; }
                try {
                    let lines = query.split('\n').map(line => line.trim()).filter(line => line);
                    let formatted = '';
                    let indentLevel = 0;
                    const indent = '  ';

                    lines.forEach((line, index) => {
                        line = line.trim();
                        const firstWord = line.split(/\s+/)[0].toUpperCase();
                        if (sqlKeywords.includes(firstWord) && index > 0) {
                            if (['FROM', 'WHERE', 'JOIN', 'GROUP', 'HAVING', 'ORDER'].includes(firstWord)) {
                                indentLevel = Math.max(0, indentLevel - 1);
                            }
                            formatted += '\n';
                        }
                        formatted += indent.repeat(indentLevel) + line + '\n';
                        if (['SELECT', 'FROM', 'WHERE', 'JOIN', 'GROUP', 'HAVING', 'ORDER'].includes(firstWord)) {
                            indentLevel++;
                        }
                    });

                    formattedSQL = formatted.trim();

                    let highlighted = formatted.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
                    sqlKeywords.forEach(keyword => {
                        const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
                        highlighted = highlighted.replace(regex, `<span class="sql-keyword">${keyword}</span>`);
                    });
                    highlighted = highlighted.replace(/'[^']*'/g, `<span class="sql-string">$&</span>`);
                    highlighted = highlighted.replace(/\b\d+\b/g, `<span class="sql-number">$&</span>`);
                    highlighted = highlighted.replace(/--.*$/gm, `<span class="sql-comment">$&</span>`);

                    outputContent.innerHTML = highlighted;
                    fullscreenBtn.classList.remove('disabled');
                    copyBtn.classList.remove('disabled');
                    fullscreenCopyBtn.classList.remove('disabled');
                } catch (e) {
                    outputContent.innerHTML = `<div class="error">Error formatting SQL: ${safeText(e.message)}</div>`;
                }
            }

            function clear() {
                sqlInput.value = '';
                outputContent.innerHTML = '';
                fullscreenBtn.classList.add('disabled');
                copyBtn.classList.add('disabled');
                fullscreenCopyBtn.classList.add('disabled');
                if (isFullscreen) toggleFullscreen();
            }

            function toggleFullscreen() {
                isFullscreen = !isFullscreen;
                sqlOutput.classList.toggle('fullscreen', isFullscreen);
                header.classList.toggle('fullscreen-hidden', isFullscreen);
                inputSection.classList.toggle('fullscreen-hidden', isFullscreen);
                footer.classList.toggle('fullscreen-hidden', isFullscreen);
                if (toolHead) toolHead.classList.toggle('fullscreen-hidden', isFullscreen);
                fullscreenButtons.classList.toggle('hidden', !isFullscreen);
            }

            function copySQL() {
                navigator.clipboard.writeText(formattedSQL).then(() => {
                    const original = copyBtn.innerHTML;
                    copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied';
                    setTimeout(() => { copyBtn.innerHTML = original; }, 1500);
                }).catch(() => {});
            }

            validateBtn.addEventListener('click', validateSQL);
            formatBtn.addEventListener('click', formatSQL);
            clearBtn.addEventListener('click', clear);
            fullscreenBtn.addEventListener('click', toggleFullscreen);
            copyBtn.addEventListener('click', copySQL);
            fullscreenToggleBtn.addEventListener('click', toggleFullscreen);
            fullscreenCopyBtn.addEventListener('click', copySQL);
        });
