import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

/** Which text names each page in the browser tab. Pages not listed (e.g. Home) show only meta.title. */
const pageTitleKeys = {
    '/despre': 'nav.about',
    '/servicii': 'nav.services',
    '/preturi': 'nav.pricing',
    '/contact': 'nav.contact',
    '/jurnal': 'nav.journal',
    '/recenzii': 'nav.reviews',
    '/resurse-gratuite': 'nav.freeResources',
    '/booking': 'booking.title',
    '/profil': 'profile.title',
    '/admin/utilizatori': 'adminUsers.title',
    '/admin/programari': 'adminBookings.title',
    '/admin/calendar': 'adminCalendar.title',
    '/autentificare': 'auth.loginTitle',
    '/inregistrare': 'auth.registerTitle',
    '/confidentialitate': 'privacy.title',
} as const;

/** Keeps the browser tab title in the current language: "Reviews — Anca Alexandra Berbunschi". */
export default function PageTitle() {
    const { t, i18n } = useTranslation();
    const { pathname } = useLocation();

    useEffect(() => {
        const key = pageTitleKeys[pathname as keyof typeof pageTitleKeys] as (typeof pageTitleKeys)[keyof typeof pageTitleKeys] | undefined;
        document.title = key ? `${t(key)} — ${t('meta.name')}` : t('meta.title');
    }, [pathname, t, i18n.resolvedLanguage]);

    return null;
}
