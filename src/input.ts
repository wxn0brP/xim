import { state } from "./config";
import { exitHints } from "./hints";

export function applyInput(ch: string) {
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
                state.hintNewTab ?
                    window.open(href, "_blank", "noopener") :
                    location.href = href;
                return;
            }
        }
        el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    }
}