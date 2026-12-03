document.addEventListener('DOMContentLoaded', function () {
            const text1 = document.getElementById('text1');
            const text2 = document.getElementById('text2');
            const compareBtn = document.getElementById('compare-btn');
            const findDiffBtn = document.getElementById('find-differences-btn');
            const clearText1Btn = document.getElementById('clear-text1-btn');
            const clearText2Btn = document.getElementById('clear-text2-btn');
            const resultDiv = document.getElementById('result');
            const diffResultsDiv = document.getElementById('diff-results');
            const diffText1Div = document.getElementById('diff-text1');
            const diffText2Div = document.getElementById('diff-text2');

            function compareTexts() {
                const a = text1.value, b = text2.value;
                resultDiv.classList.remove('hidden', 'identical', 'different');
                diffResultsDiv.classList.add('hidden');
                if (a === b) {
                    resultDiv.innerHTML = '<i class="fas fa-check-circle"></i> The texts are identical';
                    resultDiv.classList.add('identical');
                } else {
                    resultDiv.innerHTML = '<i class="fas fa-times-circle"></i> The texts are different';
                    resultDiv.classList.add('different');
                }
            }

            function findDifferences() {
                const a = text1.value, b = text2.value;
                resultDiv.classList.add('hidden');
                diffResultsDiv.classList.remove('hidden');
                diffText1Div.innerHTML = '';
                diffText2Div.innerHTML = '';
                if (a === b) {
                    diffText1Div.innerHTML = 'No differences — texts are identical';
                    diffText2Div.innerHTML = 'No differences — texts are identical';
                    return;
                }
                const lines1 = a.split('\n'), lines2 = b.split('\n');
                const maxLines = Math.max(lines1.length, lines2.length);
                for (let i = 0; i < maxLines; i++) {
                    const l1 = lines1[i] || '', l2 = lines2[i] || '';
                    if (l1 !== l2) {
                        const d1 = document.createElement('div');
                        d1.className = 'diff-line';
                        d1.innerHTML = `<span class="line-number">${i+1}</span><span class="diff-highlight">${escapeHtml(l1)}</span>`;
                        diffText1Div.appendChild(d1);
                        const d2 = document.createElement('div');
                        d2.className = 'diff-line';
                        d2.innerHTML = `<span class="line-number">${i+1}</span><span class="diff-highlight">${escapeHtml(l2)}</span>`;
                        diffText2Div.appendChild(d2);
                    }
                }
                if (diffText1Div.children.length === 0) {
                    diffText1Div.innerHTML = 'No differing lines found';
                    diffText2Div.innerHTML = 'No differing lines found';
                }
            }

            function escapeHtml(unsafe) {
                return String(unsafe).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");
            }

            compareBtn.addEventListener('click', compareTexts);
            findDiffBtn.addEventListener('click', findDifferences);
            clearText1Btn.addEventListener('click', () => { text1.value=''; resultDiv.classList.add('hidden'); diffResultsDiv.classList.add('hidden'); });
            clearText2Btn.addEventListener('click', () => { text2.value=''; resultDiv.classList.add('hidden'); diffResultsDiv.classList.add('hidden'); });
        });
