import { useTranslation } from 'react-i18next';
import { languages } from '../i18n';
import type en from '../locales/en.json';

export type NavKey = `nav.${keyof typeof en.nav}`;

/**
 * A nav text that is always as wide as its longest translation, so the navbar
 * doesn't jump when the language changes. All translations sit in the same grid
 * cell; only the current one is visible, the others just reserve the space.
 */
export default function StableLabel({ k }: { k: NavKey }) {
    const { i18n } = useTranslation();
    const current = i18n.resolvedLanguage ?? 'en';

    return (
        <span className="stable-label">
            {languages.map((language) => (
                <span key={language} className={language === current ? undefined : 'stable-label-ghost'} aria-hidden={language === current ? undefined : true}>
                    {i18n.getFixedT(language)(k)}
                </span>
            ))}
        </span>
    );
}
