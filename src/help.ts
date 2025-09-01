import { state } from "./config";

export function showHelp() {
    if (state.helpEl) return;
    state.helpEl = document.createElement("div");
    state.helpEl.style.cssText = `
position: fixed;
top: 40%;
left: 50%;
width: 300px;
height: 200px;
transform: translate(-50%, -50%);
background: rgba(0, 0, 0, .75);
color: #fff;
z-index: 2147483647;
border-radius: 8px;
padding: 16px;
font: 14px/1.4 system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
overflow: auto;
white-space: pre;
`;
    state.helpEl.innerText = `
Xim shortcuts:
    j/k   - scroll down/up
    d/u   - half-page down/up
    gg/G  - top/bottom of page
    f     - hints (open here)
    F     - hints (new tab)
    Esc   - exit hints / close this
    ?     - show/hide this cheat sheet
`;
    document.body.appendChild(state.helpEl);
}

export function hideHelp() {
    state.helpEl?.remove();
    state.helpEl = null;
}