import fs from 'node:fs';
import path from 'node:path';

const localesDir = path.resolve(import.meta.dirname, '../src/locales');
const outputDir = path.resolve(import.meta.dirname, '../../server/api/WebsiteKnowledge');
const sections = ['home', 'about', 'services', 'education', 'pricing', 'contact', 'journal', 'booking', 'bookingErrors', 'footer', 'privacy'];

function flatten(value, prefix, lines) {
    if (typeof value === 'string') {
        lines.push(`${prefix}: ${value}`);
        return;
    }

    if (Array.isArray(value)) {
        value.forEach((item, index) => flatten(item, `${prefix}.${index}`, lines));
        return;
    }

    if (value && typeof value === 'object') {
        for (const [key, item] of Object.entries(value)) flatten(item, `${prefix}.${key}`, lines);
    }
}

const supplemental = JSON.parse(fs.readFileSync(path.join(localesDir, '../content/publicChatContent.json'), 'utf8'));
fs.mkdirSync(outputDir, { recursive: true });

for (const language of ['en', 'ro', 'da']) {
    const locale = JSON.parse(fs.readFileSync(path.join(localesDir, `${language}.json`), 'utf8'));
    const lines = [
        `Public website content (language: ${language})`,
        'This is the complete text and factual content for the public Home, About, Services, Education, Pricing, Contact, Journal, Booking, Booking Errors, Footer, and Privacy policy (GDPR) sections.',
        'Use these facts to answer the visitor. Search across all relevant sections before deciding information is missing.',
        '',
    ];

    for (const section of sections) {
        if (locale[section]) {
            lines.push(`[${section}]`);
            flatten(locale[section], section, lines);
            lines.push('');
        }
    }

    lines.push('[prices]');
    locale.pricing.plans.forEach((plan, index) => {
        const price = supplemental.prices[index];
        lines.push(`${plan.name}: ${price.amount} RON ${plan.period}. ${plan.description} ${plan.features.join(' ')}`);
    });
    lines.push('');

    lines.push('[additional public website facts]');
    supplemental.siteFacts.forEach((fact) => lines.push(`site fact: ${fact}`));
    lines.push('', '[reviews]');
    lines.push(`reviews page: ${locale.reviews.title}. ${locale.reviews.intro}`);
    supplemental.reviews.forEach((review, index) => {
        lines.push(`review.${index + 1}: ${locale.reviews.items[index]}${review.author ? ` — ${review.author}` : ''}`);
    });
    lines.push('', '[free resources]');
    lines.push(`free resources page: ${locale.freeResources.title}. ${locale.freeResources.intro}`);
    supplemental.resources.forEach((resource, index) => {
        const text = locale.freeResources.items[index];
        lines.push(`resource.${index + 1}: ${text.title} — ${text.description} — URL: ${resource.href}${text.notice ? ` — Notice: ${text.notice}` : ''}`);
    });

    fs.writeFileSync(path.join(outputDir, `${language}.txt`), `${lines.join('\n')}\n`, 'utf8');
}

console.log(`Generated public website knowledge for ${['en', 'ro', 'da'].join(', ')} in ${outputDir}`);
