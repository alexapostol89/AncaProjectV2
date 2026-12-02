import { useLayoutEffect, useRef, useState } from 'react';

/** Breathing room kept between the links and the flags/login area. */
const SAFETY_MARGIN = 8;

/**
 * Decides whether the navbar shows all its links in the row or moves them into the ☰
 * dropdown (compact). It measures instead of guessing with fixed breakpoints, so the
 * login button never gets pushed off the bar, whatever the screen size, browser zoom,
 * Windows scaling, scrollbar or language.
 *
 * Every link is also rendered in a hidden measuring list (`measureRef`), so their widths
 * are known even while they are in the dropdown.
 * `contentKey` must change when the links or the login area change (role, logged in).
 */
export function useNavbarLayout(contentKey: string) {
    const navRef = useRef<HTMLElement>(null);
    const measureRef = useRef<HTMLUListElement>(null);
    const [state, setState] = useState<{ key: string; compact: boolean } | null>(null);
    /** Width of the name and of the flags/login area in the row layout (they differ in ☰ mode). */
    const rowWidths = useRef<{ key: string; brand: number; actions: number } | null>(null);

    const compact = state?.key === contentKey && state.compact;

    useLayoutEffect(() => {
        const nav = navRef.current;
        const measure = measureRef.current;
        if (!nav || !measure) return;

        const check = () => {
            const brand = nav.querySelector<HTMLElement>('.nav-brand');
            const actions = nav.querySelector<HTMLElement>('.nav-actions');
            if (!brand || !actions) return;

            if (!nav.classList.contains('navbar-compact') || rowWidths.current?.key !== contentKey) {
                rowWidths.current = { key: contentKey, brand: brand.offsetWidth, actions: actions.offsetWidth };
            }

            const navStyle = getComputedStyle(nav);
            const navGap = parseFloat(navStyle.columnGap) || 0;
            const available = nav.clientWidth
                - parseFloat(navStyle.paddingLeft) - parseFloat(navStyle.paddingRight)
                - rowWidths.current.brand - rowWidths.current.actions - 2 * navGap - SAFETY_MARGIN;

            const items = Array.from(measure.children) as HTMLElement[];
            const gap = parseFloat(getComputedStyle(measure).columnGap) || 0;
            const allLinks = items.reduce((sum, item) => sum + item.offsetWidth, 0) + gap * Math.max(items.length - 1, 0);
            const next = allLinks > available;

            setState((prev) => (prev?.key === contentKey && prev.compact === next ? prev : { key: contentKey, compact: next }));
        };

        // Fires once right away, then whenever the bar or any part of it changes size
        // (window resize, zoom, a badge appearing, web fonts finishing loading, ...).
        const observer = new ResizeObserver(check);
        observer.observe(nav);
        observer.observe(measure);
        for (const part of Array.from(nav.children)) observer.observe(part);
        document.fonts?.ready.then(check);
        return () => observer.disconnect();
    }, [contentKey]);

    return { navRef, measureRef, compact };
}
