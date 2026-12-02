import { useId } from 'react';
import type { Language } from '../i18n';

/**
 * Small SVG flags for the language selector. Emoji flags (🇷🇴) are not drawn on
 * Windows (they show up as the letters "RO"), so the flags are drawn here instead.
 */
export default function Flag({ language }: { language: Language }) {
    const id = useId();

    return (
        <span className="flag" aria-hidden="true">
            {language === 'ro' && (
                <svg viewBox="0 0 3 2" preserveAspectRatio="xMidYMid slice">
                    <rect width="1" height="2" fill="#002B7F" />
                    <rect x="1" width="1" height="2" fill="#FCD116" />
                    <rect x="2" width="1" height="2" fill="#CE1126" />
                </svg>
            )}
            {language === 'da' && (
                <svg viewBox="0 0 37 28" preserveAspectRatio="xMidYMid slice">
                    <rect width="37" height="28" fill="#C8102E" />
                    <rect x="12" width="4" height="28" fill="#fff" />
                    <rect y="12" width="37" height="4" fill="#fff" />
                </svg>
            )}
            {language === 'en' && (
                <svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice">
                    <clipPath id={`${id}-diag`}>
                        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
                    </clipPath>
                    <rect width="60" height="30" fill="#012169" />
                    <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
                    <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#${id}-diag)`} stroke="#C8102E" strokeWidth="4" />
                    <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
                    <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
                </svg>
            )}
        </span>
    );
}
