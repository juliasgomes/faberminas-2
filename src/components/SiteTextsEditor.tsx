import React, { useMemo, useState } from 'react';
import {
  CheckCircle,
  MessageCircle,
  Plus,
  RotateCcw,
  Trash2,
  Type
} from 'lucide-react';
import { ChatbotRule, Differential, FaqItem, SiteData, SiteTexts } from '../types';
import {
  DEFAULT_CHATBOT_RULES,
  DEFAULT_SITE_TEXTS,
  formatWhatsAppTemplate,
  resolveSiteTexts
} from '../data/defaultSiteData';
import { getEffectiveChatbotRules, matchChatbotReply } from '../utils/chatbotEngine';

interface SiteTextsEditorProps {
  siteData: SiteData;
  onSave: (nextData: SiteData, message: string) => void;
}

type EditorSection =
  | 'header'
  | 'home'
  | 'catalog'
  | 'product'
  | 'footer'
  | 'chatbot'
  | 'whatsapp';

export const SiteTextsEditor: React.FC<SiteTextsEditorProps> = ({
  siteData,
  onSave
}) => {
  const [draftTexts, setDraftTexts] = useState<SiteTexts>(() => resolveSiteTexts(siteData));
  const [draftContacts, setDraftContacts] = useState(() => ({
    legalName: siteData.legalName,
    cnpj: siteData.cnpj,
    address: siteData.address,
    phone: siteData.phone,
    whatsapp: siteData.whatsapp,
    email: siteData.email,
    instagram: siteData.instagram
  }));
  const [draftDiffs, setDraftDiffs] = useState<Differential[]>(() =>
    (siteData.differentials || []).map((d) => ({ ...d }))
  );
  const [activeSection, setActiveSection] = useState<EditorSection>('whatsapp');
  const [chatbotTestQuery, setChatbotTestQuery] = useState('');

  const updateGroup = <K extends keyof Omit<SiteTexts, 'faqItems' | 'chatbotRules'>>(
    group: K,
    key: keyof SiteTexts[K],
    value: string
  ) => {
    setDraftTexts((prev) => ({
      ...prev,
      [group]: {
        ...prev[group],
        [key]: value
      }
    }));
  };

  const updateFaq = (index: number, patch: Partial<FaqItem>) => {
    setDraftTexts((prev) => {
      const next = [...prev.faqItems];
      next[index] = { ...next[index], ...patch };
      return { ...prev, faqItems: next };
    });
  };

  const addFaq = () => {
    setDraftTexts((prev) => ({
      ...prev,
      faqItems: [
        ...prev.faqItems,
        {
          question: 'Nova pergunta frequente',
          answer: 'Escreva aqui a resposta objetiva para o cliente.'
        }
      ]
    }));
  };

  const removeFaq = (index: number) => {
    setDraftTexts((prev) => ({
      ...prev,
      faqItems: prev.faqItems.filter((_, i) => i !== index)
    }));
  };

  const updateDiff = (index: number, patch: Partial<Differential>) => {
    setDraftDiffs((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], ...patch };
      return next;
    });
  };

  const currentChatbotRules = useMemo(
    () => getEffectiveChatbotRules(draftTexts.chatbot, draftTexts.chatbotRules),
    [draftTexts.chatbot, draftTexts.chatbotRules]
  );

  const updateChatbotRule = (index: number, patch: Partial<ChatbotRule>) => {
    setDraftTexts((prev) => {
      const baseRules = getEffectiveChatbotRules(prev.chatbot, prev.chatbotRules);
      const next = [...baseRules];
      next[index] = { ...next[index], ...patch };
      return { ...prev, chatbotRules: next };
    });
  };

  const addChatbotRule = () => {
    setDraftTexts((prev) => {
      const baseRules = getEffectiveChatbotRules(prev.chatbot, prev.chatbotRules);
      if (baseRules.length >= 25) return prev;
      return {
        ...prev,
        chatbotRules: [
          ...baseRules,
          {
            id: `rule-${Date.now()}`,
            label: 'Nova pergunta rápida',
            keywords: 'palavra1, palavra2, sinonimo',
            answer: 'Escreva aqui a resposta automática para esta dúvida.',
            showQuickButton: true
          }
        ]
      };
    });
  };

  const removeChatbotRule = (index: number) => {
    setDraftTexts((prev) => {
      const baseRules = getEffectiveChatbotRules(prev.chatbot, prev.chatbotRules);
      return {
        ...prev,
        chatbotRules: baseRules.filter((_, i) => i !== index)
      };
    });
  };

  const chatbotTestResult = useMemo(() => {
    if (!chatbotTestQuery.trim()) return null;
    return matchChatbotReply(
      chatbotTestQuery,
      draftTexts.chatbot,
      currentChatbotRules,
      siteData.products
    );
  }, [chatbotTestQuery, draftTexts.chatbot, currentChatbotRules, siteData.products]);

  const handleSaveAll = () => {
    const cleanFaqs = draftTexts.faqItems
      .filter((f) => f.question.trim() !== '')
      .slice(0, 15);
    const cleanRules = currentChatbotRules
      .filter((r) => r.answer.trim() !== '')
      .slice(0, 25)
      .map((r, idx) => ({
        ...r,
        id: r.id || `rule-${idx + 1}`,
        label: r.label.trim() || `Pergunta ${idx + 1}`,
        keywords: r.keywords.trim(),
        answer: r.answer.trim(),
        showQuickButton: r.showQuickButton !== false
      }));

    const finalRules =
      cleanRules.length > 0 ? cleanRules : DEFAULT_CHATBOT_RULES.map((r) => ({ ...r }));

    const nextChatbot = { ...draftTexts.chatbot };
    const quickOnes = finalRules.filter((r) => r.showQuickButton !== false);
    if (quickOnes[0]) {
      nextChatbot.quickReply1Label = quickOnes[0].label;
      nextChatbot.quickReply1Answer = quickOnes[0].answer;
    }
    if (quickOnes[1]) {
      nextChatbot.quickReply2Label = quickOnes[1].label;
      nextChatbot.quickReply2Answer = quickOnes[1].answer;
    }
    if (quickOnes[2]) {
      nextChatbot.quickReply3Label = quickOnes[2].label;
      nextChatbot.quickReply3Answer = quickOnes[2].answer;
    }
    if (quickOnes[3]) {
      nextChatbot.quickReply4Label = quickOnes[3].label;
      nextChatbot.quickReply4Answer = quickOnes[3].answer;
    }

    const nextData: SiteData = {
      ...siteData,
      ...draftContacts,
      differentials: draftDiffs,
      siteTexts: {
        ...draftTexts,
        chatbot: nextChatbot,
        faqItems: cleanFaqs.length > 0 ? cleanFaqs : DEFAULT_SITE_TEXTS.faqItems,
        chatbotRules: finalRules
      }
    };
    onSave(nextData, 'Textos do site e mensagens de WhatsApp salvos!');
  };

  const handleResetTexts = () => {
    setDraftTexts({
      header: { ...DEFAULT_SITE_TEXTS.header },
      quoteDrawer: { ...DEFAULT_SITE_TEXTS.quoteDrawer },
      home: { ...DEFAULT_SITE_TEXTS.home },
      catalog: { ...DEFAULT_SITE_TEXTS.catalog },
      productPage: { ...DEFAULT_SITE_TEXTS.productPage },
      footer: { ...DEFAULT_SITE_TEXTS.footer },
      chatbot: { ...DEFAULT_SITE_TEXTS.chatbot },
      whatsappTemplates: { ...DEFAULT_SITE_TEXTS.whatsappTemplates },
      faqItems: DEFAULT_SITE_TEXTS.faqItems.map((i) => ({ ...i })),
      chatbotRules: DEFAULT_CHATBOT_RULES.map((r) => ({ ...r }))
    });
  };

  const quotePreview = useMemo(() => {
    const sample1 = formatWhatsAppTemplate(draftTexts.whatsappTemplates.quoteItemFormat, {
      qty: 2,
      name: 'Colar Cervical de Espuma G',
      sku: 'MSO71',
      spec: 'Tamanho G',
      measures: 'G'
    });
    const sample2 = formatWhatsAppTemplate(draftTexts.whatsappTemplates.quoteItemFormat, {
      qty: 5,
      name: 'Splint Intranasal',
      sku: 'MSO55',
      spec: 'Caixa com 10 un.',
      measures: 'Padrão'
    });
    return [
      draftTexts.whatsappTemplates.quoteHeader.trim(),
      `${sample1}\n${sample2}`,
      draftTexts.whatsappTemplates.quoteFooter.trim()
    ]
      .filter(Boolean)
      .join('\n\n');
  }, [draftTexts.whatsappTemplates]);

  const singleProductPreview = useMemo(
    () =>
      formatWhatsAppTemplate(draftTexts.whatsappTemplates.singleProduct, {
        qty: 3,
        name: 'Tala Metálica Imobilizadora',
        sku: 'MH00467',
        measures: '18x2,5 cm'
      }),
    [draftTexts.whatsappTemplates.singleProduct]
  );

  const sectionButtons: Array<{ id: EditorSection; label: string }> = [
    { id: 'whatsapp', label: 'Mensagens WhatsApp' },
    { id: 'chatbot', label: 'Chatbot' },
    { id: 'header', label: 'Global & Cabeçalho' },
    { id: 'home', label: 'Página Inicial & FAQ' },
    { id: 'catalog', label: 'Catálogo (#/produtos)' },
    { id: 'product', label: 'Página de Produto' },
    { id: 'footer', label: 'Rodapé & Contatos' }
  ];

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-[#004d61] focus:ring-2 focus:ring-[#004d61]/15 text-sm text-slate-800 transition';
  const labelCls = 'block text-xs font-bold text-slate-700 mb-1';

  return (
    <div className="space-y-6">
      {/* Cabeçalho da aba */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#004d61]">
            <Type className="w-5 h-5" />
            <h2 className="text-lg sm:text-xl font-extrabold">
              Textos do Site &amp; Mensagens de WhatsApp
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            Edite todos os textos visíveis do site, perguntas frequentes (FAQ), respostas do chatbot e os modelos dinâmicos de mensagem enviados para o WhatsApp sem alterar código.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleResetTexts}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Padrão dos Textos</span>
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#004d61] hover:bg-[#003a49] text-white text-sm font-bold shadow-sm cursor-pointer"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Salvar Alterações</span>
          </button>
        </div>
      </div>

      {/* Sub-navegação por seção */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {sectionButtons.map((sec) => (
          <button
            key={sec.id}
            type="button"
            onClick={() => setActiveSection(sec.id)}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
              activeSection === sec.id
                ? 'bg-[#004d61] text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-[#004d61]/40'
            }`}
          >
            {sec.label}
          </button>
        ))}
      </div>

      {/* CONTEÚDO DA SEÇÃO ATIVA */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-2xs space-y-6">
        {activeSection === 'whatsapp' && (
          <div className="space-y-6">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-[#eef5f7] border border-[#004d61]/15">
              <MessageCircle className="w-5 h-5 text-[#004d61] shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-[#004d61] leading-relaxed">
                <strong>Variáveis disponíveis:</strong> use{' '}
                <code className="px-1.5 py-0.5 rounded bg-white font-mono text-xs">{'{qty}'}</code>,{' '}
                <code className="px-1.5 py-0.5 rounded bg-white font-mono text-xs">{'{name}'}</code>,{' '}
                <code className="px-1.5 py-0.5 rounded bg-white font-mono text-xs">{'{sku}'}</code> e{' '}
                <code className="px-1.5 py-0.5 rounded bg-white font-mono text-xs">{'{measures}'}</code>. Eles são preenchidos automaticamente com os dados do produto ou da cesta.
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className={labelCls}>
                    Botão Flutuante / Contato Direto
                  </label>
                  <textarea
                    rows={3}
                    value={draftTexts.whatsappTemplates.floatingContact}
                    onChange={(e) =>
                      updateGroup('whatsappTemplates', 'floatingContact', e.target.value)
                    }
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>
                    Cesta de Cotação — Cabeçalho / Introdução
                  </label>
                  <input
                    type="text"
                    value={draftTexts.whatsappTemplates.quoteHeader}
                    onChange={(e) =>
                      updateGroup('whatsappTemplates', 'quoteHeader', e.target.value)
                    }
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>
                    Cesta de Cotação — Formato de cada item ({'{qty}'}, {'{name}'}, {'{sku}'})
                  </label>
                  <input
                    type="text"
                    value={draftTexts.whatsappTemplates.quoteItemFormat}
                    onChange={(e) =>
                      updateGroup('whatsappTemplates', 'quoteItemFormat', e.target.value)
                    }
                    className={`${inputCls} font-mono text-xs`}
                  />
                </div>

                <div>
                  <label className={labelCls}>
                    Cesta de Cotação — Encerramento / Rodapé
                  </label>
                  <input
                    type="text"
                    value={draftTexts.whatsappTemplates.quoteFooter}
                    onChange={(e) =>
                      updateGroup('whatsappTemplates', 'quoteFooter', e.target.value)
                    }
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>
                    Cotação Rápida de Produto Único ({'{qty}'}, {'{name}'}, {'{sku}'}, {'{measures}'})
                  </label>
                  <textarea
                    rows={4}
                    value={draftTexts.whatsappTemplates.singleProduct}
                    onChange={(e) =>
                      updateGroup('whatsappTemplates', 'singleProduct', e.target.value)
                    }
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>
                    Estado Vazio do Catálogo (consulta de disponibilidade)
                  </label>
                  <input
                    type="text"
                    value={draftTexts.whatsappTemplates.emptyFilterTemplate}
                    onChange={(e) =>
                      updateGroup('whatsappTemplates', 'emptyFilterTemplate', e.target.value)
                    }
                    className={inputCls}
                  />
                </div>
              </div>

              {/* Pré-visualização ao vivo */}
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#f0fdf4] border border-emerald-200 space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    Prévia — Envio da Cesta de Cotação
                  </span>
                  <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-slate-800 bg-white rounded-xl p-3.5 border border-emerald-100 leading-relaxed">
                    {quotePreview}
                  </pre>
                </div>

                <div className="p-4 rounded-xl bg-[#f0fdf4] border border-emerald-200 space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    Prévia — Botão na Página do Produto
                  </span>
                  <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-slate-800 bg-white rounded-xl p-3.5 border border-emerald-100 leading-relaxed">
                    {singleProductPreview}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'chatbot' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Título do Widget</label>
                <input
                  type="text"
                  value={draftTexts.chatbot.title}
                  onChange={(e) => updateGroup('chatbot', 'title', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Tooltip do Botão (ao passar o mouse)</label>
                <input
                  type="text"
                  value={draftTexts.chatbot.tooltip}
                  onChange={(e) => updateGroup('chatbot', 'tooltip', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Subtítulo do Cabeçalho</label>
                <input
                  type="text"
                  value={draftTexts.chatbot.subtitle}
                  onChange={(e) => updateGroup('chatbot', 'subtitle', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Placeholder do Campo de Texto</label>
                <input
                  type="text"
                  value={draftTexts.chatbot.inputPlaceholder}
                  onChange={(e) => updateGroup('chatbot', 'inputPlaceholder', e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Mensagem de Saudação Inicial</label>
              <textarea
                rows={2}
                value={draftTexts.chatbot.greeting}
                onChange={(e) => updateGroup('chatbot', 'greeting', e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Resposta Padrão (quando não entende palavra-chave)</label>
                <textarea
                  rows={2}
                  value={draftTexts.chatbot.fallbackReply}
                  onChange={(e) => updateGroup('chatbot', 'fallbackReply', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Texto do Botão para WhatsApp</label>
                <input
                  type="text"
                  value={draftTexts.chatbot.whatsappContinueLabel}
                  onChange={(e) => updateGroup('chatbot', 'whatsappContinueLabel', e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="border-t border-slate-200 pt-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-[#004d61]">
                    Perguntas Automáticas e Palavras-Chave ({currentChatbotRules.length}/25)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    O assistente analisa acentos, radicais de palavras, sinônimos separados por vírgula e até nomes/SKU dos produtos cadastrados.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addChatbotRule}
                  disabled={currentChatbotRules.length >= 25}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#004d61] hover:bg-[#003a49] disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar Pergunta</span>
                </button>
              </div>

              {/* Simulador / Teste ao vivo de palavra-chave */}
              <div className="p-4 rounded-xl bg-[#eef5f7] border border-[#004d61]/20 space-y-2.5">
                <label className="block text-xs font-bold text-[#004d61]">
                  Testar inteligência do chatbot (digite como um cliente)
                </label>
                <input
                  type="text"
                  value={chatbotTestQuery}
                  onChange={(e) => setChatbotTestQuery(e.target.value)}
                  placeholder="Ex: vocês entregam em Contagem? / tem colar cervical? / aceita pix?"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#004d61]/25 bg-white text-sm text-slate-800 focus:outline-none focus:border-[#004d61]"
                />
                {chatbotTestResult && (
                  <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1.5 text-xs">
                    <div className="flex flex-wrap items-center gap-2 text-[#004d61] font-bold">
                      <span>
                        {chatbotTestResult.matchType === 'rule' && chatbotTestResult.matchedRule
                          ? `Regra ativada: ${chatbotTestResult.matchedRule.label}`
                          : chatbotTestResult.matchType === 'product'
                            ? 'Busca inteligente no catálogo de produtos'
                            : chatbotTestResult.matchType === 'greeting'
                              ? 'Saudação reconhecida'
                              : 'Resposta padrão (nenhuma palavra-chave encontrada)'}
                      </span>
                    </div>
                    <p className="text-slate-700 whitespace-pre-line leading-relaxed">
                      {chatbotTestResult.reply}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                {currentChatbotRules.map((rule, idx) => (
                  <div
                    key={rule.id || idx}
                    className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#004d61]">
                        Regra #{idx + 1}
                      </span>
                      <div className="flex items-center gap-4">
                        <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={rule.showQuickButton !== false}
                            onChange={(e) =>
                              updateChatbotRule(idx, { showQuickButton: e.target.checked })
                            }
                            className="rounded border-slate-300 text-[#004d61] focus:ring-[#004d61]"
                          />
                          <span>Botão rápido no chat</span>
                        </label>
                        {currentChatbotRules.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeChatbotRule(idx)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remover</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className={labelCls}>Pergunta / Rótulo do Botão</label>
                        <input
                          type="text"
                          value={rule.label}
                          onChange={(e) => updateChatbotRule(idx, { label: e.target.value })}
                          placeholder="Ex: Prazo de Entrega"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>
                          Palavras-chave (separadas por vírgula)
                        </label>
                        <input
                          type="text"
                          value={rule.keywords}
                          onChange={(e) => updateChatbotRule(idx, { keywords: e.target.value })}
                          placeholder="Ex: entrega, frete, prazo, motoboy, bh"
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>Resposta Automática</label>
                      <textarea
                        rows={2}
                        value={rule.answer}
                        onChange={(e) => updateChatbotRule(idx, { answer: e.target.value })}
                        placeholder="Escreva a resposta enviada pelo assistente..."
                        className={inputCls}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeSection === 'header' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold text-[#004d61] mb-3">
                Cabeçalho e Navegação
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Placeholder da Busca (Desktop)</label>
                  <input
                    type="text"
                    value={draftTexts.header.searchPlaceholder}
                    onChange={(e) => updateGroup('header', 'searchPlaceholder', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Placeholder da Busca (Mobile)</label>
                  <input
                    type="text"
                    value={draftTexts.header.mobileSearchPlaceholder}
                    onChange={(e) => updateGroup('header', 'mobileSearchPlaceholder', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Texto do Botão Buscar</label>
                  <input
                    type="text"
                    value={draftTexts.header.searchButtonLabel}
                    onChange={(e) => updateGroup('header', 'searchButtonLabel', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Rótulo do Botão da Cesta</label>
                  <input
                    type="text"
                    value={draftTexts.header.quoteButtonLabel}
                    onChange={(e) => updateGroup('header', 'quoteButtonLabel', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Link: Início</label>
                  <input
                    type="text"
                    value={draftTexts.header.navHome}
                    onChange={(e) => updateGroup('header', 'navHome', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Link: Produtos</label>
                  <input
                    type="text"
                    value={draftTexts.header.navProducts}
                    onChange={(e) => updateGroup('header', 'navProducts', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Link: Mais Populares</label>
                  <input
                    type="text"
                    value={draftTexts.header.navPopular}
                    onChange={(e) => updateGroup('header', 'navPopular', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Link: Sobre Nós</label>
                  <input
                    type="text"
                    value={draftTexts.header.navAbout}
                    onChange={(e) => updateGroup('header', 'navAbout', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Link: Localização</label>
                  <input
                    type="text"
                    value={draftTexts.header.navLocation}
                    onChange={(e) => updateGroup('header', 'navLocation', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Link: Contato</label>
                  <input
                    type="text"
                    value={draftTexts.header.navContact}
                    onChange={(e) => updateGroup('header', 'navContact', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Dropdown: Todos os Produtos</label>
                  <input
                    type="text"
                    value={draftTexts.header.allProductsLabel}
                    onChange={(e) => updateGroup('header', 'allProductsLabel', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-5">
              <h3 className="text-sm font-bold text-[#004d61] mb-3">
                Gaveta da Cesta de Cotação
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Título da Gaveta</label>
                  <input
                    type="text"
                    value={draftTexts.quoteDrawer.title}
                    onChange={(e) => updateGroup('quoteDrawer', 'title', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Botão Enviar no WhatsApp</label>
                  <input
                    type="text"
                    value={draftTexts.quoteDrawer.whatsappButtonLabel}
                    onChange={(e) => updateGroup('quoteDrawer', 'whatsappButtonLabel', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={labelCls}>Faixa de Confiança (CPF/CNPJ)</label>
                  <input
                    type="text"
                    value={draftTexts.quoteDrawer.trustBanner}
                    onChange={(e) => updateGroup('quoteDrawer', 'trustBanner', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Título (Cesta Vazia)</label>
                  <input
                    type="text"
                    value={draftTexts.quoteDrawer.emptyTitle}
                    onChange={(e) => updateGroup('quoteDrawer', 'emptyTitle', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Subtítulo (Cesta Vazia)</label>
                  <input
                    type="text"
                    value={draftTexts.quoteDrawer.emptySubtitle}
                    onChange={(e) => updateGroup('quoteDrawer', 'emptySubtitle', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Botão Formulário de Contato</label>
                  <input
                    type="text"
                    value={draftTexts.quoteDrawer.formButtonLabel}
                    onChange={(e) => updateGroup('quoteDrawer', 'formButtonLabel', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Botão Limpar Lista</label>
                  <input
                    type="text"
                    value={draftTexts.quoteDrawer.clearButtonLabel}
                    onChange={(e) => updateGroup('quoteDrawer', 'clearButtonLabel', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'home' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold text-[#004d61] mb-3">
                Carrossel de Mais Populares &amp; Seções
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Título — Mais Populares</label>
                  <input
                    type="text"
                    value={draftTexts.home.popularTitle}
                    onChange={(e) => updateGroup('home', 'popularTitle', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Link — Ver Catálogo Completo</label>
                  <input
                    type="text"
                    value={draftTexts.home.popularViewAllLabel}
                    onChange={(e) => updateGroup('home', 'popularViewAllLabel', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={labelCls}>Subtítulo — Mais Populares</label>
                  <input
                    type="text"
                    value={draftTexts.home.popularSubtitle}
                    onChange={(e) => updateGroup('home', 'popularSubtitle', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Rótulo Padrão — Banner Secundário</label>
                  <input
                    type="text"
                    value={draftTexts.home.secondaryBannerLabel}
                    onChange={(e) => updateGroup('home', 'secondaryBannerLabel', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Título — Localização</label>
                  <input
                    type="text"
                    value={draftTexts.home.locationTitle}
                    onChange={(e) => updateGroup('home', 'locationTitle', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={labelCls}>Subtítulo — Localização</label>
                  <input
                    type="text"
                    value={draftTexts.home.locationSubtitle}
                    onChange={(e) => updateGroup('home', 'locationSubtitle', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Botão — Abrir no Google Maps</label>
                  <input
                    type="text"
                    value={draftTexts.home.locationButtonLabel}
                    onChange={(e) => updateGroup('home', 'locationButtonLabel', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Título — Contato</label>
                  <input
                    type="text"
                    value={draftTexts.home.contactTitle}
                    onChange={(e) => updateGroup('home', 'contactTitle', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={labelCls}>Subtítulo — Contato</label>
                  <input
                    type="text"
                    value={draftTexts.home.contactSubtitle}
                    onChange={(e) => updateGroup('home', 'contactSubtitle', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Botão — Enviar Mensagem</label>
                  <input
                    type="text"
                    value={draftTexts.home.contactButtonLabel}
                    onChange={(e) => updateGroup('home', 'contactButtonLabel', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Mensagem de Sucesso do Formulário</label>
                  <input
                    type="text"
                    value={draftTexts.home.contactSuccessText}
                    onChange={(e) => updateGroup('home', 'contactSuccessText', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            {/* FAQ da Página Inicial */}
            <div className="border-t border-slate-200 pt-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#004d61]">
                  Dúvidas Rápidas (FAQ da Página Inicial)
                </h3>
                <button
                  type="button"
                  onClick={addFaq}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#eef5f7] hover:bg-[#dcebf0] text-[#004d61] text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar Pergunta</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Título da Seção de FAQ</label>
                  <input
                    type="text"
                    value={draftTexts.home.faqTitle}
                    onChange={(e) => updateGroup('home', 'faqTitle', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Subtítulo da Seção de FAQ</label>
                  <input
                    type="text"
                    value={draftTexts.home.faqSubtitle}
                    onChange={(e) => updateGroup('home', 'faqSubtitle', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="space-y-3">
                {draftTexts.faqItems.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#004d61]">
                        Pergunta #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFaq(idx)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remover</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => updateFaq(idx, { question: e.target.value })}
                      placeholder="Pergunta"
                      className={inputCls}
                    />
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) => updateFaq(idx, { answer: e.target.value })}
                      placeholder="Resposta exibida ao clicar na setinha"
                      className={inputCls}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Textos de diferenciais armazenados */}
            {draftDiffs.length > 0 && (
              <div className="border-t border-slate-200 pt-5 space-y-3">
                <h3 className="text-sm font-bold text-[#004d61]">
                  Textos de Diferenciais Operacionais (Configuração Global)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {draftDiffs.map((diff, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2"
                    >
                      <input
                        type="text"
                        value={diff.title}
                        onChange={(e) => updateDiff(idx, { title: e.target.value })}
                        placeholder="Título"
                        className={inputCls}
                      />
                      <input
                        type="text"
                        value={diff.desc}
                        onChange={(e) => updateDiff(idx, { desc: e.target.value })}
                        placeholder="Descrição"
                        className={inputCls}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeSection === 'catalog' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Título da Página</label>
              <input
                type="text"
                value={draftTexts.catalog.pageTitle}
                onChange={(e) => updateGroup('catalog', 'pageTitle', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Título da Sidebar de Filtros</label>
              <input
                type="text"
                value={draftTexts.catalog.sidebarTitle}
                onChange={(e) => updateGroup('catalog', 'sidebarTitle', e.target.value)}
                className={inputCls}
              />
            </div>
            <div className="md:col-span-2">
              <label className={labelCls}>Texto da Faixa Superior do Catálogo</label>
              <input
                type="text"
                value={draftTexts.catalog.slimBannerText}
                onChange={(e) => updateGroup('catalog', 'slimBannerText', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Seção: Categorias</label>
              <input
                type="text"
                value={draftTexts.catalog.sidebarCategoriesTitle}
                onChange={(e) => updateGroup('catalog', 'sidebarCategoriesTitle', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Seção: Tipos de Produto</label>
              <input
                type="text"
                value={draftTexts.catalog.sidebarSubTypesTitle}
                onChange={(e) => updateGroup('catalog', 'sidebarSubTypesTitle', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Opção: Todos os Produtos</label>
              <input
                type="text"
                value={draftTexts.catalog.allProductsLabel}
                onChange={(e) => updateGroup('catalog', 'allProductsLabel', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Botão: Limpar Filtros</label>
              <input
                type="text"
                value={draftTexts.catalog.clearFiltersLabel}
                onChange={(e) => updateGroup('catalog', 'clearFiltersLabel', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>CTA do Card de Produto</label>
              <input
                type="text"
                value={draftTexts.catalog.cardCtaLabel}
                onChange={(e) => updateGroup('catalog', 'cardCtaLabel', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Feedback ao Adicionar Item</label>
              <input
                type="text"
                value={draftTexts.catalog.cardAddedLabel}
                onChange={(e) => updateGroup('catalog', 'cardAddedLabel', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Título — Nenhum Item Encontrado</label>
              <input
                type="text"
                value={draftTexts.catalog.emptyTitle}
                onChange={(e) => updateGroup('catalog', 'emptyTitle', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Botão — WhatsApp (Estado Vazio)</label>
              <input
                type="text"
                value={draftTexts.catalog.emptyCtaLabel}
                onChange={(e) => updateGroup('catalog', 'emptyCtaLabel', e.target.value)}
                className={inputCls}
              />
            </div>
            <div className="md:col-span-2">
              <label className={labelCls}>Subtítulo — Nenhum Item Encontrado</label>
              <textarea
                rows={2}
                value={draftTexts.catalog.emptySubtitle}
                onChange={(e) => updateGroup('catalog', 'emptySubtitle', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Botão — Ver Todos (Estado Vazio)</label>
              <input
                type="text"
                value={draftTexts.catalog.emptyResetLabel}
                onChange={(e) => updateGroup('catalog', 'emptyResetLabel', e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
        )}

        {activeSection === 'product' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Botão Principal (WhatsApp)</label>
              <input
                type="text"
                value={draftTexts.productPage.whatsappCtaLabel}
                onChange={(e) => updateGroup('productPage', 'whatsappCtaLabel', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Botão Adicionar à Cesta</label>
              <input
                type="text"
                value={draftTexts.productPage.addToCartLabel}
                onChange={(e) => updateGroup('productPage', 'addToCartLabel', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Feedback — Adicionado à Cesta</label>
              <input
                type="text"
                value={draftTexts.productPage.addedToCartLabel}
                onChange={(e) => updateGroup('productPage', 'addedToCartLabel', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Título — Ficha Técnica</label>
              <input
                type="text"
                value={draftTexts.productPage.specsTitle}
                onChange={(e) => updateGroup('productPage', 'specsTitle', e.target.value)}
                className={inputCls}
              />
            </div>
            <div className="md:col-span-2">
              <label className={labelCls}>Faixa de Confiança</label>
              <input
                type="text"
                value={draftTexts.productPage.trustStrip}
                onChange={(e) => updateGroup('productPage', 'trustStrip', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Título — Produtos Recomendados</label>
              <input
                type="text"
                value={draftTexts.productPage.recommendedTitle}
                onChange={(e) => updateGroup('productPage', 'recommendedTitle', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Botão dos Recomendados</label>
              <input
                type="text"
                value={draftTexts.productPage.recommendedCtaLabel}
                onChange={(e) => updateGroup('productPage', 'recommendedCtaLabel', e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
        )}

        {activeSection === 'footer' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className={labelCls}>Descrição Institucional no Rodapé</label>
                <textarea
                  rows={2}
                  value={draftTexts.footer.description}
                  onChange={(e) => updateGroup('footer', 'description', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Razão Social / Nome</label>
                <input
                  type="text"
                  value={draftContacts.legalName}
                  onChange={(e) => setDraftContacts((p) => ({ ...p, legalName: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>CNPJ</label>
                <input
                  type="text"
                  value={draftContacts.cnpj}
                  onChange={(e) => setDraftContacts((p) => ({ ...p, cnpj: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Telefone Fixo</label>
                <input
                  type="text"
                  value={draftContacts.phone}
                  onChange={(e) => setDraftContacts((p) => ({ ...p, phone: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>WhatsApp (com DDD)</label>
                <input
                  type="text"
                  value={draftContacts.whatsapp}
                  onChange={(e) => setDraftContacts((p) => ({ ...p, whatsapp: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>E-mail</label>
                <input
                  type="email"
                  value={draftContacts.email}
                  onChange={(e) => setDraftContacts((p) => ({ ...p, email: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>URL do Instagram</label>
                <input
                  type="url"
                  value={draftContacts.instagram}
                  onChange={(e) => setDraftContacts((p) => ({ ...p, instagram: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>Endereço Completo</label>
                <textarea
                  rows={2}
                  value={draftContacts.address}
                  onChange={(e) => setDraftContacts((p) => ({ ...p, address: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Título Coluna Navegação</label>
                <input
                  type="text"
                  value={draftTexts.footer.navHeading}
                  onChange={(e) => updateGroup('footer', 'navHeading', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Título Coluna Contatos</label>
                <input
                  type="text"
                  value={draftTexts.footer.contactsHeading}
                  onChange={(e) => updateGroup('footer', 'contactsHeading', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Texto de Copyright</label>
                <input
                  type="text"
                  value={draftTexts.footer.copyrightText}
                  onChange={(e) => updateGroup('footer', 'copyrightText', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Link Política de Privacidade</label>
                <input
                  type="text"
                  value={draftTexts.footer.privacyLabel}
                  onChange={(e) => updateGroup('footer', 'privacyLabel', e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Rodapé com botão de salvar */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSaveAll}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#004d61] hover:bg-[#003a49] text-white text-sm font-bold shadow-md cursor-pointer"
        >
          <CheckCircle className="w-4 h-4" />
          <span>Salvar Textos e Mensagens</span>
        </button>
      </div>
    </div>
  );
};
