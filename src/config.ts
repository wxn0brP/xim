export const CFG = {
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

export const state = {
    hintMode: false,
    hintNewTab: false,
    hintOverlay: null as HTMLElement | null,
    hintMap: new Map<string, HTMLElement>(),
    inputBuffer: "",
    helpEl: null as HTMLElement | null,
    lastKey: ""
};