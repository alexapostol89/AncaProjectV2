import { useTranslation } from 'react-i18next';
import '../Css/Reviews.css';
import publicChatContent from '../content/publicChatContent.json';

const reviewMeta = publicChatContent.reviews;

export default function Reviews() {
    const { t } = useTranslation();
    const quotes = t('reviews.items', { returnObjects: true }) as string[];

    return (
        <main className="page-content reviews-page">
            <header className="reviews-hero">
                <div className="reviews-hero-copy">
                    <span className="page-subtitle">{t('reviews.subtitle')}</span>
                    <h1>{t('reviews.title')}</h1>
                    <p>{t('reviews.intro')}</p>
                </div>
                <img src="/4.jpg" alt={t('reviews.imageAlt')} />
            </header>

            <section className="reviews-grid" aria-label={t('reviews.listLabel')}>
                {reviewMeta.map((review, index) => (
                    <blockquote className={`review-card${review.featured ? ' review-card-featured' : ''}`} key={index}>
                        <span className="review-mark" aria-hidden="true">“</span>
                        <p>{quotes[index]}</p>
                        {review.author && <footer>{review.author}</footer>}
                    </blockquote>
                ))}
            </section>
        </main>
    );
}
