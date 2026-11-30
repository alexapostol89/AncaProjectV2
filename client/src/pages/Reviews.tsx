import '../Css/Reviews.css';

const reviews = [
    { quote: 'Sesiunile cu tine sunt cea mai bună investiție în mine din ultimul an.', featured: true },
    { quote: 'Mi-am schimbat complet viața, mi-am salvat căsnicia și familia, am redescoperit cine sunt.', author: 'A.C.' },
    { quote: 'Pentru mine, procesul cu Anca a fost ca momentul acela în care un copil învață să meargă pe bicicletă. La început îți este teamă. Nu ai echilibru. Te uiți în jos, te îndoiești, aproape că vrei să renunți înainte să începi. Anca este acel om care ține bicicleta din spate. Nu îți controlează direcția. Nu pedalează în locul tău. Doar ține ferm, suficient cât să știi că nu vei cădea. Îți spune să te uiți înainte. Să ai încredere. La un moment dat, realizezi că pedalezi singură și ea e acolo, într-un colț, bătând din palme pentru tine ❤️. În ședințe nu am primit soluții rapide sau rețete pentru viață. Am primit ceva mult mai valoros: prezență reală, răbdare, un spațiu sigur în care am putut fi vulnerabilă, uneori dezordonată emoțional, fără să mă simt judecată. Problemele nu dispăreau peste noapte, dar nu mai păreau imposibil de dus, pentru că învățam să îmi țin singură echilibrul. Simt profundă recunoștință și admirație pentru felul în care lucrează și pentru omul care este, pentru delicatețea cu care susține, pentru claritatea cu care oglindește și pentru liniștea pe care o aduce într-un proces atât de fragil.', author: 'A.B.', featured: true },
    { quote: 'Îmi fac foarte bine interacțiunile cu tine. Mă simt mult mai stăpână pe mine și mai hotărâtă în relațiile cu ceilalți. Îmi spun punctul de vedere cu mai mult curaj, fără teama că pierd oamenii din viața mea dacă nu le fac pe plac.', author: 'Ș.C.' },
    { quote: 'Sunt atât de recunoscătoare că am ocazia să vorbesc cu tine, să fiu ghidată de tine. Pe cont propriu a fost foarte greu. Mă bucur enorm că trec prin acest proces acum și nu mai târziu, când poate ar fi fost prea târziu… chiar n-am suficiente cuvinte să-ți mulțumesc pentru asta.', author: 'A.B.' },
    { quote: 'Mulțumesc pentru tot sprijinul, empatia, răbdarea și căldura pe care le ai în fiecare interacțiune și ședință. Mulțumesc pentru că nu „trebuie”, pentru răbdarea de a mă lăsa să decid singură când să abordez conștientizările de care am nevoie și pentru ghidarea atât de subtilă, dar atât de importantă. Îmi dai curaj și încredere că pot face asta și fără ajutor, dar că este perfect în regulă să îl cer. Mulțumesc pentru fiecare gând bun și grijă.', author: 'A.V.' },
    { quote: 'Dacă ești în căutarea unui specialist cu care îți dorești să simți o conexiune pozitivă și confortabilă și care are experiența și expertiza potrivită pentru a aborda nevoile și așteptările tale, Anca este persoana pe care o cauți. Am simțit că ea are încredere în mine și astfel pot și eu să am încredere în ea. M-am simțit motivată și susținută, lucru care a contat enorm. Chiar din primele minute de la prima mea interacțiune cu Anca am simțit că sunt în siguranță, că eu și toate fricile mele ne putem relaxa pentru că ea e omul care o să mă îndrume așa cum am nevoie.' },
    { quote: 'Am explorat amintiri și experiențe din trecut care au avut un impact asupra modului în care mă raportam la mine și la lumea din jurul meu. Aceste descoperiri m-au ajutat să înțeleg mai bine motivele din spatele unor reacții emoționale și comportamentale și să identific anumite modele nesănătoase.', author: 'I.F.' },
    { quote: 'Mulțumesc din suflet pentru răbdare, înțelegere, sprijin și tot suportul emoțional oferit. Fără ghidarea ta nu aș fi reușit să îmi recâștig demnitatea și să ridic capul din pământ. Astăzi, datorită ție, pot să spun că sunt un om integru, mă accept și mă iubesc pe mine. Îți mulțumesc din suflet pentru timpul acordat, exercițiile și sfaturile date; au ajutat și încă ajută în continuare foarte mult. Recomand cu sufletul deschis ședințele cu tine și te pomenesc de fiecare dată când am ocazia, faci mult bine pe unde treci! Mulțumesc mult încă o dată!', author: 'P.M.S.' },
    { quote: 'Totodată vreau să îți mulțumesc din suflet pentru tot sprijinul, răbdarea și înțelegerea pe care mi le oferi. Fiecare ședință cu tine mă ajută să mă cunosc mai bine și să fac pași reali spre vindecare. Mă simt în siguranță și ascultată în prezența ta, iar asta înseamnă enorm pentru mine. Sunt recunoscătoare pentru empatia și profesionalismul tău și mă bucur că te am alături în acest proces.', author: 'E.L.' },
];

export default function Reviews() {
    return (
        <main className="page-content reviews-page">
            <header className="reviews-hero">
                <div className="reviews-hero-copy">
                    <span className="page-subtitle">Cuvinte care mă încurajează</span>
                    <h1>Experiența celor care au lucrat cu mine</h1>
                    <p>Fiecare parcurs este unic. Iată câteva gânduri împărtășite de oameni care mi-au oferit încrederea lor.</p>
                </div>
                <img src="/4.jpg" alt="Un spațiu cald și primitor pentru întâlniri și conversații" />
            </header>

            <section className="reviews-grid" aria-label="Recenzii de la clienți">
                {reviews.map((review, index) => (
                    <blockquote className={`review-card${review.featured ? ' review-card-featured' : ''}`} key={index}>
                        <span className="review-mark" aria-hidden="true">“</span>
                        <p>{review.quote}</p>
                        {review.author && <footer>{review.author}</footer>}
                    </blockquote>
                ))}
            </section>
        </main>
    );
}
