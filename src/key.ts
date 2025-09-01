import { state, CFG } from "./config";
import { hideHelp, showHelp } from "./help";
import { exitHints, enterHints } from "./hints";
import { applyInput } from "./input";
import { isEditable, scrollByStep, scrollHalfPage, toTop, toBottom } from "./utils";

export function onKeyDown(e: KeyboardEvent) {
    if (e.defaultPrevented) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const target = e.target as HTMLElement;
    if (isEditable(target)) {
        if (e.key === "Escape") {
            if (state.hintMode) {
                e.preventDefault();
                exitHints();
            }
            else if (state.helpEl) {
                e.preventDefault();
                hideHelp();
            }
        }
        return;
    }

    if (state.hintMode) {
        if (e.key === "Escape") {
            e.preventDefault();
            exitHints();
            return;
        }
        const c = e.key.toLowerCase();
        if (c.length === 1 && CFG.hintChars.includes(c)) {
            e.preventDefault();
            applyInput(c);
        }
        return;
    }

    console.log(e.key);

    switch (e.key) {
        case "j":
            e.preventDefault();
            scrollByStep(CFG.scrollStep);
            break;
        case "k":
            e.preventDefault();
            scrollByStep(-CFG.scrollStep);
            break;
        case "d":
            e.preventDefault();
            scrollHalfPage(+1);
            break;
        case "u":
            e.preventDefault();
            scrollHalfPage(-1);
            break;
        case "g":
            if (state.lastKey === "g") {
                e.preventDefault();
                toTop();
                state.lastKey = "";
            }
            else {
                state.lastKey = "g";
                setTimeout(() => (state.lastKey = ""), 400);
            }
            break;
        case "G":
            e.preventDefault();
            toBottom();
            break;
        case "f":
            e.preventDefault();
            enterHints(false);
            break;
        case "F":
            e.preventDefault();
            enterHints(true);
            break;
        case "?":
            e.preventDefault();
            state.helpEl ? hideHelp() : showHelp();
            break;
        case "Escape":
            if (state.helpEl) {
                e.preventDefault();
                hideHelp();
            }
            break;
    }
}