document.addEventListener('DOMContentLoaded', function () {
            const json1 = document.getElementById('json1');
            const json2 = document.getElementById('json2');
            const compareBtn = document.getElementById('compare-btn');
            const findDiffBtn = document.getElementById('find-differences-btn');
            const clearJson1Btn = document.getElementById('clear-json1-btn');
            const clearJson2Btn = document.getElementById('clear-json2-btn');
            const resultDiv = document.getElementById('result');
            const diffResultsDiv = document.getElementById('diff-results');
            const diffContentDiv = document.getElementById('diff-content');

            function compareJSON() {
                try {
                    const a = JSON.parse(json1.value || '{}');
                    const b = JSON.parse(json2.value || '{}');
                    resultDiv.classList.remove('hidden', 'identical', 'different');
                    diffResultsDiv.classList.add('hidden');
                    if (JSON.stringify(a) === JSON.stringify(b)) {
                        resultDiv.innerHTML = '<i class="fas fa-check-circle"></i> The JSON documents are identical';
                        resultDiv.classList.add('identical');
                    } else {
                        resultDiv.innerHTML = '<i class="fas fa-times-circle"></i> The JSON documents are different';
                        resultDiv.classList.add('different');
                    }
                } catch (e) {
                    resultDiv.className = 'result different';
                    resultDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> Error: ${safeText(e.message)}`;
                    diffResultsDiv.classList.add('hidden');
                }
            }

            function findDifferences() {
                try {
                    const a = JSON.parse(json1.value || '{}');
                    const b = JSON.parse(json2.value || '{}');
                    resultDiv.classList.add('hidden');
                    diffResultsDiv.classList.remove('hidden');
                    diffContentDiv.innerHTML = '';
                    if (JSON.stringify(a) === JSON.stringify(b)) {
                        diffContentDiv.innerHTML = '<div class="diff-item identical">No differences found — the JSON documents are identical.</div>';
                        return;
                    }
                    displayDifferences(compareObjects(a, b));
                } catch (e) {
                    diffContentDiv.innerHTML = `<div class="diff-item error"><i class="fas fa-exclamation-circle"></i> Error parsing JSON: ${safeText(e.message)}</div>`;
                }
            }

            function compareObjects(obj1, obj2, path = '') {
                const differences = [];
                const allKeys = new Set([...Object.keys(obj1), ...Object.keys(obj2)]);
                for (const key of allKeys) {
                    const currentPath = path ? `${path}.${key}` : key;
                    if (obj1.hasOwnProperty(key) && !obj2.hasOwnProperty(key)) {
                        differences.push({ type: 'removed', path: currentPath, value: obj1[key] });
                    } else if (!obj1.hasOwnProperty(key) && obj2.hasOwnProperty(key)) {
                        differences.push({ type: 'added', path: currentPath, value: obj2[key] });
                    } else {
                        const v1 = obj1[key], v2 = obj2[key];
                        if (typeof v1 === 'object' && v1 !== null && typeof v2 === 'object' && v2 !== null) {
                            differences.push(...compareObjects(v1, v2, currentPath));
                        } else if (v1 !== v2) {
                            differences.push({ type: 'changed', path: currentPath, oldValue: v1, newValue: v2 });
                        }
                    }
                }
                return differences;
            }

            function displayDifferences(differences) {
                if (!differences.length) { diffContentDiv.innerHTML = '<div class="diff-item identical">No differences found.</div>'; return; }
                differences.forEach(diff => {
                    const el = document.createElement('div');
                    el.className = `diff-item diff-${diff.type}`;
                    let content = '';
                    if (diff.type === 'added') content = `<div class="diff-path"><i class="fas fa-plus-circle"></i> ${diff.path}</div><div class="diff-value">${formatValue(diff.value)}</div>`;
                    else if (diff.type === 'removed') content = `<div class="diff-path"><i class="fas fa-minus-circle"></i> ${diff.path}</div><div class="diff-value">${formatValue(diff.value)}</div>`;
                    else if (diff.type === 'changed') content = `<div class="diff-path"><i class="fas fa-exchange-alt"></i> ${diff.path}</div><div class="diff-value">Changed from ${formatValue(diff.oldValue)} to ${formatValue(diff.newValue)}</div>`;
                    el.innerHTML = content;
                    diffContentDiv.appendChild(el);
                });
            }

            function formatValue(value) {
                if (value === null) return '<span class="json-null">null</span>';
                switch (typeof value) {
                    case 'string': return `<span class="json-string">"${escapeHtml(value)}"</span>`;
                    case 'number': return `<span class="json-number">${value}</span>`;
                    case 'boolean': return `<span class="json-boolean">${value}</span>`;
                    case 'object': return `<span class="json-value">${escapeHtml(JSON.stringify(value))}</span>`;
                    default: return escapeHtml(String(value));
                }
            }

            function escapeHtml(unsafe) {
                return String(unsafe).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");
            }

            compareBtn.addEventListener('click', compareJSON);
            findDiffBtn.addEventListener('click', findDifferences);
            clearJson1Btn.addEventListener('click', () => { json1.value=''; resultDiv.classList.add('hidden'); diffResultsDiv.classList.add('hidden'); });
            clearJson2Btn.addEventListener('click', () => { json2.value=''; resultDiv.classList.add('hidden'); diffResultsDiv.classList.add('hidden'); });
        });
