import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MessageCircle, RotateCcw, Send, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { API_URL } from '../services/api';
import ChatMessageText from './ChatMessageText';
import '../Css/ChatWidget.css';

type Message = { role: 'user' | 'assistant'; content: string };

/** The conversation survives page reloads within the same browser tab. */
const STORAGE_KEY = 'anca-chat';
const MAX_STORED = 30;
/** The API accepts at most 8 earlier turns of up to 4000 characters each. */
const HISTORY_TURNS = 8;
const HISTORY_CHARS = 4000;

function loadMessages(): Message[] {
    try {
        const stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '[]');
        return Array.isArray(stored)
            ? stored.filter((m): m is Message => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string')
            : [];
    } catch {
        return [];
    }
}

export default function ChatWidget() {
    const { t, i18n } = useTranslation();
    const [open, setOpen] = useState(false);
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<Message[]>(loadMessages);
    const [sending, setSending] = useState(false);
    const listRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const suggestions = t('chat.suggestions', { returnObjects: true }) as string[];

    useEffect(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
    }, [messages, sending, open]);

    useEffect(() => {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_STORED)));
    }, [messages]);

    useEffect(() => {
        if (open) inputRef.current?.focus();
    }, [open]);

    /** On phones the panel covers the page, so close it when a link to a site page is followed. */
    function closeOnSmallScreens() {
        if (window.matchMedia('(max-width: 600px)').matches) setOpen(false);
    }

    async function send(text: string) {
        const content = text.trim();
        if (!content || sending) return;

        const history = messages.slice(-HISTORY_TURNS).map((m) => ({ ...m, content: m.content.slice(0, HISTORY_CHARS) }));
        setMessages((current) => [...current, { role: 'user', content }]);
        setInput('');
        setSending(true);

        try {
            const response = await fetch(`${API_URL}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: content, language: i18n.resolvedLanguage ?? 'en', history }),
            });
            if (response.status === 429) throw new Error('rate_limited');
            const data = await response.json().catch(() => null) as { reply?: string } | null;
            if (!response.ok || !data?.reply) throw new Error('chat_failed');
            setMessages((current) => [...current, { role: 'assistant', content: data.reply! }]);
        } catch (error) {
            const key = error instanceof Error && error.message === 'rate_limited' ? 'chat.rateLimited' : 'chat.error';
            setMessages((current) => [...current, { role: 'assistant', content: t(key) }]);
        } finally {
            setSending(false);
            inputRef.current?.focus();
        }
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        void send(input);
    }

    return (
        <div className="chat-widget">
            {open && <section className="chat-panel" aria-label={t('chat.title')}>
                <header className="chat-header">
                    <div><strong>{t('chat.title')}</strong><span>{t('chat.subtitle')}</span></div>
                    <div className="chat-header-actions">
                        {messages.length > 0 && (
                            <button className="chat-icon-button" type="button" onClick={() => setMessages([])} disabled={sending} aria-label={t('chat.reset')} title={t('chat.reset')}><RotateCcw size={17} /></button>
                        )}
                        <button className="chat-icon-button" type="button" onClick={() => setOpen(false)} aria-label={t('chat.close')} title={t('chat.close')}><X size={19} /></button>
                    </div>
                </header>
                <div className="chat-messages" ref={listRef} aria-live="polite">
                    <div className="chat-message assistant"><p>{t('chat.greeting')}</p></div>
                    {messages.length === 0 && (
                        <div className="chat-suggestions" role="group" aria-label={t('chat.suggestionsLabel')}>
                            {suggestions.map((question) => (
                                <button key={question} type="button" onClick={() => void send(question)}>{question}</button>
                            ))}
                        </div>
                    )}
                    {messages.map((message, index) => (
                        <div className={`chat-message ${message.role}`} key={`${index}-${message.role}`}>
                            {message.role === 'assistant'
                                ? <ChatMessageText text={message.content} onNavigate={closeOnSmallScreens} />
                                : <p>{message.content}</p>}
                        </div>
                    ))}
                    {sending && (
                        <div className="chat-message assistant chat-typing" role="status" aria-label={t('chat.thinking')}>
                            <span /><span /><span />
                        </div>
                    )}
                </div>
                <form className="chat-form" onSubmit={submit}>
                    <input ref={inputRef} value={input} onChange={(event) => setInput(event.target.value)} placeholder={t('chat.placeholder')} aria-label={t('chat.placeholder')} maxLength={1000} disabled={sending} />
                    <button type="submit" disabled={sending || !input.trim()} aria-label={t('chat.send')}><Send size={18} /></button>
                </form>
                <p className="chat-disclaimer">{t('chat.disclaimer')}</p>
            </section>}
            <button className="chat-launcher" type="button" onClick={() => setOpen((value) => !value)} aria-label={open ? t('chat.close') : t('chat.open')} aria-expanded={open}>
                {open ? <X size={23} /> : <><MessageCircle size={22} /><span>{t('chat.open')}</span></>}
            </button>
        </div>
    );
}
