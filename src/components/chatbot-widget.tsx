'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ChevronUp,
  MessageCircle,
  PhoneCall,
  Phone,
  Send,
  X,
  Minus,
  ShoppingBag,
  Sparkles,
  Check,
  ArrowRight,
  MapPin,
  ExternalLink,
  Building2,
  Flame,
  Flower2,
  Grid2X2,
  Leaf,
  Package,
  Tag,
} from 'lucide-react';
import { useStore } from '@/components/store';
import {
  CONTACT_PHONE_TEL,
  CONTACT_WHATSAPP_NUMBER,
} from '@/lib/contact-info';
import { useVoiceAgent } from '@/lib/useVoiceAgent';
import { VoiceCallScreen } from '@/components/voice-call-screen';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  options?: Array<{ label: string; value: string }>;
  products?: Array<{
    name: string;
    slug: string;
    price: number;
    image?: string;
    imageUrl?: string;
    images?: Array<{ url: string; isPrimary?: boolean }>;
    category?: string;
    note?: string;
  }>;
  categories?: Array<{
    name: string;
    tamilName: string;
    slug: string;
    desc?: string;
    icon: string;
    link: string;
  }>;
  contactActions?: ContactAction[];
  lang?: 'ta-IN' | 'en-IN';
  timestamp: string;
}

type ContactAction = {
  type: string;
  label: string;
  detail?: string;
  href: string;
};

function cleanCustomerText(value: string) {
  return String(value || '')
    .replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u200D\u{1F3FB}-\u{1F3FF}\u{20E3}]/gu, '')
    .replace(/[ \t]*\n[ \t]*/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/(^|\n)[ \t]*[•·][ \t]*/g, '$1')
    .trim();
}

function getProductImageSrc(product: { image?: string; imageUrl?: string; images?: Array<{ url: string; isPrimary?: boolean }> }) {
  const candidates = [
    product.image,
    product.imageUrl,
    product.images?.find((image) => image.isPrimary)?.url,
    ...(product.images || []).map((image) => image.url),
  ];
  return candidates.find((url) => url && !/(?:brand_logo(?:_gold_transparent|_icon_transparent)|hm-brand-logo)/i.test(url));
}

function CategoryIcon({ name }: { name: string }) {
  const className = 'h-4 w-4';
  if (name === 'flower') return <Flower2 className={className} />;
  if (name === 'camphor') return <Flame className={className} />;
  if (name === 'leaf') return <Leaf className={className} />;
  if (name === 'pack') return <Package className={className} />;
  if (name === 'pooja') return <Tag className={className} />;
  return <Grid2X2 className={className} />;
}

function CategoryButtons({
  categories,
  lang,
}: {
  categories: NonNullable<ChatMessage['categories']>;
  lang?: ChatMessage['lang'];
}) {
  const isTamil = lang === 'ta-IN';
  return (
    <div className="mt-2.5 w-full space-y-1.5">
      <span className="text-[10px] font-bold uppercase tracking-wider text-[#9E1830] flex items-center gap-1">
        <Grid2X2 size={12} /> {isTamil ? 'தயாரிப்பு வகைகள்' : 'Categories'}
      </span>
      <div className="grid grid-cols-1 gap-1.5">
        {categories.map((category) => (
          <Link
            key={category.slug}
            href={category.link || `/shop?category=${encodeURIComponent(category.name)}`}
            className="group flex min-h-10 items-center gap-2.5 rounded-xl border border-[#EAE1D3] bg-white px-3 py-2 text-[#302923] transition-colors hover:border-[#C89B3C] hover:bg-[#FAF7F0]"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F5EFE3] text-[#9E1830]">
              <CategoryIcon name={category.icon} />
            </span>
            <span className="min-w-0 flex-1 truncate text-xs font-bold">
              {cleanCustomerText(isTamil ? category.tamilName : category.name)}
            </span>
            <ArrowRight size={13} className="shrink-0 text-[#746B62] transition-transform group-hover:translate-x-0.5" />
          </Link>
        ))}
      </div>
    </div>
  );
}

