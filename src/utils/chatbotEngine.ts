import { ChatbotRule, Product, SiteTexts } from '../types';

const PORTUGUESE_STOPWORDS = new Set([
  'a', 'o', 'os', 'as', 'de', 'da', 'do', 'das', 'dos', 'e', 'ou', 'em',
  'no', 'na', 'nos', 'nas', 'um', 'uma', 'uns', 'umas', 'para', 'pra',
  'pro', 'por', 'com', 'sem', 'que', 'qual', 'quais', 'como', 'onde',
  'quando', 'voce', 'voces', 'vc', 'vcs', 'tem', 'têm', 'ter', 'faz',
  'fazem', 'fazer', 'eu', 'me', 'meu', 'minha', 'nosso', 'nossa', 'quero',
  'queria', 'gostaria', 'preciso', 'precisando', 'saber', 'sobre', 'pode',
  'podem', 'mais', 'muito', 'muita', 'pouco', 'isso', 'essa', 'esse',
  'esta', 'este', 'aqui', 'la', 'ai', 'ja', 'se', 'nao', 'sim', 'bom',
  'boa', 'oi', 'ola', 'alguem', 'ajuda', 'ajudar', 'duvida', 'favor'
]);

const GREETING_PATTERNS =
  /^(oi+|ola+|opa+|bom dia|boa tarde|boa noite|tudo bem|td bem|e ai|hello|hi|salve|hey)[\s!.,?]*$/;

