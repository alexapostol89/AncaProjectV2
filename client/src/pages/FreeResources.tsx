import { ArrowUpRight, Headphones, HeartHandshake, ListChecks, NotebookPen, Waves } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import '../Css/FreeResources.css';
import publicChatContent from '../content/publicChatContent.json';

type ResourceText = { title: string; description: string; notice?: string };

const resourceMeta = publicChatContent.resources;

const resourceIcons: Record<string, typeof Headphones> = { Headphones, HeartHandshake, ListChecks, NotebookPen, Waves };

export default function FreeResources() {
    const { t } = useTranslation();
    const texts = t('freeResources.items', { returnObjects: true }) as ResourceText[];

    return (
        <div className="page-content free-resources-page">
            <header className="resources-header">
                <span className="page-subtitle">{t('freeResources.subtitle')}</span>
                <h1>{t('freeResources.title')}</h1>
                <p>{t('freeResources.intro')}</p>
            </header>

            <section className="resources-grid" aria-label={t('freeResources.listLabel')}>
                {resourceMeta.map(({ href, icon: iconName }, index) => {
                    const Icon = resourceIcons[iconName];
                    const { title, description, notice } = texts[index];
                    return (
                        <article className="resource-card" key={href}>
                            <div className="resource-icon"><Icon size={23} strokeWidth={1.7} /></div>
                            <h2>{title}</h2>
                            <p>{description}</p>
                            {notice && <p className="resource-notice">{t('freeResources.notice', { text: notice })}</p>}
                            <a href={href} target="_blank" rel="noopener noreferrer" className="resource-link">
                                {t('freeResources.open')} <ArrowUpRight size={17} aria-hidden="true" />
                            </a>
                        </article>
                    );
                })}
            </section>
        </div>
    );
}
