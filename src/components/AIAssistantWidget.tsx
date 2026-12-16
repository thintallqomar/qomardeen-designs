import { useState, useRef, useEffect, useCallback, memo, lazy, Suspense } from 'react';
import {
  X, Volume2, VolumeX, Mic, MicOff, Loader2, ArrowUp, Square, FileText, Check, XCircle,
  MessagesSquare, Plus, Trash2, ArrowLeft, Brain, Copy, Hand,
  Sparkles, Briefcase, CalendarCheck, Code2, PenLine, ListChecks, Compass, ArrowUpRight,
} from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { useAtlasHistory } from '@/hooks/useAtlasHistory';
import IconTooltip from '@/components/IconTooltip';
import AtlasOrb, { type OrbState, pulseAtlasOrb } from '@/components/atlas/AtlasOrb';
import { createAtlasVoice, type AtlasVoice } from '@/components/atlas/atlasVoice';
import AtlasIntroCard, { type IntroDetails } from '@/components/atlas/AtlasIntroCard';
import * as store from '@/lib/atlasStore';
import type { AtlasChatMessage } from '@/lib/atlasStore';
import { invokeFunction } from '@/lib/invokeFunction';
import { useAtlasConfig } from '@/hooks/useSiteSettings';

/** Other parts of the app (e.g. /admin/atlas) can open Atlas on a saved conversation. */
export const ATLAS_OPEN_EVENT = 'atlas:open-thread';
export const openAtlasThread = (threadId: string | null) =>
  window.dispatchEvent(new CustomEvent(ATLAS_OPEN_EVENT, { detail: { threadId } }));

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

type Message = AtlasChatMessage;
type View = 'chat' | 'chats' | 'memory';
type BlogDraft = { title: string; excerpt: string; content: string; category: string; tags: string[]; readTime: string };

