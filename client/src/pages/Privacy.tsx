import { useTranslation } from 'react-i18next';
import RichText from '../components/RichText';
import '../Css/Privacy.css';

type Section = { title: string; body: string };

/** Privacy policy (GDPR). The texts live in the locale files under "privacy". */
export default function Privacy() {
    const { t } = useTranslation();
    const sections = t('privacy.sections', { returnObjects: true }) as Section[];

    return (
        <div className="page-content privacy-page">
            <header className="page-header">
                <span className="page-subtitle">{t('privacy.subtitle')}</span>
                <h1>{t('privacy.title')}</h1>
                <p className="privacy-updated">{t('privacy.updated')}</p>
            </header>

            <article className="privacy-body">
                <p className="privacy-intro">{t('privacy.intro')}</p>
                {sections.map((section) => (
                    <section key={section.title}>
                        <h2>{section.title}</h2>
                        <RichText text={section.body} />
                    </section>
                ))}
            </article>
        </div>
    );
}