export function normalizeChatText(value: string): string {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s/-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeChatText(value: string): string[] {
  return normalizeChatText(value)
    .split(/[\s/-]+/)
    .filter((tok) => tok.length >= 2 && !PORTUGUESE_STOPWORDS.has(tok));
}

export function getEffectiveChatbotRules(
  chatbotTexts: SiteTexts['chatbot'],
  chatbotRules?: ChatbotRule[]
): ChatbotRule[] {
  if (Array.isArray(chatbotRules) && chatbotRules.length > 0) {
    return chatbotRules
      .filter((r) => r && typeof r.answer === 'string' && r.answer.trim() !== '')
      .map((r, idx) => ({
        id: r.id || `rule-${idx + 1}`,
        label: String(r.label || '').trim(),
        keywords: String(r.keywords || '').trim(),
        answer: String(r.answer || '').trim(),
        showQuickButton: r.showQuickButton !== false
      }));
  }

  return [
    {
      id: 'rule-frete',
      label: chatbotTexts.quickReply1Label,
      keywords: 'frete, entrega, entregar, prazo, motoboy, bh, belo horizonte, regiao metropolitana, envio, enviar, taxa',
      answer: chatbotTexts.quickReply1Answer,
      showQuickButton: true
    },
    {
      id: 'rule-cotacao',
      label: chatbotTexts.quickReply2Label,
      keywords: 'cnpj, cpf, cotacao, cotar, orcamento, preco, valor, valores, comprar, compra, pedido, nota fiscal, nf, nfe',
      answer: chatbotTexts.quickReply2Answer,
      showQuickButton: true
    },
    {
      id: 'rule-produtos',
      label: chatbotTexts.quickReply3Label,
      keywords: 'splint, tala, colar, cervical, hospital, hospitalar, fralda, absorvente, curativo, descartavel, touca, malha, meia, ampola, isopor, mamadeira, produto, catalogo, estoque, material',
      answer: chatbotTexts.quickReply3Answer,
      showQuickButton: true
    },
    {
      id: 'rule-whatsapp',
      label: chatbotTexts.quickReply4Label,
      keywords: 'whats, whatsapp, zap, telefone, contato, atendente, humano, falar, ligar, numero',
      answer: chatbotTexts.quickReply4Answer,
      showQuickButton: true
    }
  ].filter((r) => r.label.trim() !== '' || r.answer.trim() !== '');
}

export interface ChatbotMatchResult {
  reply: string;
  matchedRule?: ChatbotRule;
  matchedProducts?: Product[];
  matchType: 'greeting' | 'rule' | 'product' | 'fallback';
}

function findMatchingProducts(rawInput: string, products: Product[]): Product[] {
  if (!products || products.length === 0) return [];
  const normInput = normalizeChatText(rawInput);
  const tokens = tokenizeChatText(rawInput).filter((t) => t.length >= 3);
  if (tokens.length === 0) return [];

  // Ignora termos genéricos demais que não apontam para um item específico
  const genericTerms = new Set([
    'frete', 'entrega', 'prazo', 'cnpj', 'cpf', 'cotacao', 'orcamento',
    'preco', 'valor', 'compra', 'comprar', 'whats', 'whatsapp', 'zap',
    'telefone', 'endereco', 'horario', 'pagamento', 'boleto', 'pix',
    'cartao', 'nota', 'fiscal', 'retirada', 'retirar', 'loja', 'bh',
    'belo', 'horizonte', 'produto', 'produtos', 'material', 'materiais',
    'hospitalar', 'hospital', 'clinica', 'catalogo', 'estoque', 'site'
  ]);
  const specificTokens = tokens.filter((t) => !genericTerms.has(t));
  if (specificTokens.length === 0) return [];

  const scored: Array<{ product: Product; score: number }> = [];

  for (const prod of products) {
    const skuNorm = normalizeChatText(prod.sku || '');
    const nameNorm = normalizeChatText(prod.name || '');
    const specNorm = normalizeChatText(prod.spec || '');
    let score = 0;

    if (skuNorm && skuNorm.length >= 3 && normInput.includes(skuNorm)) {
      score += 20;
    }

    let matchedSpecific = 0;
    for (const tok of specificTokens) {
      if (nameNorm.includes(tok)) {
        score += 5;
        matchedSpecific += 1;
      } else if (tok.length >= 4 && specNorm.includes(tok)) {
        score += 2;
        matchedSpecific += 1;
      }
    }

    if (score >= 5 && matchedSpecific > 0) {
      scored.push({ product: prod, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.product.id - b.product.id);
  return scored.slice(0, 3).map((s) => s.product);
}

export function matchChatbotReply(
  rawInput: string,
  chatbotTexts: SiteTexts['chatbot'],
  rules: ChatbotRule[],
  products: Product[] = []
): ChatbotMatchResult {
  const normInput = normalizeChatText(rawInput);

  if (!normInput) {
    return { reply: chatbotTexts.greeting, matchType: 'greeting' };
  }

  if (GREETING_PATTERNS.test(normInput)) {
    return {
      reply: `${chatbotTexts.greeting}\n\nVocê pode perguntar sobre entrega, CNPJ/CPF, horários, pagamento ou o nome de um produto!`,
      matchType: 'greeting'
    };
  }

  const inputTokens = tokenizeChatText(rawInput);

  let bestRule: ChatbotRule | undefined;
  let bestScore = 0;

  for (const rule of rules) {
    let score = 0;

    const keywordPhrases = (rule.keywords || '')
      .split(/[,;\n]+/)
      .map((kw) => normalizeChatText(kw))
      .filter(Boolean);

    for (const phrase of keywordPhrases) {
      if (!phrase) continue;
      const isMultiWord = phrase.includes(' ');
      if (isMultiWord) {
        if (normInput.includes(phrase)) {
          score += 12;
        }
        continue;
      }

      // Palavra exata no texto
      const exactRegex = new RegExp(`(^|\\s)${phrase}(\\s|$)`);
      if (exactRegex.test(normInput)) {
        score += 7;
        continue;
      }

      // Radical / prefixo em português (ex.: "entreg" <-> "entregar", "cotac" <-> "cotacao")
      if (phrase.length >= 4) {
        const prefix = phrase.slice(0, Math.min(phrase.length, 5));
        if (inputTokens.some((tok) => tok.startsWith(prefix) || (tok.length >= 4 && phrase.startsWith(tok.slice(0, Math.min(tok.length, 5)))))) {
          score += 4;
          continue;
        }
      }

      // Substring para termos longos
      if (phrase.length >= 5 && normInput.includes(phrase)) {
        score += 3;
      }
    }

    // Pontuação auxiliar usando as palavras do próprio título da regra
    const labelTokens = tokenizeChatText(rule.label || '');
    for (const lTok of labelTokens) {
      if (lTok.length >= 4 && inputTokens.some((iTok) => iTok === lTok || (iTok.length >= 4 && lTok.startsWith(iTok)))) {
        score += 2;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  // Também checa se o cliente perguntou por algum produto específico do catálogo
  const matchedProducts = findMatchingProducts(rawInput, products);

  if (matchedProducts.length > 0 && bestScore < 10) {
    const productList = matchedProducts
      .map((p) => `• ${p.name}${p.sku ? ` (SKU: ${p.sku})` : ''}`)
      .join('\n');
    const ruleHint = bestRule && bestScore >= 4 ? `\n\n${bestRule.answer}` : '';
    return {
      reply: `Encontrei estes itens no nosso catálogo:\n${productList}${ruleHint}\n\nClique abaixo para confirmar disponibilidade e valores pelo WhatsApp.`,
      matchedProducts,
      matchedRule: bestScore >= 4 ? bestRule : undefined,
      matchType: 'product'
    };
  }

  if (bestRule && bestScore >= 4) {
    const productAddon =
      matchedProducts.length > 0
        ? `\n\nItens relacionados encontrados:\n${matchedProducts
            .map((p) => `• ${p.name}${p.sku ? ` (SKU: ${p.sku})` : ''}`)
            .join('\n')}`
        : '';
    return {
      reply: `${bestRule.answer}${productAddon}`,
      matchedRule: bestRule,
      matchedProducts: matchedProducts.length > 0 ? matchedProducts : undefined,
      matchType: 'rule'
    };
  }

  return {
    reply: chatbotTexts.fallbackReply,
    matchType: 'fallback'
  };
}