// The Markdown renderer only downloads once a reply is shown, not with every page.
const ReactMarkdown = lazy(() => import('react-markdown'));

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-chat`;

const VISITOR_PROMPTS = [
  'What kind of designer is Qomardeen?',
  'Walk me through the WalPay case study',
  'Is he available, and for what roles?',
  'How was this website built?',
];
const ADMIN_PROMPTS = [
  'What do visitors usually need to know first?',
  'Summarise my case studies in one line each',
  'Write a blog post',
];
const VISITOR_ICONS = [Sparkles, Briefcase, CalendarCheck, Code2];
const ADMIN_ICONS = [Compass, ListChecks, PenLine];

/* ── commands Atlas can put in a reply ─────────────────────────────── */
const NAV_RE = /\[\[NAVIGATE:(\/[^\]]*)\]\]/g;
const REMEMBER_RE = /\[\[REMEMBER:([^\]]*)\]\]/g;
const SAFE_PATH = /^\/(?:[A-Za-z0-9][A-Za-z0-9_\-/]*)?(?:[?#][A-Za-z0-9_\-=&%./]*)?$/;

/** Text to show: no commands, and no half-typed "[[..." while streaming. */
const visibleText = (content: string) =>
  content
    .replace(NAV_RE, '')
    .replace(REMEMBER_RE, '')
    .replace(/\[\[BLOG_POST\]\][\s\S]*?\[\[\/BLOG_POST\]\]/g, '')
    .replace(/\[\[PUBLISH_BLOG\]\]/g, '')
    .replace(/\[\[[^\]]*$/, '')
    .trim();

const navLinks = (content: string) =>
  [...new Set([...content.matchAll(NAV_RE)].map(m => m[1]))].filter(p => SAFE_PATH.test(p)).slice(0, 2);
const rememberedFacts = (content: string) =>
  [...content.matchAll(REMEMBER_RE)].map(m => m[1].trim()).filter(Boolean).slice(0, 1);

/** Human names for the pages Atlas links to. */
const pageName = (path: string) => {
  const known: Record<string, string> = {
    '/': 'Home', '/projects': 'All projects', '/projects/uptime': 'UpTime case study',
    '/projects/walpay': 'WalPay case study', '/projects/portfolio': 'Portfolio case study', '/projects/trakam': 'Trakam case study', '/projects/gtbank': 'GTBank redesign case study', '/projects/westeros-trivia': 'Westeros Trivia case study', '/projects/fragrance': 'Leafie case study', '/projects/wellness': 'Unwind case study',
    '/hire': 'Hire page', '/hire#contact': 'Contact Qomardeen', '/about': 'About Qomardeen',
    '/explore': 'Explore', '/explore/articles': 'Articles', '/explore/thinking': 'Thinking',
    '/explore/architecture': 'Architecture',
  };
  if (known[path]) return known[path];
  const last = path.split(/[/#?]/).filter(Boolean).pop() ?? '';
  return last.replace(/-/g, ' ').replace(/^\w/, c => c.toUpperCase()) || 'Open page';
};

function parseBlogPost(content: string): BlogDraft | null {
  const m = content.match(/\[\[BLOG_POST\]\]([\s\S]*?)\[\[\/BLOG_POST\]\]/);
  if (!m) return null;
  try { return JSON.parse(m[1].trim()); } catch { return null; }
}

async function streamChat({ messages, memory, onDelta, onDone, signal }: {
  messages: { role: 'user' | 'assistant'; content: string }[];
  memory: string[];
  onDelta: (text: string) => void;
  onDone: () => void;
  signal?: AbortSignal;
}) {
  // Admin capabilities are decided server-side from the session token.
  const { data: { session } } = await supabase.auth.getSession();
  const resp = await fetch(CHAT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session?.access_token ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
    },
    body: JSON.stringify({ messages, memory }),
    signal,
  });
  if (!resp.ok || !resp.body) {
    const err = await resp.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to connect');
  }
  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  const handle = (line: string): boolean => {
    if (line.endsWith('\r')) line = line.slice(0, -1);
    if (!line.startsWith('data: ')) return false;
    const json = line.slice(6).trim();
    if (json === '[DONE]') return true;
    try {
      const c = JSON.parse(json).choices?.[0]?.delta?.content as string | undefined;
      if (c) onDelta(c);
    } catch { /* partial line, ignore */ }
    return false;
  };
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let i: number;
    let finished = false;
    while ((i = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, i);
      buffer = buffer.slice(i + 1);
      if (handle(line)) { finished = true; break; }
    }
    if (finished) break;
  }
  if (buffer.trim()) buffer.split('\n').forEach(handle);
  onDone();
}

/** While an answer streams in, each new word surfaces out of a soft blur. */
const StreamingText = ({ text }: { text: string }) => (
  <div className="whitespace-pre-wrap break-words text-[15px] leading-[1.65] text-foreground/90">
    {text.split(/(\s+)/).map((part, i) => (/^\s*$/.test(part) ? part : <span key={i} className="atlas-word">{part}</span>))}
  </div>
);

/* ── one message ───────────────────────────────────────────────────── */
const MessageRow = memo(({
  msg, streaming, onOpen, onForget,
}: { msg: Message; streaming: boolean; onOpen: (path: string) => void; onForget: (fact: string) => void }) => {
  const [copied, setCopied] = useState(false);
  if (msg.role === 'user') {
    return (
      <div className="flex justify-end">
        <p className="atlas-user-bubble max-w-[85%] whitespace-pre-wrap break-words rounded-[22px] rounded-br-[8px] px-4 py-2.5 text-[15px] leading-relaxed">
          {msg.content}
        </p>
      </div>
    );
  }
  const text = visibleText(msg.content);
  const links = streaming ? [] : navLinks(msg.content);
  return (
    <div className="group">
      {streaming ? (
        <StreamingText text={text} />
      ) : (
        <div className="atlas-answer prose prose-sm max-w-none break-words text-[15px] leading-[1.65] text-foreground/90 dark:prose-invert [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_p]:my-2 [&_ul]:my-2 [&_ol]:my-2 [&_li]:my-0.5 [&_h3]:mt-4 [&_h3]:mb-1 [&_h3]:text-[15px] [&_strong]:text-foreground [&_a]:text-primary">
          <Suspense fallback={<div className="whitespace-pre-wrap">{text}</div>}><ReactMarkdown>{text}</ReactMarkdown></Suspense>
        </div>
      )}
      {links.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {links.map(p => (
            <button
              key={p}
              type="button"
              onClick={() => onOpen(p)}
              className="atlas-link group/link inline-flex min-h-[40px] items-center gap-2 rounded-full pl-4 pr-3 text-sm font-medium text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Open {pageName(p)}
              <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 group-hover/link:text-foreground" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
      {msg.remembered && msg.remembered.length > 0 && (
        <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
          <Brain className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Remembered: {msg.remembered.join('; ')}.{' '}
            <button type="button" onClick={() => msg.remembered!.forEach(onForget)} className="underline underline-offset-2 hover:text-foreground">
              Forget
            </button>
          </span>
        </p>
      )}
      {!streaming && text && (
        <div className="mt-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity">
          <IconTooltip label={copied ? 'Copied' : 'Copy'} side="bottom">
            <button
              type="button"
              aria-label="Copy answer"
              onClick={() => { void navigator.clipboard?.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
              className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </IconTooltip>
        </div>
      )}
    </div>
  );
});
MessageRow.displayName = 'MessageRow';

const HeaderButton = ({ label, onClick, active, children }: { label: string; onClick: () => void; active?: boolean; children: React.ReactNode }) => (
  <IconTooltip label={label} side="bottom">
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={`grid h-10 w-10 place-items-center rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        active ? 'bg-foreground/[0.07] text-foreground' : 'text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground'
      }`}
    >
      {children}
    </button>
  </IconTooltip>
);

/* ── the assistant ─────────────────────────────────────────────────── */
const AIAssistantWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<View>('chat');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  // Spoken answers are on unless the visitor turned them off on this device.
  const [voiceEnabled, setVoiceEnabled] = useState(() => {
    try { return localStorage.getItem('atlas-voice') !== 'off'; } catch { return true; }
  });
  const voiceOnRef = useRef(voiceEnabled);
  voiceOnRef.current = voiceEnabled;
  const [isListening, setIsListening] = useState(false);
  const [pendingBlogDraft, setPendingBlogDraft] = useState<BlogDraft | null>(null);
  const [blogPublishing, setBlogPublishing] = useState(false);
  const [chats, setChats] = useState(store.loadChats);
  const [memory, setMemory] = useState(store.loadMemory);
  const [memoryOn, setMemoryOn] = useState(store.memoryEnabled);
  const [chatId, setChatId] = useState<string | null>(null);
  const [nudge, setNudge] = useState(false);
  // Phones (under 640px wide) don't get the floating Ask Atlas button or its greeting; tablets and desktops do.
  const phoneQuery = '(max-width: 639px)';
  const [isPhone, setIsPhone] = useState(() => typeof window !== 'undefined' && window.matchMedia(phoneQuery).matches);
  useEffect(() => {
    const mq = window.matchMedia(phoneQuery);
    const on = () => setIsPhone(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const [introOpen, setIntroOpen] = useState(false);
  const [introBusy, setIntroBusy] = useState(false);
  const [introError, setIntroError] = useState('');
  const [introduced, setIntroduced] = useState(store.hasIntroduced);
  const panelRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const voiceRef = useRef<AtlasVoice | null>(null);
  const voice = () => (voiceRef.current ??= createAtlasVoice(setIsSpeaking));
  const recognitionRef = useRef<any>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const requestRef = useRef<AbortController | null>(null);
  const sendingRef = useRef(false);
  const sendRef = useRef<((text: string) => void) | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const { isAdmin } = useAdminAuth();
  const atlasConfig = useAtlasConfig();
  // Switched off in Admin › Site: hidden from visitors, still available inside the admin.
  const hiddenForVisitors = !atlasConfig.enabled && !location.pathname.startsWith('/admin');
  const prompts = isAdmin ? ADMIN_PROMPTS : VISITOR_PROMPTS;
  const promptIcons = isAdmin ? ADMIN_ICONS : VISITOR_ICONS;
  // "Hi Ada, let's get into it": the first name from Atlas's memory, Qomardeen in the admin, else "there".
  const rememberedName = memory.map(m => /^Name is (.+)$/i.exec(m.text)?.[1]).find(Boolean)?.trim().split(/\s+/)[0];
  const greetName = isAdmin ? 'Qomardeen' : (memoryOn && rememberedName) || 'there';
  const orbState: OrbState = isSpeaking ? 'speaking' : isLoading ? 'thinking' : isListening ? 'listening' : 'idle';

  // Admins keep their conversations in the cloud (across devices); visitors keep theirs on this device.
  const history = useAtlasHistory(isAdmin);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const restoredRef = useRef(false);

  const stopRequest = () => {
    requestRef.current?.abort();
    requestRef.current = null;
    sendingRef.current = false;
    setIsLoading(false);
  };

  const openThread = useCallback(async (threadId: string | null) => {
    stopRequest();
    setPendingBlogDraft(null);
    setView('chat');
    setActiveThreadId(threadId);
    history.rememberThread(threadId);
    if (!threadId) { setMessages([]); return; }
    setHistoryLoading(true);
    setMessages(await history.loadMessages(threadId));
    setHistoryLoading(false);
  }, [history]);

  const openLocalChat = useCallback((id: string | null) => {
    stopRequest();
    setView('chat');
    setChatId(id);
    store.setActiveChatId(id);
    setMessages(id ? store.loadChats().find(c => c.id === id)?.messages ?? [] : []);
  }, []);

  const newChat = () => (isAdmin ? void openThread(null) : openLocalChat(null));

  // When Atlas first opens, continue the last conversation.
  useEffect(() => {
    if (!isOpen || restoredRef.current) return;
    restoredRef.current = true;
    if (messages.length) return;
    if (isAdmin) {
      const last = history.lastThreadId();
      if (last) void openThread(last);
    } else {
      const last = store.activeChatId();
      if (last && store.loadChats().some(c => c.id === last)) openLocalChat(last);
    }
  }, [isOpen, isAdmin, history, openThread, openLocalChat, messages.length]);

  useEffect(() => {
    if (!isAdmin) { setActiveThreadId(null); restoredRef.current = false; }
  }, [isAdmin]);

  // Visitors: save the conversation on this device whenever it settles.
  useEffect(() => {
    if (isAdmin || isLoading || messages.length === 0) return;
    const saved = chatId ? store.loadChats().find(c => c.id === chatId) : undefined;
    const latestMessage = messages[messages.length - 1];
    const latestSavedMessage = saved?.messages[saved.messages.length - 1];
    // Just reopening a chat shouldn't bump it to the top of the list.
    if (saved && saved.messages.length === messages.length && latestSavedMessage?.content === latestMessage?.content
      && JSON.stringify(latestSavedMessage?.remembered ?? []) === JSON.stringify(latestMessage?.remembered ?? [])) return;
    const id = chatId ?? store.newId();
    if (!chatId) { setChatId(id); store.setActiveChatId(id); }
    const firstUser = messages.find(m => m.role === 'user')?.content ?? 'New chat';
    store.saveChat({ id, title: store.chatTitle(firstUser), updatedAt: Date.now(), messages });
    setChats(store.loadChats());
  }, [messages, isLoading, isAdmin, chatId]);

  // The admin history page can open a specific conversation here.
  useEffect(() => {
    const handler = (e: Event) => {
      const id = (e as CustomEvent<{ threadId: string | null }>).detail?.threadId ?? null;
      setIsOpen(true);
      restoredRef.current = true;
      void openThread(id);
    };
    window.addEventListener(ATLAS_OPEN_EVENT, handler);
    return () => window.removeEventListener(ATLAS_OPEN_EVENT, handler);
  }, [openThread]);

  // The hero's "Ask Atlas" chips open Atlas with a question (in a fresh chat).
  useEffect(() => {
    (window as unknown as { __atlasReady?: boolean }).__atlasReady = true;
    const ask = (e: Event) => {
      const prompt = (e as CustomEvent<{ prompt?: string }>).detail?.prompt;
      if (!prompt) return;
      restoredRef.current = true;
      setIsOpen(true);
      setView('chat');
      setTimeout(() => sendRef.current?.(prompt), 60);
    };
    window.addEventListener('atlas:ask', ask);
    return () => {
      window.removeEventListener('atlas:ask', ask);
      (window as unknown as { __atlasReady?: boolean }).__atlasReady = false;
    };
  }, []);

  // The greeting: ~10s into a visit, once per visit, never after an introduction or in the admin.
  useEffect(() => {
    if (isPhone || hiddenForVisitors || isAdmin || location.pathname.startsWith('/admin') || !store.shouldGreet()) return;
    const id = setTimeout(() => {
      if (!store.shouldGreet()) return;
      store.markGreeted();
      setNudge(true);
    }, 10000);
    return () => clearTimeout(id);
  }, [isPhone, hiddenForVisitors, isAdmin, location.pathname]);
  useEffect(() => { if (isOpen || isPhone) setNudge(false); }, [isOpen, isPhone]);

  const startIntro = () => {
    setNudge(false);
    setIsOpen(true);
    restoredRef.current = true;
    if (!isAdmin && messages.length) openLocalChat(null);
    setView('chat');
    setIntroError('');
    setIntroOpen(true);
  };
  const dismissNudge = () => { setNudge(false); store.dismissGreeting(); };

  const sendIntro = async (d: IntroDetails) => {
    setIntroBusy(true);
    setIntroError('');
    const name = d.name.trim();
    try {
      await invokeFunction('submit-inquiry', {
        kind: 'atlas-intro', name, company: d.role.trim(), projectType: d.reason, email: d.email.trim(), message: d.note.trim(),
      });
      store.markIntroduced();
      setIntroduced(true);
      setIntroOpen(false);
      const first = name.split(/\s+/)[0];
      const next: Record<string, string> = {
        Hiring: "If you're hiring, his WalPay case study and the Hire page are the best places to start.\n\n[[NAVIGATE:/projects/walpay]]\n[[NAVIGATE:/hire]]",
        'A project': 'The Hire page shows how he works on projects and how to book a call.\n\n[[NAVIGATE:/hire]]',
        'Just looking': 'If you want the quick tour, the case study about this very site is a good start.\n\n[[NAVIGATE:/projects/portfolio]]',
      };
      const facts = memoryOn
        ? store.remember([`Name is ${name}`, ...(d.role.trim() ? [`Works as: ${d.role.trim()}`] : []), ...(d.reason ? [`Visiting for: ${d.reason}`] : [])])
        : [];
      if (facts.length) setMemory(store.loadMemory());
      const why: Record<string, string> = {
        Hiring: "I'm hiring.", 'A project': 'I have a project in mind.', 'Just looking': 'Just having a look around.', 'Something else': '',
      };
      const said = `Hi, I'm ${name}${d.role.trim() ? `, ${d.role.trim().replace(/[.\s]+$/, '')}` : ''}. ${why[d.reason] ?? ''}`.trim();
      setMessages(prev => [
        ...prev,
        { role: 'user', content: said },
        {
          role: 'assistant',
          content: `Lovely to meet you, ${first}. I've let Qomardeen know you stopped by${d.email.trim() ? ", and he'll reply by email" : ''}. He'll appreciate it.\n\n${next[d.reason] ?? 'What would you like to know first?'}`,
          ...(facts.length ? { remembered: facts } : {}),
        },
      ]);
    } catch (e) {
      setIntroError(e instanceof Error ? e.message : "That didn't go through. Try again.");
    } finally {
      setIntroBusy(false);
    }
  };

  const stopSpeaking = useCallback(() => { voiceRef.current?.stop(); }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    stopSpeaking();
    setTimeout(() => launcherRef.current?.focus(), 0);
  }, [stopSpeaking]);

  // Close on outside click (desktop) and on Escape.
  useEffect(() => {
    if (!isOpen) return;
    const onDown = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [isOpen, close]);

  /* ── Close after inactivity ────────────────────────────────────────────────────────────
   * Counts from the visitor's last tap, scroll, key or pointer move inside Atlas. Paused while
   * Atlas is answering, speaking or listening, while something is typed, during the intro or a
   * blog draft, and while the tab is in the background. A fresh answer adds reading time
   * (about 4 words a second). The last 5 seconds show a countdown with a "Keep open" button.
   */
  const [closingIn, setClosingIn] = useState<number | null>(null);
  const lastActivityRef = useRef(Date.now());
  const busyRef = useRef(false);
  const limitRef = useRef(0);
  busyRef.current = isLoading || isSpeaking || isListening || introBusy || blogPublishing || !!pendingBlogDraft || input.trim().length > 0;
  {
    const last = [...messages].reverse().find(m => m.role === 'assistant');
    const words = last ? last.content.split(/\s+/).filter(Boolean).length : 0;
    limitRef.current = atlasConfig.idleSeconds * 1000 + Math.min(60_000, (words / 4) * 1000);
  }
  const keepOpen = useCallback(() => { lastActivityRef.current = Date.now(); setClosingIn(null); }, []);
  // A new message counts as activity, so the reading time starts when the answer lands.
  useEffect(() => { keepOpen(); }, [messages.length, isLoading, keepOpen]);
  useEffect(() => {
    if (!isOpen || !atlasConfig.idleSeconds) { setClosingIn(null); return; }
    keepOpen();
    const panel = panelRef.current;
    const events = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'focusin', 'input'] as const;
    events.forEach(e => panel?.addEventListener(e, keepOpen, { passive: true }));
    panel?.addEventListener('scroll', keepOpen, { capture: true, passive: true });
    const id = window.setInterval(() => {
      if (busyRef.current || document.hidden) { keepOpen(); return; }
      const left = limitRef.current - (Date.now() - lastActivityRef.current);
      if (left <= 0) { setClosingIn(null); close(); return; }
      setClosingIn(left <= 5000 ? Math.ceil(left / 1000) : null);
    }, 250);
    return () => {
      window.clearInterval(id);
      events.forEach(e => panel?.removeEventListener(e, keepOpen));
      panel?.removeEventListener('scroll', keepOpen, { capture: true });
    };
  }, [isOpen, atlasConfig.idleSeconds, close, keepOpen]);

  // Phones: Atlas fills the screen, so the page behind shouldn't scroll.
  useEffect(() => {
    if (!isOpen || !window.matchMedia('(max-width: 639px)').matches) return;
    const html = document.documentElement;
    const prev = [document.body.style.overflow, html.style.overflow];
    document.body.style.overflow = 'hidden';
    html.style.overflow = 'hidden';
    return () => { [document.body.style.overflow, html.style.overflow] = prev; };
  }, [isOpen]);

  /* Phones: the panel covers exactly the part of the screen you can see. When the keyboard opens, iPhones slide
     the page up under the browser's address bar; following the visible area keeps the header in view and the
     message box just above the keyboard. */
  useEffect(() => {
    const vv = window.visualViewport;
    if (!isOpen || !vv) return;
    const mq = window.matchMedia('(max-width: 639px)');
    let raf = 0;
    const fit = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = panelRef.current;
        if (!el) return;
        if (!mq.matches) { el.style.top = ''; el.style.height = ''; return; }
        el.style.top = `${Math.max(0, vv.offsetTop)}px`;
        el.style.height = `${vv.height}px`;
      });
    };
    fit();
    vv.addEventListener('resize', fit);
    vv.addEventListener('scroll', fit);
    mq.addEventListener('change', fit);
    return () => {
      cancelAnimationFrame(raf);
      vv.removeEventListener('resize', fit);
      vv.removeEventListener('scroll', fit);
      mq.removeEventListener('change', fit);
    };
  }, [isOpen]);

  // Focus the message box on open (not on touch screens, where it would pop the keyboard over the suggestions).
  useEffect(() => {
    if (isOpen && view === 'chat' && window.matchMedia('(pointer: fine)').matches) {
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen, view]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, isLoading, view]);

  useEffect(() => () => {
    requestRef.current?.abort();
    recognitionRef.current?.stop();
    voiceRef.current?.stop();
  }, []);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  const openPage = (path: string) => {
    const lang = location.pathname.match(/^\/(en|ar|de|es|fr|ha|ig|pcm|pt|ru|yo)(?:\/|$)/)?.[1] ?? 'en';
    navigate(path === '/' ? `/${lang}` : `/${lang}${path}`);
    if (window.matchMedia('(max-width: 639px)').matches) close();
  };

  const forgetFact = (fact: string) => {
    store.forget(fact);
    setMemory(store.loadMemory());
    setMessages(prev => prev.map(m => (m.remembered?.includes(fact) ? { ...m, remembered: m.remembered.filter(f => f !== fact) } : m)));
  };

  const speechSupported = typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  const toggleListening = () => {
    if (isListening) { recognitionRef.current?.stop(); setIsListening(false); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const recognition = new SR();
    recognition.lang = document.documentElement.lang || 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event: any) => { setInput(event.results[0][0].transcript); setIsListening(false); };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const send = async (text: string) => {
    if (!text.trim() || sendingRef.current) return;
    sendingRef.current = true;
    const userMsg: Message = { role: 'user', content: text.trim() };
    const before = messages;
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    setView('chat');
    // Still inside the tap: get the voice ready, so this answer can be spoken on phones too.
    const speak = voiceOnRef.current;
    if (speak) { voice().begin(); voice().unlock(); } else stopSpeaking();

    let soFar = '';
    let flushTimer: ReturnType<typeof setTimeout> | null = null;
    const controller = new AbortController();
    requestRef.current?.abort();
    requestRef.current = controller;

    const flush = (extra?: Partial<Message>) => {
      flushTimer = null;
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role === 'assistant') return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: soFar, ...extra } : m));
        return [...prev, { role: 'assistant', content: soFar, ...extra }];
      });
    };
    // At most ~20 screen updates a second while the answer streams in.
    // Each finished sentence is spoken as soon as it is on screen.
    const onDelta = (chunk: string) => {
      soFar += chunk;
      if (!flushTimer) flushTimer = setTimeout(() => flush(), 50);
      if (speak && voiceOnRef.current) voice().update(visibleText(soFar));
    };

    // Admins' chats are saved to their account alongside the answer, never before it, so Atlas starts thinking at once.
    const threadReady: Promise<string | null> = !isAdmin ? Promise.resolve(null) : (async () => {
      let id = activeThreadId;
      if (!id) {
        id = await history.createThread(userMsg.content.slice(0, 60));
        if (id) { setActiveThreadId(id); history.rememberThread(id); }
      }
      if (id) await history.appendMessage(id, userMsg);
      return id;
    })().catch(() => null);

    // Send the recent conversation (without memory commands) plus what the visitor let Atlas remember.
    const outgoing = [...before, userMsg].slice(-20).map(m => ({ role: m.role, content: m.content.replace(REMEMBER_RE, '').slice(0, 4000) }));
    const memoryForRequest = memoryOn ? store.loadMemory().map(m => m.text) : [];

    try {
      await streamChat({
        messages: outgoing,
        memory: memoryForRequest,
        onDelta,
        signal: controller.signal,
        onDone: () => {
          if (flushTimer) clearTimeout(flushTimer);
          const facts = memoryOn ? store.remember(rememberedFacts(soFar)) : [];
          if (facts.length) setMemory(store.loadMemory());
          flush(facts.length ? { remembered: facts } : undefined);
          sendingRef.current = false;
          requestRef.current = null;
          setIsLoading(false);
          if (isAdmin && soFar) void threadReady.then(id => { if (id) void history.appendMessage(id, { role: 'assistant', content: soFar }); });
          const draft = parseBlogPost(soFar);
          if (draft) setPendingBlogDraft(draft);
          if (soFar.includes('[[PUBLISH_BLOG]]')) void handlePublishBlog();
          if (speak && voiceOnRef.current) voice().finish(visibleText(soFar));
        },
      });
    } catch (e) {
      if (flushTimer) clearTimeout(flushTimer);
      sendingRef.current = false;
      requestRef.current = null;
      if (controller.signal.aborted) { if (soFar) flush(); return; }
      console.error(e);
      stopSpeaking();
      setIsLoading(false);
      // The server's own wording when it knows why (rate limit, AI busy, not set up); otherwise a connection hint.
      const msg = e instanceof Error && /quickly|rate|busy|set up|contact form/i.test(e.message)
        ? e.message
        : "I couldn't reach my answers just now. Check your connection and send that again.";
      setMessages(prev => [...prev, { role: 'assistant', content: msg }]);
    }
  };
  sendRef.current = send;

  const handlePublishBlog = async () => {
    if (!pendingBlogDraft) return;
    setBlogPublishing(true);
    try {
      const slug = pendingBlogDraft.title.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').slice(0, 80);
      const { data, error } = await supabase
        .from('ai_blog_posts')
        .insert({
          slug, title: pendingBlogDraft.title, excerpt: pendingBlogDraft.excerpt, content: pendingBlogDraft.content,
          category: pendingBlogDraft.category, tags: pendingBlogDraft.tags, read_time: pendingBlogDraft.readTime, status: 'draft',
        })
        .select()
        .single();
      if (error) throw error;
      const { error: pubError } = await supabase
        .from('ai_blog_posts')
        .update({ status: 'published', published_at: new Date().toISOString() })
        .eq('id', data.id);
      if (pubError) throw pubError;
      setMessages(prev => [...prev, { role: 'assistant', content: `Published **"${pendingBlogDraft.title}"**. You'll find it on the blog page.` }]);
      setPendingBlogDraft(null);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: `The post wasn't published: ${e instanceof Error ? e.message : 'unknown error'}. Try again.` }]);
    } finally {
      setBlogPublishing(false);
    }
  };

  const toggleMemory = () => {
    const next = !memoryOn;
    setMemoryOn(next);
    store.setMemoryEnabled(next);
  };

  const showSuggestions = view === 'chat' && messages.length === 0 && !historyLoading && !introOpen;
  const headerOrb = view === 'chat' && !showSuggestions;
  // One orb travels: from the launcher into the stage when Atlas opens, from the stage into the header
  // when a conversation starts, and back to the launcher on close. Off with reduced motion.
  const orbLayout = reduceMotion ? undefined : 'atlas-orb';
  const orbTravel = { type: 'spring' as const, stiffness: 170, damping: 24, mass: 0.9 };

  // The panel opens as a circle of light growing out of the launcher's orb.
  const launcherOrbRef = useRef<HTMLSpanElement>(null);
  const originRef = useRef<{ x: number; y: number } | null>(null);
  const measureOrigin = () => {
    const b = launcherOrbRef.current?.getBoundingClientRect();
    if (b && b.width) originRef.current = { x: b.left + b.width / 2, y: b.top + b.height / 2 };
  };
  const clip = (open: boolean) => {
    const vw = window.innerWidth, vh = window.innerHeight;
    const desktop = vw >= 640;
    const left = desktop ? vw - 16 - 440 : 0, top = desktop ? 72 : 0;
    const o = originRef.current ?? { x: vw - 46, y: vh - 44 };
    const at = `${Math.round(o.x - left)}px ${Math.round(o.y - top)}px`;
    return `circle(${open ? Math.ceil(Math.hypot(vw, vh) * 1.1) : 22}px at ${at})`;
  };
  const panelMotion = reduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.2 } }
    : {
      initial: { clipPath: clip(false), opacity: 0.4 },
      animate: { clipPath: clip(true), opacity: 1, transition: { clipPath: { duration: 0.7, ease: [0.65, 0, 0.2, 1] as const }, opacity: { duration: 0.25 } } },
      exit: { clipPath: clip(false), opacity: 0, transition: { clipPath: { duration: 0.45, ease: [0.5, 0, 0.75, 0] as const }, opacity: { duration: 0.2, delay: 0.25 } } },
    };
  // The empty state arrives in one sequence: greeting, then the suggestions one after another.
  const stage = {
    hidden: {},
    show: { transition: { staggerChildren: reduceMotion ? 0 : 0.055, delayChildren: reduceMotion ? 0 : 0.28 } },
  };
  const rise = reduceMotion
    ? { hidden: { opacity: 0 }, show: { opacity: 1 } }
    : {
      hidden: { opacity: 0, y: 14, filter: 'blur(6px)' },
      show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
    };

  useEffect(() => {
    if (isOpen) return;
    const id = window.setTimeout(measureOrigin, 300);
    window.addEventListener('resize', measureOrigin);
    return () => { window.clearTimeout(id); window.removeEventListener('resize', measureOrigin); };
  }, [isOpen]);

  // Launcher: tucks into just the orb while the visitor scrolls down to read, opens again on the way back up
  const [launcherTucked, setLauncherTucked] = useState(false);
  useEffect(() => {
    if (isOpen) return;
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 120) setLauncherTucked(false);
      else if (y > lastY + 6) setLauncherTucked(true);
      else if (y < lastY - 6) setLauncherTucked(false);
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isOpen]);
  // The small line under "Ask Atlas" slowly turns through things you can ask
  const launcherHints = isAdmin
    ? ['Your site assistant']
    : ['AI guide to his work', 'What kind of designer is he?', 'Walk through WalPay', 'How was this site built?'];
  const [hintIndex, setHintIndex] = useState(0);
  useEffect(() => {
    if (isOpen || reduceMotion || launcherHints.length < 2) return;
    const id = window.setInterval(() => setHintIndex((i) => (i + 1) % launcherHints.length), 3600);
    return () => window.clearInterval(id);
  }, [isOpen, reduceMotion, launcherHints.length]);
  const showLauncherLabel = !launcherTucked || nudge;

  if (hiddenForVisitors) return null;

  return (
    <>
      {/* Launcher */}
      <AnimatePresence>
        {!isOpen && !isPhone && (
          <motion.button
            ref={launcherRef}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.9, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            whileTap={reduceMotion ? undefined : { scale: 0.96 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] as const }}
            onClick={() => { measureOrigin(); if (voiceOnRef.current) voice().unlock(); setIsOpen(true); }}
            onPointerEnter={() => pulseAtlasOrb(0.5)}
            data-tucked={showLauncherLabel ? undefined : ''}
            className="atlas-launcher group fixed bottom-5 right-5 z-50 flex h-[60px] items-center rounded-full p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            aria-label="Ask Atlas, the AI guide to Qomardeen's work"
            aria-haspopup="dialog"
          >
            <span aria-hidden="true" className="atlas-launcher-sweep" />
            {nudge && !reduceMotion && (
              <span aria-hidden="true" className="atlas-call pointer-events-none absolute inset-0 rounded-full" />
            )}
            <motion.span layoutId={orbLayout} transition={orbTravel} ref={launcherOrbRef} className="atlas-launcher-orb relative grid h-11 w-11 shrink-0 place-items-center">
              <AtlasOrb size={44} state={nudge ? 'speaking' : 'idle'} follow startRes={112} />
            </motion.span>
            <AnimatePresence initial={false}>
              {showLauncherLabel && (
                <motion.span
                  key="label"
                  initial={reduceMotion ? { opacity: 0 } : { width: 0, opacity: 0 }}
                  animate={reduceMotion ? { opacity: 1 } : { width: 'auto', opacity: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { width: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] as const }}
                  className="relative block overflow-hidden"
                >
                  <span className="block whitespace-nowrap pl-3 pr-4 text-left">
                    <span className="block font-display text-[15px] font-semibold leading-tight tracking-[-0.01em]">Ask Atlas</span>
                    <span className="relative block h-4 min-w-[10.5rem] overflow-hidden text-[12px] leading-4">
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span
                          key={hintIndex}
                          initial={reduceMotion ? false : { y: 10, opacity: 0, filter: 'blur(4px)' }}
                          animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                          exit={reduceMotion ? undefined : { y: -10, opacity: 0, filter: 'blur(4px)' }}
                          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] as const }}
                          className="atlas-launcher-hint block"
                        >
                          {launcherHints[hintIndex % launcherHints.length]}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                  </span>
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Greeting: invites visitors to say hello */}
      <AnimatePresence>
        {nudge && !isOpen && (
          <motion.div
            role="dialog"
            aria-label="Atlas says hello"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96, filter: 'blur(8px)' }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] as const }}
            className="atlas-glass atlas-nudge fixed bottom-[6rem] right-5 z-50 w-[min(348px,calc(100vw-2.5rem))] rounded-[26px] p-4"
          >
            <div className="flex items-start gap-3.5">
              <AtlasOrb size={40} state="speaking" />
              <div className="min-w-0 flex-1">
                <p className="font-display text-[16px] font-semibold tracking-tight">Hi, I'm Atlas</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Qomardeen's AI guide. Ask me anything about his work and I'll take you straight to it.
                  Mind telling me who you are? I'll let him know you stopped by. He'll be glad you did.
                </p>
              </div>
              <button type="button" onClick={dismissNudge} aria-label="Close" className="-mr-1 -mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 flex flex-col gap-2 min-[380px]:flex-row">
              <button type="button" onClick={startIntro} className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-foreground px-3 text-sm font-semibold text-background min-[380px]:flex-1">
                <Hand className="h-4 w-4" aria-hidden="true" /> Introduce myself
              </button>
              <button type="button" onClick={dismissNudge} className="inline-flex h-11 items-center justify-center whitespace-nowrap rounded-full border border-border px-3.5 text-sm font-medium hover:border-foreground/40">
                Just browsing
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Panel: docked to the right on larger screens, full screen on phones */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-label="Atlas, AI guide"
            aria-modal="false"
            {...panelMotion}
            data-state={orbState}
            className="atlas-glass atlas-panel fixed inset-x-0 top-0 z-[70] isolate flex h-[100dvh] flex-col overflow-hidden sm:inset-auto sm:h-auto sm:bottom-4 sm:right-4 sm:top-[4.5rem] sm:w-[440px] sm:rounded-[32px]"
            style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
          >
            {/* Light inside the glass: a glow that answers the orb's state, a horizon behind the composer, and fine grain. */}
            <div aria-hidden="true" className="atlas-sheen pointer-events-none absolute inset-0 -z-10" />
            <div aria-hidden="true" className="atlas-aurora pointer-events-none absolute -z-10"><span /><span /></div>
            <div aria-hidden="true" className="atlas-grain pointer-events-none absolute inset-0 -z-10" />

            {/* Closes soon: thin bar along the top, and a way to keep it open */}
            {closingIn !== null && (
              <>
                <div aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 overflow-hidden">
                  <div className="atlas-countdown h-full" />
                </div>
                <div role="status" className="absolute left-1/2 top-16 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full border border-border/60 bg-background/80 py-1 pl-3.5 pr-1 text-xs shadow-lg backdrop-blur-md">
                  <span className="text-muted-foreground">Closing in <span className="tabular-nums font-medium text-foreground">{closingIn}s</span></span>
                  <button type="button" onClick={keepOpen} className="rounded-full bg-foreground px-3 py-1 font-medium text-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    Keep open
                  </button>
                </div>
              </>
            )}

            {/* Header */}
            <div className="relative flex h-[60px] items-center gap-3 px-3 sm:px-4">
              {view !== 'chat' ? (
                <HeaderButton label="Back to chat" onClick={() => setView('chat')}><ArrowLeft className="h-4 w-4" /></HeaderButton>
              ) : headerOrb ? (
                <motion.span layoutId={orbLayout} transition={orbTravel} className="grid h-10 w-10 place-items-center">
                  <AtlasOrb size={38} state={orbState} follow startRes={112} />
                </motion.span>
              ) : null}
              <div className={`min-w-0 flex-1 ${view === 'chat' && !headerOrb ? 'pl-1' : ''}`}>
                <p className="font-display text-[16px] font-semibold leading-tight tracking-tight">
                  {view === 'chats' ? 'Chats' : view === 'memory' ? 'Memory' : 'Atlas'}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 truncate pl-[3px] text-xs text-muted-foreground" aria-live="polite">
                  {view === 'chat' && <span aria-hidden="true" className="atlas-status-dot" data-state={orbState} />}
                  {view === 'chats'
                    ? isAdmin ? 'In your account' : 'On this device'
                    : view === 'memory'
                      ? 'About you'
                      : isSpeaking ? 'Speaking' : isLoading ? 'Thinking' : isListening ? 'Listening' : 'AI guide to Qomardeen'}
                </p>
              </div>
              <div className="flex items-center">
                <HeaderButton label="New chat" onClick={newChat}><Plus className="h-4 w-4" /></HeaderButton>
                <HeaderButton
                  label="Chats"
                  active={view === 'chats'}
                  onClick={() => { setView(v => (v === 'chats' ? 'chat' : 'chats')); if (isAdmin) void history.refreshThreads(); else setChats(store.loadChats()); }}
                >
                  <MessagesSquare className="h-4 w-4" />
                </HeaderButton>
                <HeaderButton label="Memory" active={view === 'memory'} onClick={() => setView(v => (v === 'memory' ? 'chat' : 'memory'))}>
                  <Brain className="h-4 w-4" />
                </HeaderButton>
                <HeaderButton
                  label={voiceEnabled ? 'Turn off spoken answers' : 'Read answers aloud'}
                  active={voiceEnabled}
                  onClick={() => {
                    const next = !voiceEnabled;
                    if (next) voice().unlock(); else stopSpeaking();
                    setVoiceEnabled(next);
                    try { localStorage.setItem('atlas-voice', next ? 'on' : 'off'); } catch { /* private mode */ }
                  }}
                >
                  {voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </HeaderButton>
                <HeaderButton label="Close Atlas" onClick={close}><X className="h-4 w-4" /></HeaderButton>
              </div>
              <div aria-hidden="true" className={`atlas-hairline absolute inset-x-4 bottom-0 h-px transition-opacity duration-500 ${showSuggestions ? 'opacity-0' : 'opacity-100'}`} />
            </div>

            {/* Chats */}
            {view === 'chats' && (
              <div className="flex-1 overflow-y-auto overscroll-contain px-2 py-2">
                {(isAdmin ? history.threads.length === 0 : chats.length === 0) && (
                  <p className="px-4 py-10 text-sm text-muted-foreground">
                    {isAdmin && history.loadingThreads ? 'Loading your chats…' : 'No chats yet. Ask Atlas something and the conversation will appear here.'}
                  </p>
                )}
                <ul>
                  {(isAdmin
                    ? history.threads.map(t => ({ id: t.id, title: t.title, at: new Date(t.updated_at).getTime() }))
                    : chats.map(c => ({ id: c.id, title: c.title, at: c.updatedAt }))
                  ).map(c => {
                    const current = isAdmin ? c.id === activeThreadId : c.id === chatId;
                    return (
                      <li key={c.id} className="group flex items-center rounded-2xl hover:bg-foreground/[0.05]">
                        <button
                          type="button"
                          onClick={() => (isAdmin ? void openThread(c.id) : openLocalChat(c.id))}
                          aria-current={current ? 'true' : undefined}
                          className="min-w-0 flex-1 rounded-2xl px-3 py-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span className={`block truncate text-sm ${current ? 'font-semibold text-foreground' : 'text-foreground/90'}`}>
                            {current && <span aria-hidden="true" className="atlas-status-dot mr-2 inline-block align-middle" data-state="idle" />}
                            {c.title}
                          </span>
                          <span className="block text-xs text-muted-foreground">{store.when(c.at)}</span>
                        </button>
                        <IconTooltip label="Delete chat" side="left">
                          <button
                            type="button"
                            aria-label={`Delete chat: ${c.title}`}
                            onClick={() => {
                              if (isAdmin) { void history.deleteThread(c.id); if (current) void openThread(null); }
                              else { store.deleteChat(c.id); setChats(store.loadChats()); if (current) openLocalChat(null); }
                            }}
                            className="mr-1 grid h-10 w-10 place-items-center rounded-xl text-muted-foreground opacity-100 hover:text-destructive sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </IconTooltip>
                      </li>
                    );
                  })}
                </ul>
                {!isAdmin && chats.length > 0 && (
                  <button
                    type="button"
                    onClick={() => { if (confirm('Delete all chats on this device?')) { store.deleteAllChats(); setChats([]); openLocalChat(null); } }}
                    className="mx-3 mt-4 mb-2 text-sm text-muted-foreground underline underline-offset-2 hover:text-destructive"
                  >
                    Delete all chats
                  </button>
                )}
              </div>
            )}

            {/* Memory */}
            {view === 'memory' && (
              <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  When you mention who you are or what you're looking for, Atlas can remember it so later answers fit you better.
                  It's kept only in this browser. Remove anything, anytime.
                </p>
                <label className="atlas-tile mt-5 flex cursor-pointer items-center justify-between gap-4 rounded-2xl px-4 py-3">
                  <span>
                    <span className="block text-sm font-medium">Let Atlas remember</span>
                    <span className="block text-xs text-muted-foreground">{memoryOn ? 'On. New details you share can be saved.' : 'Off. Nothing new is saved or used.'}</span>
                  </span>
                  <input type="checkbox" checked={memoryOn} onChange={toggleMemory} className="peer sr-only" />
                  <span aria-hidden="true" className={`relative h-6 w-11 shrink-0 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-ring ${memoryOn ? 'atlas-switch-on' : 'bg-input'}`}>
                    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-background shadow transition-transform ${memoryOn ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
                  </span>
                </label>
                <ul className="mt-5">
                  {memory.length === 0 && <li className="py-6 text-sm text-muted-foreground">Nothing remembered yet.</li>}
                  {memory.map(m => (
                    <li key={m.id} className="flex items-center gap-3 border-t border-border/60 py-3">
                      <span className="min-w-0 flex-1 text-sm">{m.text}</span>
                      <IconTooltip label="Forget this" side="left">
                        <button type="button" aria-label={`Forget: ${m.text}`} onClick={() => forgetFact(m.text)} className="grid h-10 w-10 place-items-center rounded-xl text-muted-foreground hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </IconTooltip>
                    </li>
                  ))}
                </ul>
                {memory.length > 0 && (
                  <button
                    type="button"
                    onClick={() => { store.forgetAll(); setMemory([]); setMessages(prev => prev.map(m => ({ ...m, remembered: undefined }))); }}
                    className="mt-3 inline-flex h-10 items-center rounded-full border border-border px-4 text-sm font-medium hover:border-destructive/50 hover:text-destructive"
                  >
                    Forget everything
                  </button>
                )}
              </div>
            )}

            {/* Chat */}
            {view === 'chat' && (
              <motion.div layoutScroll ref={scrollRef} className="atlas-scroll flex-1 overflow-y-auto overscroll-contain px-5 pb-5 pt-4" aria-live="polite" aria-busy={isLoading}>
                {historyLoading && <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>}

                {showSuggestions && (
                  <motion.div variants={stage} initial="hidden" animate="show" className="flex min-h-full flex-col">
                    <div className="flex flex-1 flex-col items-center justify-center pb-5 pt-1 text-center">
                      <div className="atlas-stage relative grid place-items-center">
                        <span aria-hidden="true" className="atlas-pool" data-state={orbState} />
                        <motion.span layoutId={orbLayout} transition={orbTravel} className="relative grid h-[112px] w-[112px] place-items-center">
                          <AtlasOrb size={112} state={orbState} follow />
                        </motion.span>
                      </div>
                      <motion.h2 variants={rise} className="mt-5 max-w-[19ch] text-balance font-display text-[1.85rem] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[2rem]">
                        Hi <span className="atlas-name">{greetName}</span>, let's get into it
                      </motion.h2>
                      <motion.p variants={rise} className="mt-2.5 max-w-[36ch] text-pretty text-[14.5px] leading-relaxed text-muted-foreground">
                        {isAdmin
                          ? 'Ask about your site, your visitors or your case studies, or draft a post.'
                          : 'Ask about his work, how he designs and builds, or this site from its first version to now.'}
                        {memory.length > 0 && memoryOn && ' I remember what you told me last time.'}
                      </motion.p>
                    </div>
                    <ul className="space-y-0.5 pb-1">
                      {!isAdmin && !introduced && (
                        <motion.li variants={rise}>
                          <button
                            type="button"
                            onClick={startIntro}
                            className="atlas-suggestion atlas-suggestion-lead group flex w-full items-center gap-3.5 rounded-2xl px-2.5 py-2 text-left text-[15px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <span className="atlas-chip grid h-9 w-9 shrink-0 place-items-center rounded-full"><Hand className="h-[18px] w-[18px]" aria-hidden="true" strokeWidth={1.7} /></span>
                            <span className="min-w-0 flex-1">Introduce yourself to Qomardeen</span>
                            <ArrowUpRight className="atlas-suggestion-arrow h-4 w-4 shrink-0" aria-hidden="true" />
                          </button>
                        </motion.li>
                      )}
                      {prompts.map((p, i) => {
                        const Icon = promptIcons[i] ?? Sparkles;
                        return (
                          <motion.li key={p} variants={rise}>
                            <button
                              type="button"
                              onClick={() => send(p)}
                              className="atlas-suggestion group flex w-full items-center gap-3.5 rounded-2xl px-2.5 py-2 text-left text-[15px] font-medium text-foreground/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <span className="atlas-chip grid h-9 w-9 shrink-0 place-items-center rounded-full"><Icon className="h-[18px] w-[18px]" aria-hidden="true" strokeWidth={1.6} /></span>
                              <span className="min-w-0 flex-1">{p}</span>
                              <ArrowUpRight className="atlas-suggestion-arrow h-4 w-4 shrink-0" aria-hidden="true" />
                            </button>
                          </motion.li>
                        );
                      })}
                    </ul>
                  </motion.div>
                )}

                <div className="space-y-7">
                  {messages.map((msg, i) => (
                    <motion.div
                      key={i}
                      initial={reduceMotion ? false : msg.role === 'user' ? { opacity: 0, y: 12, scale: 0.97 } : { opacity: 0 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] as const }}
                      style={{ transformOrigin: 'bottom right' }}
                    >
                      <MessageRow
                        msg={msg}
                        streaming={isLoading && i === messages.length - 1 && msg.role === 'assistant'}
                        onOpen={openPage}
                        onForget={forgetFact}
                      />
                    </motion.div>
                  ))}

                  {introOpen && (
                    <AtlasIntroCard
                      busy={introBusy}
                      error={introError}
                      onSend={d => void sendIntro(d)}
                      onSkip={() => { setIntroOpen(false); store.dismissGreeting(); }}
                    />
                  )}

                  {isLoading && messages[messages.length - 1]?.role !== 'assistant' && (
                    <div className="atlas-thinking flex items-center gap-3" role="status">
                      <span aria-hidden="true" className="atlas-beads"><span /><span /><span /></span>
                      <span className="atlas-shimmer text-[15px]">Thinking</span>
                    </div>
                  )}

                  {isAdmin && pendingBlogDraft && !blogPublishing && (
                    <div className="atlas-tile rounded-2xl p-4">
                      <p className="flex items-center gap-2 text-sm font-semibold"><FileText className="h-4 w-4 text-primary" /> Blog draft ready</p>
                      <p className="mt-2 text-sm font-medium">{pendingBlogDraft.title}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{pendingBlogDraft.excerpt}</p>
                      <div className="mt-3 flex gap-2">
                        <button onClick={() => void handlePublishBlog()} className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-foreground text-sm font-medium text-background">
                          <Check className="h-4 w-4" /> Publish
                        </button>
                        <button
                          onClick={() => { setPendingBlogDraft(null); setMessages(prev => [...prev, { role: 'assistant', content: 'Draft discarded. Tell me what to change and I\'ll try again.' }]); }}
                          className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full border border-border text-sm font-medium"
                        >
                          <XCircle className="h-4 w-4" /> Discard
                        </button>
                      </div>
                    </div>
                  )}
                  {blogPublishing && (
                    <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Publishing…</p>
                  )}
                </div>
              </motion.div>
            )}

            {/* Composer */}
            {view === 'chat' && (
              <div className="relative px-3 pb-3 pt-1 sm:px-4 sm:pb-4">
                <div className="atlas-composer-ring rounded-[30px] p-px">
                  <div className="atlas-composer flex items-end gap-1 rounded-[29px] p-1.5">
                    {speechSupported && (
                      <IconTooltip label={isListening ? 'Stop listening' : 'Speak your question'} side="top">
                        <button
                          type="button"
                          onClick={toggleListening}
                          aria-label={isListening ? 'Stop listening' : 'Speak your question'}
                          aria-pressed={isListening}
                          className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-full transition-colors ${isListening ? 'atlas-mic-on text-foreground' : 'text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground'}`}
                        >
                          {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                        </button>
                      </IconTooltip>
                    )}
                    <label htmlFor="atlas-input" className="sr-only">Message Atlas</label>
                    <textarea
                      id="atlas-input"
                      ref={inputRef}
                      value={input}
                      onChange={e => { setInput(e.target.value); pulseAtlasOrb(0.3); }}
                      onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(input); } }}
                      placeholder={isListening ? 'Listening…' : 'Ask Atlas anything'}
                      rows={1}
                      className="max-h-40 min-h-[40px] flex-1 resize-none bg-transparent px-2 py-2.5 text-base leading-snug outline-none placeholder:text-muted-foreground/70 sm:text-[15px]"
                    />
                    {isLoading ? (
                      <IconTooltip label="Stop" side="top">
                        <button type="button" onClick={stopRequest} aria-label="Stop the answer" className="atlas-stop grid h-10 w-10 shrink-0 place-items-center rounded-full bg-foreground text-background">
                          <Square className="h-3.5 w-3.5 fill-current" />
                        </button>
                      </IconTooltip>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void send(input)}
                        disabled={!input.trim()}
                        aria-label="Send"
                        data-ready={input.trim() ? 'true' : 'false'}
                        className="atlas-send grid h-10 w-10 shrink-0 place-items-center rounded-full text-white"
                      >
                        <ArrowUp className="h-[18px] w-[18px]" strokeWidth={2.2} />
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-2 px-2 text-center text-[11px] leading-snug text-muted-foreground/80">
                  {isAdmin ? 'Your chats are saved to your account.' : 'Chats stay on this device.'} Atlas can get things wrong, so check key facts with Qomardeen.
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIAssistantWidget;
