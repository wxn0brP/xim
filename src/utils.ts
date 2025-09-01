import { CFG } from "./config";

export function isEditable(el: HTMLElement | null) {
    if (!el) return false;
    const tag = el.tagName?.toLowerCase();
    return el.isContentEditable || tag === "input" || tag === "textarea" || tag === "select";
}

export function inViewport(el: HTMLElement) {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 &&
        r.top < innerHeight && r.left < innerWidth;
}

export function collectClickable(): HTMLElement[] {
    return Array.from(document.querySelectorAll<HTMLElement>(CFG.linkSelector))
        .filter(el => inViewport(el))
        .slice(0, CFG.maxHints);
}

export function computeHints(count: number): string[] {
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


export function scrollByStep(dy: number) {
    window.scrollBy({ top: dy, left: 0, behavior: "smooth" });
}

export function scrollHalfPage(sign: number) {
    scrollByStep(Math.max(120, Math.floor(innerHeight * CFG.halfPageFactor)) * sign);
}

export function toTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
}

export function toBottom() {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
}
