import { state } from "./config";
import { collectClickable, computeHints } from "./utils";

export function ensureOverlay(): HTMLElement {
    if (state.hintOverlay) return state.hintOverlay;
    const el = document.createElement("div");
    el.style.cssText = `
position: fixed;
inset: 0;
pointer-events: none;
z-index: 2147483646; /* 2^31 - 1 */
font: 12px/1 system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
`;
    document.body.appendChild(el);
    state.hintOverlay = el;
    return el;
}

export function enterHints(openInNewTab: boolean) {
    if (state.hintMode) return;
    state.hintMode = true;
    state.hintNewTab = openInNewTab;
    state.inputBuffer = "";
    state.hintMap.clear();
    ensureOverlay();
    state.hintOverlay!.innerHTML = "";

    const targets = collectClickable();
    const labels = computeHints(targets.length);

    targets.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        const label = labels[i];
        state.hintMap.set(label, el);

        const tag = document.createElement("span");
        tag.textContent = label;
        tag.style.cssText = `
position: absolute;
left: ${Math.floor(r.left + scrollX)}px;
top: ${Math.floor(r.top + scrollY)}px;
background: #ff0;
color: #111;
border: 1px solid rgba(0,0,0,.25);
border-radius: 3px;
padding: 1px 3px;
font-weight: 600;
pointer-events: none;
box-shadow: 0 1px 3px rgba(0,0,0,.2);
`;
        state.hintOverlay!.appendChild(tag);
    });

    if (targets.length === 0) {
        setTimeout(exitHints, 200);
    }
}

export function exitHints() {
    state.hintMode = false;
    state.inputBuffer = "";
    state.hintMap.clear();
    state.hintOverlay?.remove();
    state.hintOverlay = null;
}