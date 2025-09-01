console.log("[Xim] init");
const CFG = {
    scrollStep: 60,
    halfPageFactor: 0.5,
    hintChars: "asdfghjkl",
    hintMinContrast: 2.5,
    maxHints: 400,
    linkSelector: [
        'a[href]:not([tabindex="-1"])',
        'button:not([disabled])',
        '[role="button"]:not([aria-disabled="true"])',
        'input[type="submit"]:not([disabled])',
        'input[type="button"]:not([disabled])'
    ].join(",")
};

const state = {
    hintMode: false,
    hintNewTab: false,
    hintOverlay: null as HTMLElement | null,
    hintMap: new Map<string, HTMLElement>(),
    inputBuffer: "",
    helpEl: null as HTMLElement | null,
    lastKey: ""
};

function isEditable(el: HTMLElement | null): boolean {
    if (!el) return false;
    const tag = el.tagName?.toLowerCase();
    return el.isContentEditable || tag === "input" || tag === "textarea" || tag === "select";
}

function clamp(n: number, a: number, b: number): number {
    return Math.max(a, Math.min(b, n));
}

function showHelp(): void {
    if (state.helpEl) return;
    state.helpEl = document.createElement("div");
    state.helpEl.style.cssText = `
    position: fixed; inset: 10% 20%;
    background: rgba(0,0,0,.75); color: #fff;
    z-index: 2147483647; border-radius: 8px;
    padding: 16px; font: 14px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;
    overflow: auto; white-space: pre;
  `;
    state.helpEl.innerText = `
Xim shortcuts:
  j/k   — scroll down/up
  d/u   — half-page down/up
  gg/G  — top/bottom of page
  f     — hints (open here)
  F     — hints (new tab)
  Esc   — exit hints / close this
  ?     — show/hide this cheat sheet
`;
    document.body.appendChild(state.helpEl);
}

function hideHelp(): void {
    state.helpEl?.remove();
    state.helpEl = null;
}

function ensureOverlay(): HTMLElement {
    if (state.hintOverlay) return state.hintOverlay;
    const el = document.createElement("div");
    el.style.cssText = `
    position: fixed; inset: 0;
    pointer-events: none;
    z-index: 2147483646;
    font: 12px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;
  `;
    document.body.appendChild(el);
    state.hintOverlay = el;
    return el;
}

function inViewport(el: HTMLElement): boolean {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 &&
        r.top < innerHeight && r.left < innerWidth;
}

function collectClickable(): HTMLElement[] {
    return Array.from(document.querySelectorAll<HTMLElement>(CFG.linkSelector))
        .filter(el => inViewport(el))
        .slice(0, CFG.maxHints);
}

function computeHints(count: number): string[] {
    const chars = CFG.hintChars;
    const base = chars.length;
    const labels: string[] = [];
    const width = Math.ceil(Math.log(count) / Math.log(base)) || 1;
    for (let i = 0; i < count; i++) {
        let x = i;
        let s = "";
        for (let k = 0; k < width; k++) {
            s = chars[x % base] + s;
            x = Math.floor(x / base);
        }
        labels.push(s);
    }
    return labels;
}

function enterHints(openInNewTab: boolean): void {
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

function exitHints(): void {
    state.hintMode = false;
    state.hintNewTab = false;
    state.inputBuffer = "";
    state.hintMap.clear();
    state.hintOverlay?.remove();
    state.hintOverlay = null;
}

function applyInput(ch: string): void {
    state.inputBuffer += ch;
    Array.from(state.hintOverlay?.children || []).forEach((node) => {
        const span = node as HTMLSpanElement;
        const label = span.textContent || "";
        span.style.opacity = label.startsWith(state.inputBuffer) ? "1" : "0.2";
    });

    if (state.hintMap.has(state.inputBuffer)) {
        const el = state.hintMap.get(state.inputBuffer)!;
        exitHints();

        if (el.tagName?.toLowerCase() === "a") {
            const href = el.getAttribute("href");
            if (href) {
                state.hintNewTab ? window.open(href, "_blank", "noopener")
                    : location.href = href;
                return;
            }
        }
        el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    }
}

function scrollByStep(dy: number): void {
    window.scrollBy({ top: dy, left: 0, behavior: "smooth" });
}

function scrollHalfPage(sign: number): void {
    scrollByStep(Math.max(120, Math.floor(innerHeight * CFG.halfPageFactor)) * sign);
}

function toTop(): void {
    window.scrollTo({ top: 0, behavior: "smooth" });
}
function toBottom(): void {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
}

function onKeyDown(e: KeyboardEvent): void {
    if (e.defaultPrevented) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const target = e.target as HTMLElement;
    if (isEditable(target)) {
        if (e.key === "Escape") {
            if (state.hintMode) { e.preventDefault(); exitHints(); }
            else if (state.helpEl) { e.preventDefault(); hideHelp(); }
        }
        return;
    }

    if (state.hintMode) {
        if (e.key === "Escape") { e.preventDefault(); exitHints(); return; }
        const c = e.key.toLowerCase();
        if (c.length === 1 && CFG.hintChars.includes(c)) {
            e.preventDefault();
            applyInput(c);
        }
        return;
    }

    switch (e.key) {
        case "j": e.preventDefault(); scrollByStep(CFG.scrollStep); break;
        case "k": e.preventDefault(); scrollByStep(-CFG.scrollStep); break;
        case "d": e.preventDefault(); scrollHalfPage(+1); break;
        case "u": e.preventDefault(); scrollHalfPage(-1); break;
        case "g":
            if (state.lastKey === "g") { e.preventDefault(); toTop(); state.lastKey = ""; }
            else { state.lastKey = "g"; setTimeout(() => (state.lastKey = ""), 400); }
            break;
        case "G": e.preventDefault(); toBottom(); break;
        case "f": e.preventDefault(); enterHints(false); break;
        case "F": e.preventDefault(); enterHints(true); break;
        case "?":
            e.preventDefault();
            state.helpEl ? hideHelp() : showHelp();
            break;
        case "Escape":
            if (state.helpEl) { e.preventDefault(); hideHelp(); }
            break;
    }
}

export function initXim(): void {
    window.addEventListener("keydown", onKeyDown, { passive: false });
}

initXim();

