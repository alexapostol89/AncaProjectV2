import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

/**
 * Renders simple formatted text: chatbot replies and the privacy policy. Supports the small
 * markdown subset [text](url) links, **bold**, "- " lists and line breaks, plus bare https URLs.
 * Built as React elements (no innerHTML); only /site paths, https and mailto links become links.
 * For the chat, the server already removes links the website doesn't have.
 */
const INLINE = /\[([^\]\n]+)\]\(([^)\s]+)\)|\*\*([^*\n]+)\*\*|(https?:\/\/[^\s)\]<>"]+)/g;
const LIST_ITEM = /^\s*[-*•]\s+/;

function ChatLink({ href, children, onNavigate }: { href: string; children: ReactNode; onNavigate?: () => void }) {
    if (href.startsWith('/')) return <Link to={href} onClick={onNavigate}>{children}</Link>;
    if (href.startsWith('https://')) return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
    if (href.startsWith('mailto:')) return <a href={href}>{children}</a>;
    return <>{children}</>;
}

function renderInline(text: string, onNavigate?: () => void): ReactNode[] {
    const parts: ReactNode[] = [];
    let last = 0;
    for (const match of text.matchAll(INLINE)) {
        const index = match.index ?? 0;
        if (index > last) parts.push(text.slice(last, index));
        const [whole, linkText, linkUrl, bold, bareUrl] = match;
        if (linkText) {
            parts.push(<ChatLink key={index} href={linkUrl} onNavigate={onNavigate}>{linkText}</ChatLink>);
        } else if (bold) {
            parts.push(<strong key={index}>{bold}</strong>);
        } else {
            // keep a sentence's final punctuation outside the link
            const url = bareUrl.replace(/[.,;:!?]+$/, '');
            parts.push(<ChatLink key={index} href={url} onNavigate={onNavigate}>{url}</ChatLink>);
            if (url.length < bareUrl.length) parts.push(bareUrl.slice(url.length));
        }
        last = index + whole.length;
    }
    if (last < text.length) parts.push(text.slice(last));
    return parts;
}

export default function RichText({ text, onNavigate }: { text: string; onNavigate?: () => void }) {
    const blocks: ReactNode[] = [];
    let list: string[] = [];

    const flushList = () => {
        if (list.length === 0) return;
        blocks.push(<ul key={`ul-${blocks.length}`}>{list.map((item, i) => <li key={i}>{renderInline(item, onNavigate)}</li>)}</ul>);
        list = [];
    };

    for (const line of text.split('\n')) {
        if (LIST_ITEM.test(line)) {
            list.push(line.replace(LIST_ITEM, ''));
            continue;
        }
        flushList();
        if (line.trim()) blocks.push(<p key={`p-${blocks.length}`}>{renderInline(line, onNavigate)}</p>);
    }
    flushList();

    return <>{blocks}</>;
}
