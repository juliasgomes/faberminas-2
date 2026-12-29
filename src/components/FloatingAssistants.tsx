import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, MessageCircle, Send, X } from 'lucide-react';
import { ChatbotRule, Product, SiteTexts } from '../types';
import { onlyDigits } from '../utils/helpers';
import { getEffectiveChatbotRules, matchChatbotReply } from '../utils/chatbotEngine';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  showWhatsCta?: boolean;
  customWhatsText?: string;
  matchedProducts?: Product[];
}

interface FloatingAssistantsProps {
  whatsapp: string;
  chatbotTexts: SiteTexts['chatbot'];
  chatbotRules?: ChatbotRule[];
  products?: Product[];
  floatingWhatsMessage: string;
  onSelectProduct?: (product: Product) => void;
}

export const FloatingAssistants: React.FC<FloatingAssistantsProps> = ({
  whatsapp,
  chatbotTexts,
  chatbotRules,
  products = [],
  floatingWhatsMessage,
  onSelectProduct
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    { id: 'greeting', sender: 'bot', text: chatbotTexts.greeting }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const chatDialogRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const updatePositionRef = useRef<() => void>(() => {});

  useEffect(() => {
    const FOOTER_GAP = 16;
    const HEADER_GAP = 12;
    const STACK_GAP = 12;
    let rafId: number | null = null;
    let lastLift = -1;
    let lastMaxChatHeight = -1;
    let observedFooter: HTMLElement | null = null;
    let observedHeader: HTMLElement | null = null;

    const applyPosition = () => {
      rafId = null;
      const container = containerRef.current;
      if (!container) return;

      const footer = document.querySelector('footer');
      const header = document.querySelector('header');
      const baseBottom = parseFloat(window.getComputedStyle(container).bottom) || 24;
      const viewportHeight = window.innerHeight;
      const headerBottomLimit = header
        ? Math.max(0, header.getBoundingClientRect().bottom) + HEADER_GAP
        : HEADER_GAP;

      const desiredLift = footer
        ? Math.max(
            0,
            Math.round(viewportHeight - footer.getBoundingClientRect().top + FOOTER_GAP - baseBottom)
          )
        : 0;

      const chatEl = chatDialogRef.current;
      if (chatEl) {
        const isSideBySide = window.innerWidth >= 640;
        const controlsHeight = isSideBySide ? 0 : (controlsRef.current?.offsetHeight || 68) + STACK_GAP;
        const availableWithDesiredLift =
          viewportHeight - baseBottom - desiredLift - headerBottomLimit;
        const nextMaxChatHeight = Math.max(
          180,
          Math.min(
            Math.floor(viewportHeight * 0.88),
            Math.floor(availableWithDesiredLift - controlsHeight)
          )
        );
        if (nextMaxChatHeight !== lastMaxChatHeight) {
          chatEl.style.maxHeight = `${nextMaxChatHeight}px`;
          lastMaxChatHeight = nextMaxChatHeight;
        }
      } else {
        lastMaxChatHeight = -1;
      }

      const containerHeight = container.offsetHeight;
      const finalLift = desiredLift;

      // Mantém a visibilidade limpa: quando o topo ultrapassa o cabeçalho em telas baixas/mobile,
      // o conjunto desliza por trás do <header> (z-40) sem jamais cobrir cabeçalho nem rodapé.
      const topAfterLift = viewportHeight - baseBottom - containerHeight - finalLift;
      const fullyBehindHeader =
        viewportHeight - baseBottom - finalLift <= (header ? Math.max(0, header.getBoundingClientRect().bottom) : 0);

      if (finalLift !== lastLift) {
        container.style.transform =
          finalLift > 0 ? `translate3d(0, -${finalLift}px, 0)` : 'translate3d(0, 0, 0)';
        lastLift = finalLift;
      }

      container.style.pointerEvents = fullyBehindHeader ? 'none' : '';
      container.style.visibility = fullyBehindHeader && topAfterLift < 0 ? 'hidden' : '';
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(applyPosition);
    };

    updatePositionRef.current = () => {
      lastLift = -1;
      lastMaxChatHeight = -1;
      applyPosition();
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleUpdate) : null;

    const syncObservedLandmarks = (forceUpdate = false) => {
      const footer = document.querySelector('footer');
      const header = document.querySelector('header');
      let changed = false;

      if (footer !== observedFooter) {
        if (observedFooter && resizeObserver) resizeObserver.unobserve(observedFooter);
        observedFooter = footer;
        if (observedFooter && resizeObserver) resizeObserver.observe(observedFooter);
        changed = true;
      }

      if (header !== observedHeader) {
        if (observedHeader && resizeObserver) resizeObserver.unobserve(observedHeader);
        observedHeader = header;
        if (observedHeader && resizeObserver) resizeObserver.observe(observedHeader);
        changed = true;
      }

      if (forceUpdate || changed) {
        scheduleUpdate();
      }
    };

    if (resizeObserver) {
      resizeObserver.observe(document.documentElement);
      if (containerRef.current) resizeObserver.observe(containerRef.current);
    }

    const mutationObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => syncObservedLandmarks(false))
        : null;
    if (mutationObserver) {
      mutationObserver.observe(document.body, { childList: true, subtree: true });
    }

    const handleHashChange = () => syncObservedLandmarks(true);

    syncObservedLandmarks(true);
    applyPosition();

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('load', scheduleUpdate);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('load', scheduleUpdate);
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
    };
  }, []);

  useEffect(() => {
    updatePositionRef.current();
  }, [isOpen]);

  const effectiveRules = useMemo(
    () => getEffectiveChatbotRules(chatbotTexts, chatbotRules),
    [chatbotTexts, chatbotRules]
  );

  const quickReplies = useMemo(
    () =>
      effectiveRules.filter((r) => r.showQuickButton !== false && r.label.trim() !== ''),
    [effectiveRules]
  );

  const hasUserMessage = useMemo(
    () => messages.some((m) => m.sender === 'user'),
    [messages]
  );

  const chipsRef = useRef<HTMLDivElement>(null);
  const [chipsScrollState, setChipsScrollState] = useState({ left: false, right: false });
  const chipsDragRef = useRef<{ active: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false
  });

  const updateChipsScrollState = () => {
    const el = chipsRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const nextLeft = el.scrollLeft > 2;
    const nextRight = maxScroll - el.scrollLeft > 2;
    setChipsScrollState((prev) =>
      prev.left === nextLeft && prev.right === nextRight ? prev : { left: nextLeft, right: nextRight }
    );
  };

  useEffect(() => {
    if (!isOpen || !hasUserMessage || quickReplies.length === 0) return;
    const el = chipsRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth) return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };

    const handleScroll = () => updateChipsScrollState();
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateChipsScrollState) : null;
    resizeObserver?.observe(el);

    el.addEventListener('wheel', handleWheel, { passive: false });
    el.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    const raf = window.requestAnimationFrame(updateChipsScrollState);

    return () => {
      window.cancelAnimationFrame(raf);
      el.removeEventListener('wheel', handleWheel);
      el.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      resizeObserver?.disconnect();
    };
  }, [isOpen, hasUserMessage, quickReplies.length]);

  const scrollChipsBy = (direction: -1 | 1) => {
    const el = chipsRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 170, behavior: 'smooth' });
  };

  const handleChipsMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = chipsRef.current;
    if (!el || e.button !== 0) return;
    chipsDragRef.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      moved: false
    };
  };

  const handleChipsMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = chipsRef.current;
    const drag = chipsDragRef.current;
    if (!el || !drag.active) return;
    const dx = e.clientX - drag.startX;
    if (Math.abs(dx) > 5) {
      drag.moved = true;
    }
    if (drag.moved) {
      el.scrollLeft = drag.scrollLeft - dx;
    }
  };

  const stopChipsDrag = () => {
    chipsDragRef.current.active = false;
  };

  const whatsDigits = onlyDigits(whatsapp);
  const buildWhatsUrl = (customText?: string) =>
    `https://wa.me/${whatsDigits}?text=${encodeURIComponent(
      (customText || floatingWhatsMessage || 'Olá! Vim pelo site da FaberMinas.').trim()
    )}`;

  // Mantém a saudação reativa se for editada no painel #/admin
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 0) {
        return [{ id: 'greeting', sender: 'bot', text: chatbotTexts.greeting }];
      }
      if (prev[0].id === 'greeting' && prev[0].text !== chatbotTexts.greeting) {
        return [{ ...prev[0], text: chatbotTexts.greeting }, ...prev.slice(1)];
      }
      return prev;
    });
  }, [chatbotTexts.greeting]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const appendReply = (
    userText: string,
    replyText: string,
    showWhatsCta = true,
    customWhatsText?: string,
    matchedProducts?: Product[]
  ) => {
    const now = Date.now();
    setMessages((prev) => [
      ...prev,
      { id: `u-${now}`, sender: 'user', text: userText },
      {
        id: `b-${now + 1}`,
        sender: 'bot',
        text: replyText,
        showWhatsCta,
        customWhatsText,
        matchedProducts
      }
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    setInputValue('');
    const result = matchChatbotReply(trimmed, chatbotTexts, effectiveRules, products);
    const contextWhats = `${floatingWhatsMessage}\n\nDúvida: ${trimmed}`;
    appendReply(
      trimmed,
      result.reply,
      result.matchType !== 'greeting',
      contextWhats,
      result.matchedProducts
    );
  };

  return (
    <div
      ref={containerRef}
      className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 flex flex-col items-end gap-3 z-30 will-change-transform ${
        isOpen ? 'sm:flex-row sm:items-end' : ''
      }`}
    >
      {/* Card Flutuante do Chatbot */}
      {isOpen && (
        <div
          ref={chatDialogRef}
          role="dialog"
          aria-label={chatbotTexts.title}
          className="w-[calc(100vw-2rem)] sm:w-[400px] h-[min(88vh,720px)] max-h-[88vh] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-fade-in"
        >
          {/* Cabeçalho #004d61 */}
          <div className="bg-[#004d61] text-white px-4 py-3.5 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 8V4H8" />
                  <rect width="16" height="12" x="4" y="8" rx="3" />
                  <path d="M2 14h2" />
                  <path d="M20 14h2" />
                  <path d="M9 13v2" />
                  <path d="M15 13v2" />
                </svg>
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold leading-tight truncate">
                  {chatbotTexts.title}
                </h2>
                <p className="text-[11px] text-white/80 truncate">
                  {chatbotTexts.subtitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Fechar assistente"
              className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center transition cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Corpo das mensagens */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-4 space-y-3 bg-[#F8FAFC]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line shadow-2xs ${
                    msg.sender === 'user'
                      ? 'bg-[#004d61] text-white rounded-br-sm'
                      : 'bg-white text-slate-700 border border-slate-200 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
                {msg.sender === 'bot' && msg.matchedProducts && msg.matchedProducts.length > 0 && onSelectProduct && (
                  <div className="mt-1.5 flex flex-col gap-1 w-full max-w-[88%]">
                    {msg.matchedProducts.map((prod) => (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => {
                          onSelectProduct(prod);
                          setIsOpen(false);
                        }}
                        className="text-left px-3 py-1.5 rounded-xl bg-white hover:bg-[#eef5f7] border border-[#004d61]/25 text-xs font-semibold text-[#004d61] transition cursor-pointer truncate"
                      >
                        Ver: {prod.name}{prod.sku ? ` (${prod.sku})` : ''}
                      </button>
                    ))}
                  </div>
                )}
                {msg.sender === 'bot' && msg.showWhatsCta && (
                  <a
                    href={buildWhatsUrl(msg.customWhatsText)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#004d61] hover:bg-[#003a49] text-white text-xs font-bold shadow-xs transition cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{chatbotTexts.whatsappContinueLabel}</span>
                  </a>
                )}
              </div>
            ))}

            {/* Botões de Resposta Rápida configuráveis no #/admin (estado inicial) */}
            {!hasUserMessage && quickReplies.length > 0 && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                {quickReplies.map((qr) => (
                  <button
                    key={qr.id}
                    type="button"
                    onClick={() => appendReply(qr.label, qr.answer, true)}
                    className="text-left text-[11px] sm:text-xs font-semibold px-3 py-1.5 rounded-xl bg-white hover:bg-[#eef5f7] text-[#004d61] border border-[#004d61]/25 transition cursor-pointer shadow-2xs"
                  >
                    {qr.label}
                  </button>
                ))}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Barra horizontal de cápsulas após a primeira mensagem enviada */}
          {hasUserMessage && quickReplies.length > 0 && (
            <div className="relative bg-white border-t border-slate-200 flex items-center shrink-0">
              {chipsScrollState.left && (
                <button
                  type="button"
                  onClick={() => scrollChipsBy(-1)}
                  aria-label="Ver sugestões anteriores"
                  className="ml-1.5 w-6 h-6 rounded-full bg-white hover:bg-[#eef5f7] text-[#004d61] border border-[#004d61]/25 shadow-xs flex items-center justify-center shrink-0 cursor-pointer transition"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
              )}
              <div
                ref={chipsRef}
                onMouseDown={handleChipsMouseDown}
                onMouseMove={handleChipsMouseMove}
                onMouseUp={stopChipsDrag}
                onMouseLeave={stopChipsDrag}
                className="flex-1 min-w-0 px-2.5 py-2 flex flex-nowrap overflow-x-auto gap-2 select-none cursor-grab active:cursor-grabbing [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
              >
                {quickReplies.map((qr) => (
                  <button
                    key={qr.id}
                    type="button"
                    onClick={() => {
                      if (chipsDragRef.current.moved) {
                        chipsDragRef.current.moved = false;
                        return;
                      }
                      appendReply(qr.label, qr.answer, true);
                    }}
                    className="whitespace-nowrap shrink-0 text-[11px] sm:text-xs font-semibold px-3 py-1.5 rounded-xl bg-white hover:bg-[#eef5f7] text-[#004d61] border border-[#004d61]/25 transition cursor-pointer shadow-2xs"
                  >
                    {qr.label}
                  </button>
                ))}
              </div>
              {chipsScrollState.right && (
                <button
                  type="button"
                  onClick={() => scrollChipsBy(1)}
                  aria-label="Ver mais sugestões"
                  className="mr-1.5 w-6 h-6 rounded-full bg-white hover:bg-[#eef5f7] text-[#004d61] border border-[#004d61]/25 shadow-xs flex items-center justify-center shrink-0 cursor-pointer transition"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Input de Pergunta */}
          <form
            onSubmit={handleSubmit}
            className={`p-2.5 bg-white border-t flex items-center gap-2 shrink-0 ${
              hasUserMessage && quickReplies.length > 0 ? 'border-slate-100' : 'border-slate-200'
            }`}
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={chatbotTexts.inputPlaceholder}
              aria-label={chatbotTexts.inputPlaceholder}
              className="flex-1 min-w-0 px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#004d61] text-slate-800 placeholder:text-slate-400"
            />
            <button
              type="submit"
              aria-label="Enviar mensagem"
              className="w-9 h-9 rounded-xl bg-[#004d61] hover:bg-[#003a49] text-white flex items-center justify-center transition cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      <div
        ref={controlsRef}
        className={`flex items-end gap-3 shrink-0 ${
          isOpen ? 'flex-row items-center sm:flex-col sm:items-end' : 'flex-col'
        }`}
      >
      {/* Botão Superior: Chatbot (58px × 58px, #004d61) */}
      <div className="relative group flex items-center">
        {!isOpen && chatbotTexts.tooltip && (
          <span
            role="tooltip"
            className="pointer-events-none opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0 transition-all duration-200 mr-3 px-3 py-1.5 rounded-lg bg-[#004d61] text-white text-xs font-semibold whitespace-nowrap shadow-lg hidden sm:inline-block"
          >
            {chatbotTexts.tooltip}
          </span>
        )}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isOpen ? 'Fechar assistente' : chatbotTexts.tooltip || 'Assistente FaberMinas'}
          aria-expanded={isOpen}
          title={chatbotTexts.tooltip || 'Assistente FaberMinas'}
          className="w-[58px] h-[58px] rounded-full bg-[#004d61] hover:bg-[#003a49] text-white shadow-xl border-2 border-white flex items-center justify-center transition-transform duration-200 hover:scale-105 cursor-pointer"
        >
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <svg
              className="w-7 h-7"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 8V4H8" />
              <rect width="16" height="12" x="4" y="8" rx="3" />
              <path d="M2 14h2" />
              <path d="M20 14h2" />
              <path d="M9 13v2" />
              <path d="M15 13v2" />
            </svg>
          )}
        </button>
      </div>

      {/* Botão Inferior: WhatsApp (68px × 68px, #004d61) */}
      <a
        href={buildWhatsUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar pelo WhatsApp"
        title="Falar no WhatsApp"
        className="whatsapp-float-anim w-[68px] h-[68px] rounded-full bg-[#004d61] hover:bg-[#003a49] text-white border-2 border-white shadow-2xl flex items-center justify-center transition-transform duration-200 hover:scale-105 cursor-pointer"
      >
        <svg
          className="w-9 h-9"
          viewBox="0 0 32 32"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M16.01 3C8.84 3 3 8.83 3 16c0 2.5.71 4.92 2.04 7.02L3.3 28.7l5.86-1.71A12.94 12.94 0 0 0 16.01 29C23.17 29 29 23.17 29 16S23.17 3 16.01 3Zm0 23.62c-2.17 0-4.29-.58-6.13-1.69l-.44-.26-3.48 1.02 1.05-3.39-.29-.46A10.55 10.55 0 0 1 5.38 16c0-5.86 4.77-10.62 10.63-10.62 5.85 0 10.61 4.76 10.61 10.62 0 5.86-4.76 10.62-10.61 10.62Zm5.82-7.95c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.72.16-.21.32-.82 1.03-1.01 1.24-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.89-1.78-2.21-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.72-.98-2.36-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66 0 1.56 1.14 3.07 1.3 3.29.16.21 2.25 3.43 5.44 4.81.76.33 1.35.53 1.82.67.76.24 1.46.21 2.01.13.61-.09 1.88-.77 2.15-1.51.26-.74.26-1.38.18-1.51-.08-.13-.29-.21-.61-.37Z" />
        </svg>
      </a>
      </div>
    </div>
  );
};
