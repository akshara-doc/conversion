document.addEventListener('DOMContentLoaded', function() {
            const mdInput = document.getElementById('markdown-input');
            const mdPreview = document.getElementById('markdown-preview');

            marked.setOptions({ gfm: true, breaks: true });

            const updatePreview = () => {
                // Sanitize rendered Markdown so pasted content cannot run scripts.
                mdPreview.innerHTML = DOMPurify.sanitize(marked.parse(mdInput.value));
                document.querySelectorAll('#markdown-preview pre code').forEach((block) => {
                    hljs.highlightElement(block);
                });
            };

            mdInput.addEventListener('input', updatePreview);

            const insertText = (text, wrapBefore = '', wrapAfter = '') => {
                const start = mdInput.selectionStart;
                const end = mdInput.selectionEnd;
                const selected = mdInput.value.substring(start, end);
                const before = mdInput.value.substring(0, start);
                const after = mdInput.value.substring(end);
                mdInput.value = before + wrapBefore + selected + wrapAfter + text + after;
                const newPos = start + wrapBefore.length;
                mdInput.selectionStart = newPos;
                mdInput.selectionEnd = newPos + selected.length;
                mdInput.focus();
                updatePreview();
            };

            document.querySelectorAll('.md-toolbar button').forEach(btn => {
                btn.addEventListener('click', () => {
                    const action = btn.getAttribute('data-action');
                    switch(action) {
                        case 'heading1': insertText('# ', '', '\n'); break;
                        case 'heading2': insertText('## ', '', '\n'); break;
                        case 'bold': insertText('', '**', '**'); break;
                        case 'italic': insertText('', '*', '*'); break;
                        case 'quote': insertText('> ', '', '\n'); break;
                        case 'code': insertText('', '`', '`'); break;
                        case 'link': insertText('', '[', '](url)'); break;
                        case 'image': insertText('', '![alt](', ')'); break;
                        case 'ul': insertText('- ', '', '\n'); break;
                        case 'ol': insertText('1. ', '', '\n'); break;
                        case 'table': insertText('\n| Header | Title |\n|--------|-------|\n| Cell   | Cell  |\n', '', ''); break;
                        case 'hr': insertText('\n---\n', '', ''); break;
                    }
                });
            });

            document.getElementById('clear-btn').addEventListener('click', () => {
                if (confirm('Are you sure you want to clear the editor?')) {
                    mdInput.value = '';
                    updatePreview();
                }
            });

            document.getElementById('copy-btn').addEventListener('click', () => {
                navigator.clipboard.writeText(mdInput.value).then(() => {
                    const btn = document.getElementById('copy-btn');
                    const originalText = btn.innerHTML;
                    btn.innerHTML = '<i class="fas fa-check"></i> Copied';
                    setTimeout(() => { btn.innerHTML = originalText; }, 2000);
                }).catch(() => {});
            });

            document.getElementById('download-btn').addEventListener('click', () => {
                const blob = new Blob([mdInput.value], { type: 'text/markdown' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'document.md';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            });

            const fullscreenBtn = document.getElementById('fullscreen-btn');
            let isFullscreen = false;
            fullscreenBtn.addEventListener('click', () => {
                isFullscreen = !isFullscreen;
                if (isFullscreen) {
                    mdPreview.classList.add('fullscreen');
                    document.body.style.overflow = 'hidden';
                    fullscreenBtn.innerHTML = '<i class="fas fa-compress"></i> Exit';
                } else {
                    mdPreview.classList.remove('fullscreen');
                    document.body.style.overflow = '';
                    fullscreenBtn.innerHTML = '<i class="fas fa-expand"></i> Fullscreen';
                }
            });

            updatePreview();
        });
