document.addEventListener('DOMContentLoaded', () => {
            const regexInput = document.getElementById('regex-input');
            const testInput = document.getElementById('test-input');
            const output = document.getElementById('regex-output');
            const clearBtn = document.getElementById('clear-btn');
            const exampleBtn = document.getElementById('example-btn');
            const flagCheckboxes = document.querySelectorAll('.flags input[type="checkbox"]');
            const matchCount = document.getElementById('match-count');

            function escapeHtml(str) {
                return String(str)
                    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
                    .replace(/"/g, "&quot;").replace(/'/g, "&#039;");
            }
            function getFlags() {
                return Array.from(flagCheckboxes).filter(cb => cb.checked).map(cb => cb.value).join('');
            }

            function testRegex() {
                output.innerHTML = '';
                matchCount.textContent = '';
                const pattern = regexInput.value;
                const text = testInput.value;
                const flags = getFlags();

                if (!pattern && !text) {
                    output.innerHTML = '<div class="no-match">Enter a pattern and text above.</div>';
                    return;
                }
                if (!pattern) { output.textContent = text; return; }
                if (!text) { output.innerHTML = '<div class="no-match">Enter text to test.</div>'; return; }

                let regex;
                try {
                    regex = new RegExp(pattern, flags);
                } catch (e) {
                    output.innerHTML = `<div class="error"><i class="fas fa-exclamation-circle"></i> Invalid Regex: ${escapeHtml(e.message)}</div>`;
                    return;
                }

                // Collect matches robustly, guarding against zero-length matches (avoids infinite loops).
                const matches = [];
                try {
                    if (flags.includes('g')) {
                        let m;
                        let guard = 0;
                        while ((m = regex.exec(text)) !== null) {
                            matches.push({ text: m[0], index: m.index });
                            // Advance manually on zero-length matches to prevent an infinite loop.
                            if (m.index === regex.lastIndex) regex.lastIndex++;
                            if (++guard > 1000000) break; // hard safety cap
                        }
                    } else {
                        const m = regex.exec(text);
                        if (m) matches.push({ text: m[0], index: m.index });
                    }
                } catch (e) {
                    output.innerHTML = `<div class="error"><i class="fas fa-exclamation-circle"></i> Matching Error: ${escapeHtml(e.message)}</div>`;
                    return;
                }

                if (matches.length === 0) {
                    output.textContent = text;
                    output.insertAdjacentHTML('beforeend', '<div class="no-match">No matches found.</div>');
                    return;
                }

                matchCount.textContent = `(${matches.length} match${matches.length > 1 ? 'es' : ''})`;

                let last = 0, html = '';
                matches.forEach(m => {
                    if (typeof m.index !== 'number' || m.index < last) return; // skip overlaps/invalid
                    html += escapeHtml(text.slice(last, m.index));
                    if (m.text.length === 0) {
                        // Zero-length match: show a thin marker so it's visible.
                        html += '<mark>&#8203;</mark>';
                        last = m.index;
                    } else {
                        html += `<mark>${escapeHtml(m.text)}</mark>`;
                        last = m.index + m.text.length;
                    }
                });
                html += escapeHtml(text.slice(last));
                output.innerHTML = html;
            }

            function clearAll() {
                regexInput.value = '';
                testInput.value = '';
                flagCheckboxes.forEach(cb => cb.checked = cb.value === 'g');
                testRegex();
            }
            function loadExample() {
                regexInput.value = '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}';
                testInput.value = 'Emails: support@example.com, test123@domain.org. Not an email: hello@com';
                flagCheckboxes.forEach(cb => cb.checked = cb.value === 'g');
                testRegex();
            }

            regexInput.addEventListener('input', testRegex);
            testInput.addEventListener('input', testRegex);
            flagCheckboxes.forEach(cb => cb.addEventListener('change', testRegex));
            clearBtn.addEventListener('click', clearAll);
            exampleBtn.addEventListener('click', loadExample);

            testRegex();
        });
