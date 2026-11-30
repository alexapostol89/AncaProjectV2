import { ArrowUpRight, Headphones, HeartHandshake, ListChecks, NotebookPen, Waves } from 'lucide-react';
import '../Css/FreeResources.css';
import publicChatContent from '../content/publicChatContent.json';

const resources = publicChatContent.resources;

const resourceIcons: Record<string, typeof Headphones> = { Headphones, HeartHandshake, ListChecks, NotebookPen, Waves };

export default function FreeResources() {
    return (
        <div className="page-content free-resources-page">
            <header className="resources-header">
                <span className="page-subtitle">Materiale pentru tine</span>
                <h1>Resurse gratuite</h1>
                <p>Găsești aici materiale care te pot sprijini în momentele de reflecție, relaxare și autocunoaștere.</p>
            </header>

            <section className="resources-grid" aria-label="Resurse gratuite">
                {resources.map(({ title, description, href, icon: iconName, notice }) => {
                    const Icon = resourceIcons[iconName];
                    return (
                        <article className="resource-card" key={title}>
                            <div className="resource-icon"><Icon size={23} strokeWidth={1.7} /></div>
                            <h2>{title}</h2>
                            <p>{description}</p>
                            {notice && <p className="resource-notice">Atenție: {notice}</p>}
                            <a href={href} target="_blank" rel="noopener noreferrer" className="resource-link">
                                Deschide resursa <ArrowUpRight size={17} aria-hidden="true" />
                            </a>
                        </article>
                    );
                })}
            </section>
        </div>
    );
}
