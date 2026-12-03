/* Shared helpers for the client edition. Loaded before every page script. */
(function () {
    'use strict';
    // Escape any text before it is inserted into innerHTML.
    window.safeText = function (value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    };
})();
