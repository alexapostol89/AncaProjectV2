import '../Css/Reviews.css';
import publicChatContent from '../content/publicChatContent.json';

const reviews = publicChatContent.reviews;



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
