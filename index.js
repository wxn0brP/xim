// ==UserScript==
// @name         Xim
// @version      0.0.1
// @description  Xim
// @author       wxn0brP
// @match        *://*/*
// @exclude      *://*.figma.com/*
// @exclude      *://*.photos.google.com/*
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// ==/UserScript==

(() => {
    const script = document.createElement("script");
    script.src = "http://localhost:16565/index.js";
    script.type = "module";
    document.head.appendChild(script);
})();