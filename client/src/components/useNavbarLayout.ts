import { useLayoutEffect, useRef, useState } from 'react';

/**
 * How the navbar shows its links:
 *  - full:     every link in the row
 *  - priority: the first `visible` links in the row, the rest under a "More" button
 *  - compact:  all links in the ☰ dropdown (phones, tablets)
 */
export type NavbarLayout = { mode: 'full' | 'priority' | 'compact'; visible: number };

/** Below this many links in the row, the full ☰ menu is clearer than a "More" button. */
const MIN_VISIBLE = 3;
/** Breathing room kept between the links and the flags/login area. */
const SAFETY_MARGIN = 8;

/**
 * Measures instead of guessing with fixed breakpoints, so the login button never gets
 * pushed off the bar, whatever the screen size, browser zoom, Windows scaling,
 * scrollbar or language.
 *
 * Every link (and the More button) is also rendered in a hidden measuring list
 * (`measureRef`), so their widths are known even while they are in a dropdown.
 * `contentKey` must change when the links or the login area change (role, logged in).
 */
export function useNavbarLayout(linkCount: number, contentKey: string) {
    const navRef = useRef<HTMLElement>(null);
    const measureRef = useRef<HTMLUListElement>(null);
    const [state, setState] = useState<{ key: string; layout: NavbarLayout } | null>(null);
    /** Width of the name and of the flags/login area in the row layout (they differ in ☰ mode). */
    const rowWidths = useRef<{ key: string; brand: number; actions: number } | null>(null);

    const layout: NavbarLayout = state?.key === contentKey ? state.layout : { mode: 'full', visible: linkCount };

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
            const linkWidths = items.slice(0, linkCount).map((item) => item.offsetWidth);
            const moreWidth = items[linkCount]?.offsetWidth ?? 0;
            const gap = parseFloat(getComputedStyle(measure).columnGap) || 0;
            const allLinks = linkWidths.reduce((sum, w) => sum + w, 0) + gap * Math.max(linkCount - 1, 0);

            let next: NavbarLayout;
            if (allLinks <= available) {
                next = { mode: 'full', visible: linkCount };
            } else {
                let used = moreWidth;
                let visible = 0;
                while (visible < linkCount && used + gap + linkWidths[visible] <= available) {
                    used += gap + linkWidths[visible];
                    visible++;
                }
                next = visible >= MIN_VISIBLE ? { mode: 'priority', visible } : { mode: 'compact', visible: 0 };
            }

            setState((prev) => prev?.key === contentKey && prev.layout.mode === next.mode && prev.layout.visible === next.visible
                ? prev
                : { key: contentKey, layout: next });
        };

        // Fires once right away, then whenever the bar or any part of it changes size
        // (window resize, zoom, a badge appearing, web fonts finishing loading, ...).
        const observer = new ResizeObserver(check);
        observer.observe(nav);
        observer.observe(measure);
        for (const part of Array.from(nav.children)) observer.observe(part);
        document.fonts?.ready.then(check);
        return () => observer.disconnect();
    }, [contentKey, linkCount]);

    return { navRef, measureRef, layout };
}
