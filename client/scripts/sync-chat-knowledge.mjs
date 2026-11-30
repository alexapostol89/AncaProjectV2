import fs from 'node:fs';
import path from 'node:path';

const localesDir = path.resolve(import.meta.dirname, '../src/locales');
const outputDir = path.resolve(import.meta.dirname, '../../server/api/WebsiteKnowledge');
const sections = ['home', 'about', 'services', 'education', 'pricing', 'contact', 'journal', 'booking', 'bookingErrors', 'footer'];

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
        'This is the complete text and factual content for the public Home, About, Services, Education, Pricing, Contact, Journal, Booking, Booking Errors, and Footer sections.',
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
    lines.push('', '[reviews: original Romanian text]');
    supplemental.reviews.forEach((review, index) => {
        lines.push(`review.${index + 1}: ${review.quote}${review.author ? ` — ${review.author}` : ''}`);
    });
    lines.push('', '[free resources: original Romanian titles and descriptions]');
    supplemental.resources.forEach((resource, index) => {
        lines.push(`resource.${index + 1}: ${resource.title} — ${resource.description} — URL: ${resource.href}${resource.notice ? ` — Notice: ${resource.notice}` : ''}`);
    });

    fs.writeFileSync(path.join(outputDir, `${language}.txt`), `${lines.join('\n')}\n`, 'utf8');
}

console.log(`Generated public website knowledge for ${['en', 'ro', 'da'].join(', ')} in ${outputDir}`);