function ProductButtons({
  products,
  lang,
  addedSlugs,
  onAdd,
}: {
  products: NonNullable<ChatMessage['products']>;
  lang?: ChatMessage['lang'];
  addedSlugs: Record<string, boolean>;
  onAdd: (product: any) => void;
}) {
  const isTamil = lang === 'ta-IN';
  return (
    <div className="mt-2.5 w-full space-y-1.5">
      <span className="text-[10px] font-bold uppercase tracking-wider text-[#9E1830] flex items-center gap-1">
        <ShoppingBag size={12} /> {isTamil ? 'தயாரிப்புகள்' : 'Products'}
      </span>
      <div className="grid grid-cols-1 gap-1.5">
        {products.map((product) => {
          const added = Boolean(addedSlugs[product.slug]);
          const addLabel = isTamil ? 'சேர்' : 'Add';
          const addedLabel = isTamil ? 'சேர்க்கப்பட்டது' : 'Added';
          const productImage = getProductImageSrc(product);
          return (
            <div key={product.slug} className="flex min-w-0 items-center gap-2.5 rounded-xl border border-[#EAE1D3] bg-white p-2">
              <Link href={`/product/${product.slug}`} className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#FAF7F0] p-1">
                {productImage ? (
                  <img src={productImage} alt={cleanCustomerText(product.name)} loading="lazy" className="h-full w-full object-contain" />
                ) : (
                  <Package size={22} className="text-[#9E1830]/55" aria-hidden="true" />
                )}
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/product/${product.slug}`} className="block truncate text-xs font-bold text-[#302923] hover:text-[#9E1830]">
                  {cleanCustomerText(product.name)}
                </Link>
                <span className="mt-0.5 block text-xs font-extrabold text-[#9E1830]">₹{product.price}</span>
              </div>
              <button
                type="button"
                onClick={() => onAdd(product)}
                aria-label={`${added ? addedLabel : addLabel}: ${cleanCustomerText(product.name)}`}
                className={`inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg px-2.5 text-[11px] font-bold transition active:scale-95 ${added ? 'bg-emerald-600 text-white' : 'bg-[#9E1830] text-white hover:bg-[#7A1224]'}`}
              >
                {added ? <Check size={13} /> : <ShoppingBag size={13} />}
                <span>{added ? addedLabel : addLabel}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DirectContactActions({ actions, lang }: { actions: ContactAction[]; lang?: ChatMessage['lang'] }) {
  const isTamil = lang === 'ta-IN';
  return (
    <div className="mt-3 w-full rounded-2xl border border-[#EAE1D3] bg-[#FFFDF8] p-2.5 shadow-2xs">
      <p className="mb-2 px-1 text-[10px] font-extrabold uppercase tracking-wider text-[#4A3F35]">
        {isTamil ? 'நேரடி தொடர்பு' : 'Direct contact'}
      </p>
      <div className="flex flex-col gap-1.5">
        {actions.map((action, index) => {
          const isWhatsApp = action.type === 'whatsapp';
          const isCall = action.type === 'call';
          const isLocation = action.type === 'location';
          const isWorkshop = action.type === 'workshop';
          const opensExternalPage = isLocation || isWhatsApp;

          return (
            <a
              key={`${action.type}-${index}`}
              href={action.href}
              target={opensExternalPage ? '_blank' : undefined}
              rel={opensExternalPage ? 'noopener noreferrer' : undefined}
              className={`group flex min-h-12 items-center gap-2.5 rounded-xl border px-3 py-2 transition-colors active:scale-[0.99] ${
                isWhatsApp
                  ? 'border-[#1FA855] bg-[#25D366] text-white shadow-sm hover:bg-[#20BA5A]'
                  : 'border-[#EAE1D3] bg-white text-[#302923] hover:border-[#C89B3C] hover:bg-[#FAF7F0]'
              }`}
            >
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                isWhatsApp ? 'bg-white/20 text-white' : isCall ? 'bg-emerald-50 text-emerald-700' : 'bg-[#F5EFE3] text-[#9E1830]'
              }`}>
                {isWhatsApp ? <MessageCircle size={17} /> : isCall ? <Phone size={17} /> : isWorkshop ? <Building2 size={17} /> : <MapPin size={17} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-extrabold leading-tight">{cleanCustomerText(action.label)}</span>
                {action.detail && <span className={`mt-0.5 block text-[10px] leading-tight ${isWhatsApp ? 'text-white/90' : 'text-[#4A3F35]/70'}`}>{cleanCustomerText(action.detail)}</span>}
              </span>
              {opensExternalPage ? <ExternalLink size={13} className="shrink-0 opacity-75" /> : <ArrowRight size={13} className="shrink-0 opacity-60" />}
            </a>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Audio Helpers: Synthesized Soft Ringer & Call Connected Chime
// ─────────────────────────────────────────────────────────────
function playAttendChime() {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;

    const playTone = (freq: number, start: number, dur: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.2, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur);
    };

    playTone(523.25, now, 0.18); // C5
    playTone(659.25, now + 0.12, 0.18); // E5
    playTone(783.99, now + 0.24, 0.28); // G5
  } catch {}
}

/** Soft synthesized traditional telephone ringtone for incoming call screen */
function startSoftRingtone(): () => void {
  if (typeof window === 'undefined') return () => {};
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return () => {};
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    let isPlaying = true;
    let timer: any = null;

    const playRingCycle = () => {
      if (!isPlaying || ctx.state === 'closed') return;
      const now = ctx.currentTime;
      // Gentle dual-tone phone chime pair
      const bursts = [
        { start: 0, dur: 0.65 },
        { start: 0.85, dur: 0.65 },
      ];

      bursts.forEach(({ start, dur }) => {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(440, now + start); // A4
        osc2.frequency.setValueAtTime(480, now + start); // B4

        gain.gain.setValueAtTime(0.0001, now + start);
        gain.gain.exponentialRampToValueAtTime(0.09, now + start + 0.05);
        gain.gain.setValueAtTime(0.09, now + start + dur - 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(now + start);
        osc2.start(now + start);
        osc1.stop(now + start + dur);
        osc2.stop(now + start + dur);
      });

      // Repeat ring cycle every 3.2 seconds
      timer = setTimeout(playRingCycle, 3200);
    };

    playRingCycle();

    return () => {
      isPlaying = false;
      clearTimeout(timer);
      try {
        ctx.close().catch(() => {});
      } catch {}
    };
  } catch {
    return () => {};
  }
}

// ─────────────────────────────────────────────────────────────
// Smart Speech Normalizer: Handles Indian accents, misheard words,
// Tamil script and Tanglish terms so speech search NEVER fails!
// ─────────────────────────────────────────────────────────────
const INTENTS: Array<{ re: RegExp; normalized: string; label: string }> = [
  { re: /camphor|camper|car\s*poor|karpoor|karpur|karpooram|bhimsen|beem|கற்பூர/i, normalized: 'bhimseni camphor', label: 'Bhimseni Camphor 🌿' },
  { re: /sambrani|sambirani|samburani|some\s*bran|loban|guggul|paal|சாம்பிராணி|சாம்பிரானி/i, normalized: 'cup sambrani', label: 'Cup Sambrani 🪔' },
  { re: /rose|gulab|roja|roza|ரோஜா|ரோஸ்/i, normalized: 'rose flower agarbatis', label: 'Rose Agarbatti 🌹' },
  { re: /jasmine|malligai|mallipoo|malli|mogra|மல்லி/i, normalized: 'jasmine', label: 'Madurai Malligai 🌸' },
  { re: /sandal|chandan|chandhan|sandhan|சந்தன/i, normalized: 'sandalwood', label: 'Sandalwood 🪵' },
  { re: /cardamom|elakkai|elaichi|ஏலக்காய்/i, normalized: 'cardamom', label: 'Cardamom 🌿' },
  { re: /house\s*warming|gruha|griha|new\s*home|vastu|puthumanai|pudhumanai|புதுமனை|கிரகப்பிரவேச/i, normalized: 'housewarming', label: 'Housewarming 🏡' },
  { re: /family\s*pack|combo|10\s*in\s*1|ten\s*in\s*one/i, normalized: '10 in 1 aroma family pack', label: 'Family Pack 📦' },
  { re: /deliver|shipping|courier|country|anuppu|anupa|eppo\s*varum|cod\b|payment|டெலிவரி|அனுப்ப|எப்போது வரும்/i, normalized: 'delivery details', label: 'Delivery 🚚' },
  { re: /burn|how\s*long|duration|evlo\s*neram|evvalavu\s*neram|neram|நேரம்|எரியும்/i, normalized: 'burn time', label: 'Burn Time ⏱️' },
  { re: /agarbatti|agarbathi|agar|bathi|incense|dhoop|stick|அகர்பத்தி|ஊதுவத்தி/i, normalized: 'agarbatti', label: 'Agarbattis 🌿' },
  { re: /pooja|puja|prayer|morning|daily|temple|பூஜை/i, normalized: 'daily morning pooja', label: 'Daily Pooja 🕉️' },
];

function cleanAndNormalizeSpeech(raw: string): { normalized: string; displayLabel: string } {
  const text = raw.toLowerCase().trim();
  for (const i of INTENTS) if (i.re.test(text)) return { normalized: i.normalized, displayLabel: i.label };
  return { normalized: text, displayLabel: text };
}

export function ChatbotWidget() {
  const pathname = usePathname();
  if (pathname?.startsWith('/admin')) return null;
  // Shopping pages (product, cart, checkout) have their own buttons and sticky bars, so on
  // phones and tablets the launcher shrinks to a single round Chat button (voice call is a tab inside).
  const compactLauncher = /^\/(checkout|cart|product)(\/|$)/.test(pathname || '');
  // Cart and checkout show a floating checkout card on phones; the bottom nav's Help button
  // opens this same assistant there, so the extra bubble is hidden below desktop width.
  const hideLauncherOnPhone = /^\/(checkout|cart)(\/|$)/.test(pathname || '');
  return <ChatbotWidgetContent compactLauncher={compactLauncher} hideLauncherOnPhone={hideLauncherOnPhone} />;
}

function ChatbotWidgetContent({ compactLauncher, hideLauncherOnPhone }: { compactLauncher: boolean; hideLauncherOnPhone: boolean }) {
  const { dbProducts, add, setIsCartOpen } = useStore();

  // Widget visibility & active tab: 'chat' | 'call'
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'call'>('chat');

  // Chat conversation state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [callInputText, setCallInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [addedSlugs, setAddedSlugs] = useState<Record<string, boolean>>({});

  // ── AI Voice Call State ──
  const [callState, setCallState] = useState<'incoming' | 'connected' | 'ended'>('incoming');
  const [callDuration, setCallDuration] = useState(0);
  const [lastCallTime, setLastCallTime] = useState('00:00');
  const [isMuted, setIsMuted] = useState(false);
  type VoiceMode = 'en' | 'ta';
  const [voiceMode, setVoiceMode] = useState<VoiceMode>('en');
  const recLang = voiceMode === 'ta' ? 'ta-IN' : 'en-IN';

  const GREETINGS: Record<VoiceMode, { text: string; speech: string; lang: 'en-IN' | 'ta-IN' }> = {
    en: {
      text: 'Vanakkam! Tap the mic, tell me what you need, and tap again when you finish.',
      speech: 'Vanakkam! Tap the mic, tell me what you need, and tap again when you finish.',
      lang: 'en-IN',
    },
    ta: {
      text: 'வணக்கம்! மைக்கை தட்டி பேசுங்கள், முடிந்ததும் மீண்டும் தட்டுங்கள்.',
      speech: 'வணக்கம்! மைக்கை தட்டி பேசுங்கள், முடிந்ததும் மீண்டும் தட்டுங்கள்.',
      lang: 'ta-IN',
    },
  };

  const [callSuggestedProducts, setCallSuggestedProducts] = useState<any[]>([]);
  const [lastAgentSpokenText, setLastAgentSpokenText] = useState(
    'Vanakkam! I am your HM Brand assistant. What can I help you find?'
  );
  const [callLog, setCallLog] = useState<Array<{ who: 'user' | 'ai'; text: string; products?: any[]; categories?: any[]; contactActions?: any[]; lang?: 'ta-IN' | 'en-IN' }>>([]);

  const callTimerRef = useRef<NodeJS.Timeout | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const callScrollRef = useRef<HTMLDivElement>(null);
  const historyRef = useRef<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
  // Lets the voice agent add a product the customer named ("add Rose")
  const addToCartRef = useRef<((item: { slug: string; name: string; price: number }) => void) | null>(null);

  const whatsappUrl = `https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hello HM Brand, I would like to ask about your agarbattis and pooja essentials.'
  )}`;

  // ── Intelligent Voice Agent Integration ──
  const askAgent = useCallback(
    async (text: string): Promise<{ speech: string; lang: 'en-IN' | 'ta-IN' }> => {
      const { normalized } = cleanAndNormalizeSpeech(text);
      setCallLog((p) => [...p, { who: 'user', text }]);
      historyRef.current.push({ role: 'user', content: text });

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          hint: normalized,
          voice: true,
          mode: voiceMode,
          history: historyRef.current.slice(-8),
          products: dbProducts.map((p) => ({
            name: p.name,
            slug: p.slug,
            price: p.price,
            image: p.image,
            imageUrl: p.image,
            images: p.images,
            mrp: p.mrp,
            category: p.category,
            subCategory: p.subCategory,
            inStock: p.inStock,
            description: p.descriptionParagraphs?.join(' '),
            note: p.tagline || p.category,
            fragranceNotes: p.fragranceNotes,
            rating: p.rating,
            reviewCount: p.reviewCount,
          })),
        }),
      });
      const data = await res.json();
      const shown: string = cleanCustomerText(String(data.reply || 'Sorry, please ask again.').replace(/[*#_`]/g, ''));
      const speech: string = cleanCustomerText(data.speech || shown);

      historyRef.current.push({ role: 'assistant', content: shown });
      const matched = data.matchedProducts?.length ? data.matchedProducts : undefined;
      const matchedCats = data.matchedCategories?.length ? data.matchedCategories : undefined;
      const matchedActions = data.contactActions?.length ? data.contactActions : undefined;
      setCallLog((p) => [...p, { who: 'ai', text: shown, products: matched, categories: matchedCats, contactActions: matchedActions, lang: data.lang === 'ta-IN' ? 'ta-IN' : 'en-IN' }]);
      setLastAgentSpokenText(shown);
      if (data.action === 'add_to_cart' && data.addProduct) {
        addToCartRef.current?.(data.addProduct);
      } else if (data.action === 'open_cart') {
        setIsOpen(false);
        setIsCartOpen(true);
      } else if (data.action === 'checkout') {
        window.location.href = '/checkout';
      }

      return { speech, lang: data.lang === 'ta-IN' ? 'ta-IN' : 'en-IN' };
    },
    [dbProducts, voiceMode]
  );

  const voice = useVoiceAgent({ lang: recLang, muted: isMuted, ask: askAgent });

  useEffect(() => {
    const openAssistant = () => {
      setIsOpen(true);
      setIsMinimized(false);
      setActiveTab('chat');
    };
    window.addEventListener('hm:open-assistant', openAssistant);
    return () => window.removeEventListener('hm:open-assistant', openAssistant);
  }, []);

  // Keep the mobile panel within the visible viewport when the keyboard opens.
  useEffect(() => {
    if (!isOpen || isMinimized) return;
    const panel = panelRef.current;
    const mobile = window.matchMedia('(max-width: 639px)');
    const viewport = window.visualViewport;
    let previousOverflow: string | undefined;
    let previousRootOverflow: string | undefined;
    let frame = 0;
    const update = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        if (mobile.matches) {
          if (previousOverflow === undefined) {
            previousOverflow = document.body.style.overflow;
            previousRootOverflow = document.documentElement.style.overflow;
            document.body.style.overflow = 'hidden';
            document.documentElement.style.overflow = 'hidden';
          }
          if (viewport && panel) {
            panel.style.setProperty('--chat-viewport-height', `${viewport.height}px`);
            panel.style.setProperty('--chat-viewport-top', `${viewport.offsetTop}px`);
          }
        } else {
          if (previousOverflow !== undefined) {
            document.body.style.overflow = previousOverflow;
            document.documentElement.style.overflow = previousRootOverflow ?? '';
            previousOverflow = undefined;
            previousRootOverflow = undefined;
          }
          panel?.style.removeProperty('--chat-viewport-height');
          panel?.style.removeProperty('--chat-viewport-top');
        }
      });
    };
    update();
    mobile.addEventListener('change', update);
    window.addEventListener('resize', update);
    viewport?.addEventListener('resize', update);
    viewport?.addEventListener('scroll', update);
    return () => {
      window.cancelAnimationFrame(frame);
      mobile.removeEventListener('change', update);
      window.removeEventListener('resize', update);
      viewport?.removeEventListener('resize', update);
      viewport?.removeEventListener('scroll', update);
      if (previousOverflow !== undefined) document.body.style.overflow = previousOverflow;
      if (previousRootOverflow !== undefined) document.documentElement.style.overflow = previousRootOverflow;
      panel?.style.removeProperty('--chat-viewport-height');
      panel?.style.removeProperty('--chat-viewport-top');
    };
  }, [isOpen, isMinimized]);

  useEffect(() => {
    if (isOpen && !isMinimized && activeTab === 'call' && callState === 'connected') {
      const scroller = callScrollRef.current;
      if (scroller) scroller.scrollTop = scroller.scrollHeight;
    }
  }, [callLog, voice.state, isOpen, isMinimized, activeTab, callState]);

  // ── Soft Incoming Call Ringtone ──
  useEffect(() => {
    let stopRingtone: (() => void) | null = null;
    if (isOpen && !isMinimized && activeTab === 'call' && callState === 'incoming') {
      stopRingtone = startSoftRingtone();
    }
    return () => {
      if (stopRingtone) stopRingtone();
    };
  }, [isOpen, isMinimized, activeTab, callState]);

  // Auto-scroll chat messages
  useEffect(() => {
    if (isOpen && !isMinimized && activeTab === 'chat') {
      const scroller = chatScrollRef.current;
      if (scroller) scroller.scrollTop = scroller.scrollHeight;
    }
  }, [messages, isOpen, isMinimized, activeTab]);

  // Initial welcome greeting for chat
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'msg_welcome',
          sender: 'bot',
          text: 'Vanakkam! What can we help you find today?',
          lang: 'en-IN',
          options: [
            { label: 'Browse products', value: 'all_products' },
            { label: 'Categories', value: 'categories' },
            { label: 'Contact us', value: 'contact' },
          ],
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  }, [messages.length]);

  // ── Call Timer Management ──
  useEffect(() => {
    if (callState === 'connected') {
      callTimerRef.current = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
      setCallDuration(0);
    }
    return () => {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
    };
  }, [callState]);

  const formatCallTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
  };

  // ── Call Attend Handler ──
  const handleAttendCall = () => {
    playAttendChime();
    setCallState('connected');
    historyRef.current = [];
    setCallSuggestedProducts([]);
    const g = GREETINGS[voiceMode];
    setLastAgentSpokenText(g.text);
    setCallLog([{ who: 'ai', text: cleanCustomerText(g.text), lang: g.lang }]);
    voice.say(g.speech, g.lang);
  };

  // ── Call End Handler ──
  const handleEndCall = () => {
    voice.stop();
    setLastCallTime(formatCallTime(callDuration));
    setCallState('ended');
    setTimeout(() => {
      setActiveTab('chat');
      setCallState('incoming');
    }, 1200);
  };

  // ── In-Call Direct Text Question Handler ──
  const handleCallInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = callInputText.trim();
    if (!q) return;
    setCallInputText('');
    voice.submit(q);
  };

  // ── Chat API Query ──
  const queryChatEngine = async (queryText: string) => {
    setIsLoading(true);
    const { normalized } = cleanAndNormalizeSpeech(queryText);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: queryText,
          hint: normalized,
          mode: 'en',
          history: messages.slice(-8).map((item) => ({
            role: item.sender === 'bot' ? 'assistant' : 'user',
            content: cleanCustomerText(item.text),
          })),
          products: dbProducts.map((p) => ({
            name: p.name,
            slug: p.slug,
            price: p.price,
            image: p.image,
            imageUrl: p.image,
            images: p.images,
            mrp: p.mrp,
            category: p.category,
            subCategory: p.subCategory,
            inStock: p.inStock,
            description: p.descriptionParagraphs?.join(' '),
            note: p.tagline || p.category,
            fragranceNotes: p.fragranceNotes,
            rating: p.rating,
            reviewCount: p.reviewCount,
          })),
        }),
      });

      const data = await res.json();
      if (data.action === 'add_to_cart' && data.addProduct) {
        addToCartRef.current?.(data.addProduct);
      } else if (data.action === 'open_cart') {
        setIsOpen(false);
        setIsCartOpen(true);
      } else if (data.action === 'checkout') {
        window.location.href = '/checkout';
      }
      const reply =
        data.reply ||
        'Thank you for asking! Our Coimbatore workshop team is here to assist. You can also chat on WhatsApp directly.';
      const products = data.matchedProducts || [];
      const categories = data.matchedCategories || [];
      const contactActions = data.contactActions || [];
      const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      setMessages((prev) => [
        ...prev,
        {
          id: `bot_${Date.now()}`,
          sender: 'bot',
          text: cleanCustomerText(reply),
          lang: data.lang === 'ta-IN' ? 'ta-IN' : 'en-IN',
          products,
          categories,
          contactActions,
          options: data.suggestedOptions || [],
          timestamp,
        },
      ]);
    } catch {
      const fallbackProducts = dbProducts.slice(0, 3).map((p) => ({
        name: p.name,
        slug: p.slug,
        price: Number(p.price || 0),
        image: getProductImageSrc(p),
        images: p.images,
        note: p.note || 'Handcrafted Coimbatore herbal craftsmanship',
      }));

      const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const fallbackReply = dbProducts.length > 0
        ? (/[\u0B80-\u0BFF]/.test(queryText) ? 'இதோ சில தயாரிப்புகள்.' : 'Here are a few products.')
        : (/[\u0B80-\u0BFF]/.test(queryText) ? 'தயாரிப்பு பட்டியலை இப்போது ஏற்ற முடியவில்லை. சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.' : 'I can’t load the product list right now. Please try again in a moment.');
      setMessages((prev) => [
        ...prev,
        {
          id: `bot_${Date.now()}`,
          sender: 'bot',
          text: fallbackReply,
          lang: /[\u0B80-\u0BFF]/.test(queryText) ? 'ta-IN' : 'en-IN',
          products: fallbackProducts,
          options: [],
          timestamp,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUserSelection = async (actionValue: string, labelText?: string) => {
    if (actionValue === 'cart') {
      setIsOpen(false);
      setIsCartOpen(true);
      return;
    }
    if (actionValue === 'go_to_checkout') {
      window.location.href = '/checkout';
      return;
    }
    if (actionValue === 'all_products' || actionValue === 'go_to_shop') {
      window.location.href = '/shop';
      return;
    }
    if (actionValue === 'call_support') {
      window.location.href = `tel:${CONTACT_PHONE_TEL}`;
      return;
    }
    if (actionValue === 'whatsapp_support') {
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (actionValue === 'workshop') {
      window.location.href = '/craftsmanship';
      return;
    }
    if (actionValue === 'switch_to_call') {
      setActiveTab('call');
      setCallState('incoming');
      return;
    }

    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text: cleanCustomerText(labelText || actionValue),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    await queryChatEngine(actionValue);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const text = inputText;
    setInputText('');
    handleUserSelection(text, text);
  };

  // Add product to cart directly from Call or Chat
  const handleAddToCart = (item: { slug: string; name: string; price: number }) => {
    const fullProduct = dbProducts.find((p) => p.slug === item.slug) || {
      slug: item.slug,
      name: item.name,
      price: item.price,
      mrp: `₹${item.price + 25}`,
      category: 'Agarbatti',
      description: item.name,
      note: 'Pure herbal craftsmanship',
      quantity: '1 Pack',
    };

    add(fullProduct as any, 1);
    setAddedSlugs((prev) => ({ ...prev, [item.slug]: true }));

    setTimeout(() => {
      setAddedSlugs((prev) => ({ ...prev, [item.slug]: false }));
    }, 2500);
  };
  addToCartRef.current = handleAddToCart;

  const openLauncher = (tab: 'chat' | 'call') => {
    setIsOpen(true);
    setIsMinimized(false);
    setActiveTab(tab);
    if (tab === 'call') setCallState('incoming');
  };

  return (
    <>
      {/* Floating launchers: round icons on phones (sitting above the bottom
          nav), short labelled pills from tablet width up. */}
      {!isOpen && (
        <div
          className={`fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] right-3 z-[45] flex items-center gap-1 rounded-full backdrop-blur-md sm:right-4 lg:bottom-6 lg:right-6 lg:bg-brand-surface/95 lg:p-1 lg:shadow-xl lg:ring-1 lg:ring-brand-border/70 ${
            compactLauncher ? 'max-lg:p-0' : 'bg-brand-surface/95 p-1 shadow-xl ring-1 ring-brand-border/70'
          } ${hideLauncherOnPhone ? 'max-lg:hidden' : ''}`}
        >
          <button
            type="button"
            onClick={() => openLauncher('call')}
            aria-label="Start AI voice call"
            title="Talk to our AI voice assistant"
            className={`relative inline-flex h-11 w-11 items-center justify-center gap-2 rounded-full bg-emerald-700 text-white transition hover:bg-emerald-800 active:scale-95 sm:h-10 sm:w-auto sm:px-4 ${compactLauncher ? 'max-lg:hidden' : ''}`}
          >
            <PhoneCall className="h-4 w-4 shrink-0" />
            <span className="hidden text-xs font-bold sm:inline">Voice call</span>
            <span aria-hidden className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-300" />
            </span>
          </button>
          <button
            type="button"
            onClick={() => openLauncher('chat')}
            aria-label="Chat with HM assistant"
            title="Chat with our assistant"
            className={`inline-flex h-11 w-11 items-center justify-center gap-2 rounded-full bg-[#9E1830] text-white transition hover:bg-[#7A1224] active:scale-95 sm:h-10 sm:w-auto sm:px-4 ${
              compactLauncher ? 'max-lg:h-11 max-lg:w-11 max-lg:px-0 max-lg:shadow-lg max-lg:ring-2 max-lg:ring-white' : ''
            }`}
          >
            <MessageCircle className="h-4 w-4 shrink-0" />
            <span className={`hidden text-xs font-bold sm:inline ${compactLauncher ? 'max-lg:hidden' : ''}`}>Chat</span>
          </button>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────
          MAIN MODAL: TABS FOR INDIVIDUAL CHAT & AI VOICE CALL
      ────────────────────────────────────────────────────────── */}
      {isOpen && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="HM Fragrance Help"
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            const link = (event.target as Element).closest('a[href]');
            if (link?.getAttribute('href')?.startsWith('/')) setIsOpen(false);
          }}
          className={`fixed z-50 ${
            isMinimized
              ? 'bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-3 w-[min(17.5rem,calc(100vw-1.5rem))] rounded-full border border-[#C89B3C]/60 lg:bottom-6 lg:right-6'
              : activeTab === 'call'
                ? 'z-[130] inset-x-0 top-[var(--chat-viewport-top,0px)] h-[var(--chat-viewport-height,100dvh)] w-full sm:inset-auto sm:bottom-20 sm:right-3 sm:h-[min(680px,calc(100dvh-6rem))] sm:w-[390px] sm:rounded-[28px] sm:border-4 sm:border-[#302923] lg:bottom-8 lg:right-8 lg:max-h-[90vh]'
                : 'z-[130] inset-x-0 top-[var(--chat-viewport-top,0px)] h-[var(--chat-viewport-height,100dvh)] w-full sm:inset-auto sm:bottom-20 sm:right-3 sm:h-[min(640px,calc(100dvh-6rem))] sm:w-[430px] sm:rounded-3xl sm:border-2 sm:border-[#C89B3C]/50 lg:bottom-8 lg:right-8 lg:max-h-[90vh]'
          } bg-[#FFFDF8] shadow-2xl flex min-h-0 flex-col overflow-hidden overscroll-none`}
        >
          {/* Header Bar (hidden while the full phone-style call screen is showing) */}
          {(isMinimized || activeTab !== 'call') && (
          <div className={`bg-gradient-to-r from-[#9E1830] via-[#851428] to-[#6E0F20] text-white flex items-center justify-between gap-2 shadow-md shrink-0 ${
            isMinimized ? 'py-2 pl-2 pr-2.5' : 'px-3 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:p-3.5'
          }`}>
            <div
              className={`flex flex-1 items-center gap-2.5 min-w-0 ${isMinimized ? 'cursor-pointer' : ''}`}
              onClick={isMinimized ? () => setIsMinimized(false) : undefined}
            >
              <div className="relative w-8 h-8 rounded-full bg-[#FFFDF8] p-1 border border-[#DFB75A] shrink-0">
                <Image
                  src="/images/hm-brand-logo.png"
                  alt="HM Brand"
                  fill
                  sizes="32px"
                  className="object-contain p-0.5"
                />
              </div>
              <div className="min-w-0">
                <h3 className="font-serif text-xs sm:text-sm font-bold tracking-wide flex items-center gap-1.5 text-white min-w-0">
                  <span className="truncate">
                    {isMinimized
                      ? activeTab === 'call' ? 'Voice assistant' : 'HM Help'
                      : activeTab === 'call' ? 'HM AI Voice Agent' : 'HM Fragrance Help'}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
                </h3>
                <p className="text-[10px] text-[#DFB75A] font-medium truncate">
                  {isMinimized ? 'Tap to continue' : 'Peelamedu, Coimbatore Workshop'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 text-[#FAF7F0] shrink-0">
              <button
                type="button"
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-1.5 rounded-full hover:bg-white/10 transition-colors"
                title={isMinimized ? 'Expand' : 'Minimize'}
                aria-label={isMinimized ? 'Expand' : 'Minimize'}
              >
                {isMinimized ? <ChevronUp size={16} /> : <Minus size={16} />}
              </button>
              <button
                onClick={() => {
                  handleEndCall();
                  setIsOpen(false);
                }}
                type="button"
                className="p-1.5 rounded-full hover:bg-white/10 transition-colors"
                title="Close"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          )}

          {/* Individual Navigation Tabs */}
          {!isMinimized && activeTab !== 'call' && (
            <div className="grid grid-cols-2 bg-[#F5EFE3] border-b border-[#EAE1D3] text-xs font-bold shrink-0">
              <button
                onClick={() => {
                  setActiveTab('chat');
                  if (callState === 'connected') handleEndCall();
                }}
                className={`py-2.5 flex items-center justify-center gap-1.5 transition-colors ${
                  activeTab === 'chat'
                    ? 'bg-white text-[#9E1830] border-b-2 border-[#9E1830] shadow-2xs'
                    : 'text-[#4A3F35] hover:text-[#9E1830]'
                }`}
              >
                <MessageCircle size={14} />
                <span>Text Chatbot</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('call');
                  if (callState === 'ended') setCallState('incoming');
                }}
                className="py-2.5 flex items-center justify-center gap-1.5 transition-colors text-[#4A3F35] hover:text-emerald-800"
              >
                <PhoneCall size={14} className={callState === 'connected' ? 'text-emerald-600 animate-pulse' : ''} />
                <span>AI Voice Call</span>
                {callState === 'connected' && (
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded-btn font-mono">
                    LIVE
                  </span>
                )}
              </button>
            </div>
          )}

          {!isMinimized && (
            <>
              {/* ──────────────────────────────────────────────────────────
                  MODE 1: AI VOICE CALL AGENT WITH ATTEND ANIMATION & RINGTONE
              ────────────────────────────────────────────────────────── */}
              {activeTab === 'call' ? (
                <VoiceCallScreen
                  callState={callState}
                  duration={callState === 'ended' ? lastCallTime : formatCallTime(callDuration)}
                  voiceState={voice.state}
                  transcript={voice.transcript}
                  notice={voice.notice}
                  isMuted={isMuted}
                  voiceMode={voiceMode}
                  inputText={callInputText}
                  onInputChange={setCallInputText}
                  onSubmitText={handleCallInputSubmit}
                  onAccept={handleAttendCall}
                  onDecline={() => {
                    voice.stop();
                    setIsOpen(false);
                    setActiveTab('chat');
                  }}
                  onEnd={handleEndCall}
                  onMinimize={() => setIsMinimized(true)}
                  onToggleMute={() => {
                    setIsMuted(!isMuted);
                    if (!isMuted) voice.stop();
                  }}
                  onVoiceMode={setVoiceMode}
                  onMic={() => {
                    if (voice.state === 'recording') voice.stopRecording();
                    else if (voice.state === 'speaking') voice.stop();
                    else voice.startRecording();
                  }}
                  conversationRef={callScrollRef}
                >
                  <div className="space-y-2.5">
                        {callLog.map((m, i) => (
                          <div key={i} className={`flex ${m.who === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[88%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                              m.who === 'user'
                                ? 'bg-[#9E1830] text-white rounded-br-sm'
                                : 'bg-white text-[#302923] border border-[#EAE1D3] rounded-bl-sm shadow-2xs'}`}>
                              <p className="whitespace-pre-line">{cleanCustomerText(m.text)}</p>

                              {m.products && m.products.length > 0 && (
                                <ProductButtons products={m.products} lang={m.lang} addedSlugs={addedSlugs} onAdd={handleAddToCart} />
                              )}
                              {m.categories && m.categories.length > 0 && (
                                <CategoryButtons categories={m.categories} lang={m.lang} />
                              )}

                              {/* Inline Direct Contact Actions (Call, WhatsApp, Maps) */}
                              {m.contactActions && m.contactActions.length > 0 && (
                                <DirectContactActions actions={m.contactActions} lang={m.lang} />
                              )}
                            </div>
                          </div>
                        ))}

                        {/* ChatGPT-style pulsing thinking dots */}
                        {voice.state === 'thinking' && (
                          <div className="flex justify-start">
                            <div className="bg-white border border-[#EAE1D3] px-3.5 py-2.5 rounded-2xl rounded-bl-sm shadow-2xs flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-btn bg-[#9E1830] animate-bounce [animation-delay:-0.3s]" />
                              <span className="w-1.5 h-1.5 rounded-btn bg-[#C89B3C] animate-bounce [animation-delay:-0.15s]" />
                              <span className="w-1.5 h-1.5 rounded-btn bg-[#9E1830] animate-bounce" />
                            </div>
                          </div>
                        )}
                  </div>
                </VoiceCallScreen>
              ) : (
                /* ──────────────────────────────────────────────────────────
                    MODE 2: CLEAN TEXT CHATBOT VIEW
                ────────────────────────────────────────────────────────── */
                <>
                  <div ref={chatScrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 space-y-4 text-xs font-sans bg-gradient-to-b from-[#FFFDF8] via-[#FAF7F0] to-[#FFFDF8]">
                    {/* Direct Contact Bar */}
                    <div className="p-2.5 bg-white rounded-xl border border-[#EAE1D3] shadow-2xs flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-[#4A3F35] font-medium">Prefer voice or WhatsApp?</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => {
                            setActiveTab('call');
                            setCallState('incoming');
                          }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold border border-emerald-200 text-[10px]"
                        >
                          <PhoneCall size={10} /> AI Call
                        </button>
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FAF7F0] hover:bg-[#F5EFE3] text-[#9E1830] font-bold border border-[#EAE1D3] text-[10px]"
                        >
                          <MessageCircle size={10} /> WhatsApp
                        </a>
                      </div>
                    </div>

                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          msg.sender === 'user' ? 'items-end' : 'items-start'
                        } space-y-2`}
                      >
                        <div
                          className={`max-w-[88%] rounded-2xl px-4 py-3 leading-relaxed shadow-xs ${
                            msg.sender === 'user'
                              ? 'bg-[#9E1830] text-white rounded-br-none'
                              : 'bg-white text-[#302923] border border-[#EAE1D3] rounded-bl-none whitespace-pre-line'
                          }`}
                        >
                          <p className="text-xs">{cleanCustomerText(msg.text)}</p>
                        </div>

                        {msg.products && msg.products.length > 0 && (
                          <ProductButtons products={msg.products} lang={msg.lang} addedSlugs={addedSlugs} onAdd={handleAddToCart} />
                        )}

                        {msg.categories && msg.categories.length > 0 && (
                          <CategoryButtons categories={msg.categories} lang={msg.lang} />
                        )}

                        {/* Direct Contact Actions (Call, WhatsApp, Maps) */}
                        {msg.contactActions && msg.contactActions.length > 0 && (
                          <DirectContactActions actions={msg.contactActions} lang={msg.lang} />
                        )}

                        {/* Quick Selection Options Buttons */}
                        {!msg.products?.length && !msg.categories?.length && !msg.contactActions?.length && msg.options && msg.options.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {msg.options.map((opt) => (
                              <button
                                key={opt.value}
                                onClick={() => handleUserSelection(opt.value, opt.label)}
                                className="px-2.5 py-1 bg-white hover:bg-[#FAF7F0] border border-[#C89B3C]/50 hover:border-[#9E1830] text-[#302923] text-[11px] font-semibold rounded-btn shadow-2xs transition-all active:scale-95"
                              >
                                {cleanCustomerText(opt.label)}
                              </button>
                            ))}
                          </div>
                        )}

                        <span className="text-[9px] text-[#A8A29E] px-1">{msg.timestamp}</span>
                      </div>
                    ))}

                    {isLoading && (
                      <div className="flex justify-start animate-fade-in">
                        <div className="bg-white border border-[#EAE1D3] px-3.5 py-2.5 rounded-2xl rounded-bl-sm shadow-2xs flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#9E1830] animate-bounce [animation-delay:-0.3s]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C89B3C] animate-bounce [animation-delay:-0.15s]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#9E1830] animate-bounce" />
                        </div>
                      </div>
                    )}

                  </div>

                  {/* Input Form */}
                  <form
                    onSubmit={handleSendMessage}
                    className="px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-3 bg-white border-t border-[#EAE1D3] flex items-center gap-2 shrink-0"
                  >
                    <input
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder="Ask about rose agarbatti, camphor, burn time..."
                      className="min-w-0 flex-1 px-3.5 py-2.5 bg-[#FAF7F0] border border-[#EAE1D3] rounded-btn text-base sm:text-xs text-[#302923] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#9E1830]"
                    />
                    <button
                      type="submit"
                      disabled={!inputText.trim() || isLoading}
                      className="w-9 h-9 rounded-full bg-[#9E1830] hover:bg-[#7A1224] disabled:opacity-40 text-white flex items-center justify-center shrink-0 shadow-sm transition-all active:scale-95"
                      aria-label="Send message"
                    >
                      <Send size={14} />
                    </button>
                  </form>
                </>
              )}
            </>
          )}
        </div>
      )}
    </>
  );
}
