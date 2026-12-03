document.addEventListener('DOMContentLoaded', () => {
            const input = document.getElementById('base64-input');
            const outputBox = document.getElementById('output-box');
            const encodeBtn = document.getElementById('encode-btn');
            const decodeBtn = document.getElementById('decode-btn');
            const clearBtn = document.getElementById('clear-btn');
            const copyBtn = document.getElementById('copy-btn');
            const fullscreenBtn = document.getElementById('fullscreen-btn');
            const downloadBtn = document.getElementById('download-btn');

            let outputText = '';
            let fileBlob = null;
            let isPDF = false;
            let isImage = false;

            function escapeHtml(str) {
                return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');
            }
            function enableOutput(enable) {
                [copyBtn, fullscreenBtn, downloadBtn].forEach((btn) => {
                    btn.disabled = !enable;
                    btn.classList.toggle('disabled', !enable);
                });
            }

            function detectFileType(binary) {
                if (binary.startsWith('%PDF')) return 'pdf';
                if (binary.charCodeAt(0) === 0x89 && binary.substring(1, 4) === 'PNG') return 'png';
                if (binary.charCodeAt(0) === 0xff && binary.charCodeAt(1) === 0xd8 && binary.charCodeAt(2) === 0xff) return 'jpeg';
                if (binary.startsWith('GIF87a') || binary.startsWith('GIF89a')) return 'gif';
                return null;
            }

            function encodeBase64() {
                try {
                    outputText = btoa(unescape(encodeURIComponent(input.value)));
                    fileBlob = new Blob([outputText], { type: 'text/plain' });
                    isPDF = false; isImage = false;
                    outputBox.innerHTML = `<div class="success">${escapeHtml(outputText)}</div>`;
                    enableOutput(true);
                } catch (e) {
                    outputBox.innerHTML = `<div class="error">Encoding Error: ${escapeHtml(e.message)}</div>`;
                    enableOutput(false);
                }
            }

            function decodeBase64() {
                try {
                    const base64Trimmed = input.value.trim();
                    const binary = atob(base64Trimmed);
                    const fileType = detectFileType(binary);
                    isPDF = false; isImage = false; fileBlob = null; outputText = '';

                    if (fileType === 'pdf') {
                        isPDF = true;
                        const bytes = new Uint8Array(binary.length);
                        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
                        fileBlob = new Blob([bytes], { type: 'application/pdf' });
                        const url = URL.createObjectURL(fileBlob);
                        outputBox.innerHTML = `<embed src="${url}" type="application/pdf" width="100%" height="560px" />`;
                        enableOutput(true);
                        copyBtn.disabled = true; copyBtn.classList.add('disabled');
                    } else if (fileType === 'png' || fileType === 'jpeg' || fileType === 'gif') {
                        isImage = true;
                        const bytes = new Uint8Array(binary.length);
                        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
                        let mime = 'image/png';
                        if (fileType === 'jpeg') mime = 'image/jpeg';
                        else if (fileType === 'gif') mime = 'image/gif';
                        fileBlob = new Blob([bytes], { type: mime });
                        const url = URL.createObjectURL(fileBlob);
                        outputBox.innerHTML = `<img src="${url}" alt="Decoded image" class="image-viewer" />`;
                        enableOutput(true);
                        copyBtn.disabled = true; copyBtn.classList.add('disabled');
                    } else {
                        outputText = decodeURIComponent(escape(binary));
                        fileBlob = new Blob([outputText], { type: 'text/plain' });
                        outputBox.innerHTML = `<div class="success">${escapeHtml(outputText)}</div>`;
                        enableOutput(true);
                        copyBtn.disabled = false; copyBtn.classList.remove('disabled');
                    }
                } catch (e) {
                    outputBox.innerHTML = `<div class="error">Decoding Error: Invalid Base64 or corrupted data</div>`;
                    enableOutput(false);
                }
            }

            function clearAll() {
                input.value = '';
                outputBox.innerHTML = '';
                outputText = ''; fileBlob = null; isPDF = false; isImage = false;
                enableOutput(false);
            }

            function copyOutput() {
                if (isPDF || isImage) return;
                if (outputText) {
                    navigator.clipboard.writeText(outputText).then(() => {
                        const original = copyBtn.innerHTML;
                        copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied';
                        setTimeout(() => { copyBtn.innerHTML = original; }, 1500);
                    }).catch(() => {});
                }
            }

            function fullscreenOutput() {
                if (document.fullscreenElement) document.exitFullscreen();
                else if (outputBox.requestFullscreen) outputBox.requestFullscreen();
                else if (outputBox.webkitRequestFullscreen) outputBox.webkitRequestFullscreen();
            }

            function downloadFile() {
                if (!fileBlob) return;
                const url = URL.createObjectURL(fileBlob);
                const a = document.createElement('a');
                a.href = url;
                if (isPDF) a.download = 'decoded.pdf';
                else if (isImage) {
                    if (fileBlob.type === 'image/png') a.download = 'decoded.png';
                    else if (fileBlob.type === 'image/jpeg') a.download = 'decoded.jpg';
                    else if (fileBlob.type === 'image/gif') a.download = 'decoded.gif';
                    else a.download = 'decoded.img';
                } else a.download = 'decoded.txt';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }

            encodeBtn.addEventListener('click', encodeBase64);
            decodeBtn.addEventListener('click', decodeBase64);
            clearBtn.addEventListener('click', clearAll);
            copyBtn.addEventListener('click', copyOutput);
            fullscreenBtn.addEventListener('click', fullscreenOutput);
            downloadBtn.addEventListener('click', downloadFile);

            enableOutput(false);
        });
