/* Hashing without third-party libraries.
 * SHA-1 / SHA-256 / SHA-512 use the browser's built-in Web Crypto API.
 * MD5 is not offered by Web Crypto, so a small self-contained implementation is included.
 * Input text is encoded as UTF-8 (same as the previous crypto-js behaviour). */
(function () {
    'use strict';

    function toHex(bytes) {
        return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    }

    function md5(bytes) {
        const S = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
                   5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
                   4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
                   6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
        const K = new Uint32Array(64);
        for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;

        const len = bytes.length;
        const padded = new Uint8Array((((len + 8) >>> 6) + 1) << 6);
        padded.set(bytes);
        padded[len] = 0x80;
        const view = new DataView(padded.buffer);
        view.setUint32(padded.length - 8, (len * 8) >>> 0, true);
        view.setUint32(padded.length - 4, Math.floor(len / 0x20000000), true);

        let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
        const M = new Uint32Array(16);
        for (let off = 0; off < padded.length; off += 64) {
            for (let j = 0; j < 16; j++) M[j] = view.getUint32(off + j * 4, true);
            let A = a0, B = b0, C = c0, D = d0;
            for (let i = 0; i < 64; i++) {
                let F, g;
                if (i < 16) { F = (B & C) | (~B & D); g = i; }
                else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
                else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
                else { F = C ^ (B | ~D); g = (7 * i) % 16; }
                F = (F + A + K[i] + M[g]) >>> 0;
                A = D; D = C; C = B;
                B = (B + ((F << S[i]) | (F >>> (32 - S[i])))) >>> 0;
            }
            a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
        }
        const out = new Uint8Array(16);
        const ov = new DataView(out.buffer);
        [a0, b0, c0, d0].forEach((v, i) => ov.setUint32(i * 4, v, true));
        return toHex(out);
    }

    const WEB_CRYPTO = { sha1: 'SHA-1', sha256: 'SHA-256', sha512: 'SHA-512' };

    window.LocalHash = {
        /** Returns a Promise resolving to the lowercase hex digest. */
        digest: async function (algorithm, text) {
            const bytes = new TextEncoder().encode(text);
            if (algorithm === 'md5') return md5(bytes);
            const name = WEB_CRYPTO[algorithm];
            if (!name) throw new Error('Unsupported hash algorithm');
            if (!window.crypto || !crypto.subtle) {
                throw new Error('Web Crypto is unavailable. Open this page over https:// or http://localhost.');
            }
            return toHex(new Uint8Array(await crypto.subtle.digest(name, bytes)));
        }
    };
})();
