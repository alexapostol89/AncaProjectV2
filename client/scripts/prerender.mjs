/**
 * Runs after `vite build`. The website is a single-page app: every URL is served the same empty
 * <div id="root"></div> and React fills it in the browser. Crawlers that don't run JavaScript
 * (Google's OAuth/branding review, for example) therefore saw empty pages.
 *
 * This writes the real text of the public pages Google checks into the HTML itself:
 *   dist/index.html              → /                  (what the website is for)
 *   dist/confidentialitate.html  → /confidentialitate (privacy policy)
 *   dist/spa.html                → every other route  (the untouched empty shell)
 * nginx.conf picks the right file. React replaces the static content as soon as it starts
 * (createRoot clears #root), so visitors with JavaScript see the normal app.
 *
 * The texts come from src/locales/en.json, so they always match the app.
 */
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve(import.meta.dirname, '../dist');
const en = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, '../src/locales/en.json'), 'utf8'));
const shell = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const SITE_NAME = 'Anca Alexandra Berbunschi';

if (!shell.includes('<div id="root"></div>')) {
    throw new Error('prerender: <div id="root"></div> not found in dist/index.html');
}

const escape = (text) => text
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Same small markdown subset as components/RichText.tsx: [text](url), **bold**, "- " lists, bare https URLs. */
const INLINE = /\[([^\]\n]+)\]\(([^)\s]+)\)|\*\*([^*\n]+)\*\*|(https?:\/\/[^\s)\]<>"]+)/g;
const LIST_ITEM = /^\s*[-*•]\s+/;

function link(href, text) {
    if (!/^(\/|https:\/\/|mailto:)/.test(href)) return escape(text);
    return `<a href="${escape(href)}">${escape(text)}</a>`;
}

function inline(text) {
    let html = '';
    let last = 0;
    for (const match of text.matchAll(INLINE)) {
        const [whole, linkText, linkUrl, bold, bareUrl] = match;
        html += escape(text.slice(last, match.index));
        if (linkText) html += link(linkUrl, linkText);
        else if (bold) html += `<strong>${escape(bold)}</strong>`;
        else {
            const url = bareUrl.replace(/[.,;:!?]+$/, '');
            html += link(url, url) + escape(bareUrl.slice(url.length));
        }
        last = match.index + whole.length;
    }
    return html + escape(text.slice(last));
}

function richText(text) {
    let html = '';
    let list = [];
    const flush = () => {
        if (list.length) html += `<ul>${list.map((item) => `<li>${inline(item)}</li>`).join('')}</ul>`;
        list = [];
    };
    for (const line of text.split('\n')) {
        if (LIST_ITEM.test(line)) { list.push(line.replace(LIST_ITEM, '')); continue; }
        flush();
        if (line.trim()) html += `<p>${inline(line)}</p>`;
    }
    flush();
    return html;
}

const header = `
<header style="padding:1.25rem 5%;display:flex;flex-wrap:wrap;gap:1rem 2rem;align-items:center;justify-content:space-between">
  <a href="/" style="font-weight:600;text-decoration:none;color:inherit">Ψ ${SITE_NAME} · ${escape(en.nav.tagline)}</a>
  <nav style="display:flex;flex-wrap:wrap;gap:1.25rem">
    <a href="/">${escape(en.nav.home)}</a>
    <a href="/servicii">${escape(en.nav.services)}</a>
    <a href="/preturi">${escape(en.nav.pricing)}</a>
    <a href="/contact">${escape(en.nav.contact)}</a>
    <a href="/confidentialitate">${escape(en.footer.privacy)}</a>
  </nav>
</header>`;

const footer = `
<footer style="padding:2rem 5%;text-align:center">
  <p>© ${new Date().getFullYear()} ${SITE_NAME}. ${escape(en.footer.copyright)}</p>
  <p><a href="/confidentialitate">${escape(en.footer.privacy)}</a> · <a href="mailto:psihologancaalexandra@gmail.com">psihologancaalexandra@gmail.com</a></p>
</footer>`;

const h = en.home;
const services = [
    [h.individual, h.individualDesc],
    [h.growth, h.growthDesc],
    [h.counseling, h.counselingDesc],
];

const homeBody = `
${header}
<main class="site-info" style="margin-top:2rem">
  <h1>${SITE_NAME}</h1>
  <p><strong>${escape(h.subtitle)}:</strong> ${escape(h.title)}</p>
  <p>${escape(h.lead)}</p>
  <h2>${escape(h.siteTitle)}</h2>
  <p>${escape(h.siteIntro)}</p>
  <ol>${h.siteSteps.map((step) => `<li>${escape(step)}</li>`).join('')}</ol>
  <p>${escape(h.siteGoogle)}</p>
  <h2>${escape(h.support)}</h2>
  <ul>${services.map(([title, desc]) => `<li><strong>${escape(title)}:</strong> ${escape(desc)}</li>`).join('')}</ul>
  <p><a href="/confidentialitate">${escape(h.sitePrivacy)}</a></p>
</main>
${footer}`;

const p = en.privacy;
const privacyBody = `
${header}
<main class="page-content privacy-page">
  <header class="page-header">
    <span class="page-subtitle">${escape(p.subtitle)}</span>
    <h1>${escape(p.title)} – ${SITE_NAME}</h1>
    <p class="privacy-updated">${escape(p.updated)}</p>
  </header>
  <article class="privacy-body">
    <p class="privacy-intro">${escape(p.intro)}</p>
    ${p.sections.map((s) => `<section><h2>${escape(s.title)}</h2>${richText(s.body)}</section>`).join('\n    ')}
  </article>
</main>
${footer}`;

function page(title, description, body) {
    return shell
        .replace('<html lang="ro"', '<html lang="en"')
        .replace(/<title>[^<]*<\/title>/, `<title>${escape(title)}</title>\n  <meta name="description" content="${escape(description)}" />`)
        .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

fs.writeFileSync(path.join(DIST, 'spa.html'), shell);
fs.writeFileSync(path.join(DIST, 'index.html'),
    page(`${SITE_NAME} — ${en.nav.tagline}`, h.siteIntro, homeBody));
fs.writeFileSync(path.join(DIST, 'confidentialitate.html'),
    page(`${p.title} — ${SITE_NAME}`, p.intro, privacyBody));

console.log('✔ prerendered index.html, confidentialitate.html (+ spa.html shell)');
