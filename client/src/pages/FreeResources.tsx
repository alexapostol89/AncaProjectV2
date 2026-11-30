import { ArrowUpRight, Headphones, HeartHandshake, ListChecks, NotebookPen, Waves } from 'lucide-react';
import '../Css/FreeResources.css';

const resources = [
    {
        title: 'Meditație ghidată',
        description: 'Un moment de liniște și reconectare cu tine.',
        href: 'https://drive.google.com/file/d/1fWHRb2YmG-2hOW527iuHSq81N6uNj4od/view?usp=drivesdk',
        icon: Headphones,
    },
    {
        title: 'Exercițiu – credințe și imagine de sine',
        description: 'Un exercițiu de explorare a convingerilor și a felului în care te vezi.',
        href: 'https://drive.google.com/file/d/1JYRem3NIpVF4amzID7N6ajJhdy7A6kJw/view?usp=sharing',
        icon: NotebookPen,
    },
    {
        title: 'Checklist – ești într-o relație toxică?',
        description: 'Întrebări de reflecție despre relația în care te afli.',
        href: 'https://drive.google.com/file/d/1qGOBVr4l0-Esjqw3WjAw2pY5rDZYqoH-/view?usp=sharing',
        icon: ListChecks,
        notice: 'Acesta nu este un instrument de evaluare sau de diagnosticare.',
    },
    {
        title: 'Verifică dacă pot fi psihologul tău',
        description: 'Află mai multe despre potrivirea dintre nevoile tale și felul meu de lucru.',
        href: 'https://www.canva.com/design/DAGlduS_BRo/qgn7SGiXY79toTxBolK2EA/view?utlId=h7db388648b&utm_campaign=designshare&utm_content=DAGlduS_BRo&utm_medium=link2&utm_source=uniquelinks',
        icon: HeartHandshake,
    },
    {
        title: 'Verifică aici câte green flags are relația în care te afli',
        description: 'Un material pentru a reflecta la semnele sănătoase din relația ta.',
        href: 'https://docs.google.com/document/d/1FHvXqQowa5WR3qhYAUmgB0UVlDmRomJD/edit?ouid=106534623022613858945&rtpof=true&sd=true&usp=sharing',
        icon: Waves,
    },
    {
        title: 'Minighid gratuit – Primul ajutor pentru anxietate. 5 pași rapizi pentru a te simți în siguranță',
        description: 'Un minighid cu cinci pași pentru momentele în care apare anxietatea.',
        href: 'https://www.canva.com/design/DAGyYMxZyhc/tz2hyyLCId2rse3ImeRfUQ/edit?utm_campaign=designshare&utm_content=DAGyYMxZyhc&utm_medium=link&utm_source=sharebutton',
        icon: HeartHandshake,
    },
    {
        title: 'Meditație ghidată Lacul (demo pachet de meditații pentru relaxare, claritate mintală, stare de siguranță, diminuare overthinking)',
        description: 'O meditație demonstrativă pentru relaxare și claritate mintală.',
        href: 'https://drive.google.com/file/d/16v6DSkHPreUG39PjxwNDNI3hs3tyZHtI/view?usp=sharing',
        icon: Headphones,
    },
];

export default function FreeResources() {
    return (
        <div className="page-content free-resources-page">
            <header className="resources-header">
                <span className="page-subtitle">Materiale pentru tine</span>
                <h1>Resurse gratuite</h1>
                <p>Găsești aici materiale care te pot sprijini în momentele de reflecție, relaxare și autocunoaștere.</p>
            </header>

            <section className="resources-grid" aria-label="Resurse gratuite">
                {resources.map(({ title, description, href, icon: Icon, notice }) => (
                    <article className="resource-card" key={title}>
                        <div className="resource-icon"><Icon size={23} strokeWidth={1.7} /></div>
                        <h2>{title}</h2>
                        <p>{description}</p>
                        {notice && <p className="resource-notice">Atenție: {notice}</p>}
                        <a href={href} target="_blank" rel="noopener noreferrer" className="resource-link">
                            Deschide resursa <ArrowUpRight size={17} aria-hidden="true" />
                        </a>
                    </article>
                ))}
            </section>
        </div>
    );
}
