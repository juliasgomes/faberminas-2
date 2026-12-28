import { ChatbotRule, FaqItem, Product, SiteData, SiteTexts } from '../types';
import { REAL_CATALOG_PRODUCTS, REAL_CATEGORIES } from './realCatalog';
import siteConfigOverride from './siteConfig.json';

const BASE = import.meta.env.BASE_URL || './';
export const CLEAN_BASE = BASE.endsWith('/') ? BASE : `${BASE}/`;
export const EXACT_LOGO_PATH = `${CLEAN_BASE}assets/aistudio/logo_d65a277a.png`;
export const OG_BRAND_IMAGE_PATH = `${CLEAN_BASE}assets/aistudio/Design_sem_nome_e70a3315.png`;
export const STORAGE_KEY = 'faberminas_site_data_v8';
export const ADMIN_SYNC_META_KEY = 'faberminas_admin_export_meta_v1';
export const LEGACY_STORAGE_KEYS: string[] = [];

export const EMBEDDED_FAVICON_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23004d61'/%3E%3Ctext x='32' y='28.5' text-anchor='middle' fill='%23ffffff' font-family='Inter,system-ui,-apple-system,Segoe UI,sans-serif' font-weight='800' font-size='16.5' letter-spacing='-0.4'%3EFaber%3C/text%3E%3Ctext x='32' y='48.5' text-anchor='middle' fill='%23ffffff' font-family='Inter,system-ui,-apple-system,Segoe UI,sans-serif' font-weight='800' font-size='16.5' letter-spacing='-0.4'%3EMinas%3C/text%3E%3C/svg%3E";

export const EMBEDDED_FAVICON_32 =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAABGdBTUEAALGPC/xhBQAAACBjSFJNAAB6JgAAgIQAAPoAAACA6AAAdTAAAOpgAAA6mAAAF3CculE8AAAABmJLR0QA/wD/AP+gvaeTAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAAB3RJTUUH6gsLFwka7hPTkgAABXtJREFUSMftVllslFUUPufef5vpzN9tWrtgK1AoVSiyq6CpjQjKEhQDhoiIaEXURDCmwQR5cBdQ0fggIqCACgoaJVIUhGpBZSnIaqGCpGKBQpeZ6Sz/co4Pv13coi++qOfp3pN7z3dzlu+7KCdWwD9p4h+N/j/AfxOAmQEAEbDb1lsgIiJ2ev6mKb+JLoVwXXIdBxBRSiGwAxKdpAXAUtOYGb1XdF4EwL8EYGYUaMcTPr8vNyeUsOyWaLtLBCAQIWnZfQvyVEUea2hUFem4xMyKlN5dImIAKQQCuETEjB3wSmd4KYQdT4y7etDKh2cioqGps5euWrtxi0wNAgDYzgv3TvVLUT5rvp2Rij5DSGlFouASAIgUPyBakQg4Lqb4hKZyB4YUxUMAABAZgBmqnpi7//uGwQ8sXPLxNjMl5dk5d0y/cVSPnKydh+tuuXZYn/yc4n69Rw0s+erY98lY/M6bypbcP214/767jtYDwpxJoyunTfzhQnNDY5Oiql6tOgAAXCJD1x6ZNNp1qaQwf3Cvgv0nToXSzYam5qdn3PpjWzQtxX9NSe9New4uuH08Afh9vnWVFQvXfjRl1NBBRYUxy179yD3bD35XffjExXBEdGSvqwYIwMCOS0GfHjIDluMO69d7/NAB+082RGOJotxsTVMPHD/1/IIXizLSygb2C5mBcCx+eUFuwrINVcnNSD3X3Prg4uVs6FLXiMhLUbciAzBzZmrg7W275i96Hfy+3SufS1r27KWrykv7pRi6AExLMy8bc+2ksuFrtn9z7MfGOeOurztzruZo/cmzTWUDin2GbmSkJW0buhW5K0UIQMwjS4pqjp7Yf+YsqGrdmXMTrrrynrHXxSxr2ebqxta2MYOuqBhz3Td1p+YtX7e77mRWavDuG66ZMGxgeyJZ33i+b/4lK7bu5G7RAQDlxArPRUR+XRtR3Cs94N9xqK4wO/PSUMa++tMXwtHhfXsKgTv2HPIF/YqiRFrDiqEzgBtLGGaKqijRWBy9HmUWHfPYlSKB6DhOXihj16JKv6a1tsdDZqA9kbQcJzcjbcS8pyYML+1fmL+j9kgiHGUUIIWTtKShC0NjxEg4goCgopu0UlLNZDJJRCiEh6F4PQpEfl0rzA7dvPClzdW7L3y87P2d++Y++eqhDa8+NnXc+i/3xpIWCFE5fdLUUcOEwAWrP9y05+A7lff1yEyXUjy+5sMdh48vnzu7MDszEkvMfHlVU0tYUSR34yJkYACwicB1m1rCqqoA85mmZkNVy0qLbxs5JDeU/syMycu2fFFVe2TNo/eahr5h5771NXstx108a0p5acn08qurao88uuK9lraoUCT/Adl5RCaEN/0gBAp0ybUdt709hkTxpLWpZu9bm6ttxxk9ZMBzd00uysu+GI5mmYGaw8crXnlzysgh6yrvK8gJkW17NegEYAQERCkEEGuaqqkKECmKomvaT82tpUWFl/fsIaXwm0G/GZRC9MnLviwna/XnXx841aCqypVFBW2xxBuf1Qzo2aNPXjbYjsCONkUAYpCKzDIDVbVHmlrDl4QyautPHzzZkBlKP32++bVPqvMz0344f/FCW3Trt8filh0yA0s++LQl0v7QhPKs1ODijVsi8UTl5LH9C/IWbah6t3qP1DUvHV1tykTUHhc+A1XpRuOoSGHobiwOAELXKBpDQ2PbET4DGCieED6d4kmQAogBAaXkpAVSAIDw+zo7VfG4nplRCC01SERErAX9zOASqX4fABCznma6TMIwXCIA0MyAS6SZAWYG9IYUhM/wgrpEv5oDD8PjO2/j0i8iQ8yeVDhEAOAydTJj13n+RfjYG+AOgfoDRevkjN968M/06q8P/Pt+Ff8D/M5+BrrnngTHCrOnAAAAJXRFWHRkYXRlOmNyZWF0ZQAyMDI2LTExLTExVDIyOjQ5OjE5KzAwOjAwceqxXQAAACV0RVh0ZGF0ZTptb2RpZnkAMjAyNi0xMS0xMVQyMjo0OToxOSswMDowMAC3CeEAAAAASUVORK5CYII=';

export const EMBEDDED_FAVICON =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAABGdBTUEAALGPC/xhBQAAACBjSFJNAAB6JgAAgIQAAPoAAACA6AAAdTAAAOpgAAA6mAAAF3CculE8AAAABmJLR0QA/wD/AP+gvaeTAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAAB3RJTUUH6gsLFwkZdxqCKAAADcRJREFUaN7tWXl4llV2P+fe+y7fkoXsCQlJDFtkk00xIwrCjGyCiig6VVSeUgSn1rYoA/oMjnXAWlew4oyt8uggzlShMjoqFQoiS8KOyBIhYYmEbORL8i3vcu/pH++XhCUZnLbTtE9z/siT777nfd/zu+fcc37nvMinzoH/y8K62oBuAF1tQDeArjagG0BXG9ANoKsN6AbQ1QZ0A+hqA7oBdLUB3QCuqEFEAIAAiMgQEREvWO9MnzMmGMPO1f67RFzRes4YIDiOC1ICASACZ4wxRCSiVjjt+ohIUtrNYQBAn8GEuFztfwgAETHGpGUr101JT0lPDDJkMccJRaKhlkjc1ouNY4iulJk9kqZNuMnUxPrS/RXVtUKIP50XOgXgWe/GrL552c8+cMcNxX1SEwKCM8txbSm3Hz5+6zMriIhz7qkr8m5BCNvX9i1845H7AKAlZlVUVmnJhiuVIroQLRExRMYQAAnIu+xd9f7xgtb7qTr3YacAGGOu7RRkZ2xatiAntQcROa4MRaIMMTHgTw76HdsBInBdIAJA0IRm6N5rVFvcI4CUdiQqCbihc8akUgCAiIJzx3HciA2KgCEzDS64lMp7NUJb0BIIwQWPH8XLYHQOABEs669u+2FOag9Q9JutZYvfWWc5LmMYMI2WSJRx1jsnsyAzNdHvi1r2N2eqK05W6aYBrP0dViSGwcANg/qeD0cPHT/KuKGrpRCBLu5JTU9Zeg1V/cI+uubw7uOnmhqahF+HxFJyybXTctIy+qRyBDPNoTqmloY+yM9oJQCwxjeOx8Ami1r4S/XVJ4+i34fKcUQleu+s3j+n40dJZXyUpNlOx9s2/PoytV14QjzXK/UgxNufH7OzOyUZCXVjmMVD7zwZnnVOd007Eh0/vQJS+6dmpaUoIgY4unahjnLV31auh+EKM7vuezB6SX9ixL9Pl0Tvyvdf+uTLzK/T3WU0DpNowSAnAdMAwAs20lOSc4pyO2VnVGQl52ZmQaIDc3hI6fPvrxuw8/fW/9J2QFN8HvHXPfGT+4HR3oAHFeOG1JcG2ref+IUIJQUF/128byEoN9uan546rgVD/84LSlh66Hypb/55OvKM3npKWuemHt1YR40hRfOmDj1umtSEgKhcKSqrmHXtyeBqLM0doU06t2V6De3Pve4VIoIAqZxoPLM9QuWPfraO4ComQZjaJ1vemvRvAd++IMfDRuQ0jMzYtkAoOvaktUfPf3P/wK6WDH/vvmTxw4pzJs8cvCazTufmDEJANZsKb1n0T9AJPZyQW7ZymcKMlLvGj1yycGj2SnJAHCqpv7mJ188WVPPEbnfJ6WCjkD8wTQKRBCvYj5DBwIi4oL7Dd227Cklw352z63FedkBn3nyXF1tqAUAgj4zLTHoKuU9ofJsLSAA4PJ1Gx4aX+IzjOK87P69cvIzUgEgKznxpQVzkvxmS8zSOQOAvj0zgTGOCADnzjdVnKnmhk6IXjns0AdX8IAnoUhs6t+tqA216IJzxqrqG0cVF6176hHOWF2o+bdf7U7y+yYMHyCl5JwTUNubDEMHRKFrluvajuszDM6YT9cBwHGcHxT3vmlQP0+5MRwBoqr6xja/M85Q165YAa9YiQEAXKmOVH53vjGEQjCGsjly2/QJnDEp5Z2/eH3ztj0g5U/uv/3VufcqpYjat8qKWRCz3GjsxtEjk4IBADheXXu6riFq2T5Df39L2cylr/v8Ps6QAFypgAgCfqUIAFQ8/1+hBl6BC3lpm4g0UwfT0ExDNw3QRUs05ikU5WRAYhCCfk0T3t4J1v7M/vk5uUW9Hrxz4nMP3QkA586HPt9zqK6m/ov9hwFg6rWDl82eUZSdnpGc2Ccn4+7RI3JSksB1JSnw0iDEw57+E4XMs8bQNfD+EoAiRUpJBF1/d9P2+ZPHZqUk/fKR+x+ffotS1DsnAwCQMUnKltID/8SdExfOmOS9PmLZs195u6q6FkzjkX/8dVF2RnFe9oI7Jjw+fYKnLDh/7Ffvv3y0wmfoAKBrmnd+AKhD3uUJZ/2GdwZAERVlpUctu/RYxSe7DzpKAQBD1HWtLtT88a4DPl3TBU9PSjA0rfy7mo93HXjq3XV7T5yuqm/cVV7pSklE4Zh1/Gzt2h17Z7/y1vaDR4Xfxxg7H2p+d+P2muYwZ+i6srElcvRM9cdlBz7Ytqe6sSk3Iw0RNh04unHf4QvrV4cA8PLvAx5LQUTHdiDUDFICIpgG6Br3GTJmg2UD52BZ4Lg8LcU0DUdJuyUCjU3AGCYloGmocBSI0G9qmnBshyIxNHRh6m1kQUmpwlHQheYzEcC2bIjZqGvMNGQ0BlIBQ2aaAPQHrO8ghDxPKSmV7eRkZ4wbXzKwV07ANGpDLV8cOLx1/5FBvfMnjRiUk5JkOe6eE6c/+mp3JBwmwIF9CuZPHqsJ/nHZwbVflpmJQUUklXIcyTjnSQmKSEoVJ0tKIWNG6yIBCE3jhiGJlFKaz0QEIo9T/ZFZiCG6rpuXkfrG/PtKiouSAv42FvXkzMm7yisH5vcM+kwiIgCG+PWMSXc/t/KbQ98O71Mwd9IYb7PWbtymyPRYhtCYl8oYIiB6vBIROWPe3sZ7CwQplXdVKsUZY4gEAEReI+Uq1eExuPQMMERl2YOK8pfOukMXPGY767bvW7djny54r4zUnJQehia2HCpfs6W0ORIrzEzNSkke2afwzS++UgCFmWnV50Nrt+/df+KU0DUCcKMxGYlJ25GWLWMWcS4E9yiNG45Iy1JESisp2TISA8EZ521NiBuOKiKllLJsGY2i4MjY5Rg6ykKIRORVpbf+bdv8Za+jrj+bENjx0uLBhXk1jU0znn2t5mwtcP72oodnjSu5tm/BDUOKtx48+rPVH2mcH6uqBkN3XVe6ctjVvccP7n9VVjpn7MiZs6s37TxbWy98JhHN/NHo8dcUF2ammbpWG2reduTEW59tqT3fpPlNJxztX5A7b8rYIQW5fsOob245eLLq+Q8/q2lsEpxfUhc6TqOe1wDgu/rzYOiJaT1CNQ3bDpUPLsxjiLpp6D2S7HDkk537Zo0rAcT89JSaXtk7X1gEAC+s/fxvX12VlJ3+67+efcvwgdBKBBjiwhkTpz29fNvBo8GkhGUPTM/PSFVKISIBTBs1dO6EGyc89dKxitPXFPfetHRBctDvShmz7IAvf+yQ/it/v7mmvhGEgIs5aUcACKD17GiCA5HjSmCoEAGAM2SItusCgN36qICpt0Qt13WFED5dA1cWZKTeMnwgIm4+ePT9L8vyM1Ln3DI6LTHhlbn3Xvc3v4hY9k9XfXi67vyRM2djtntHydAVf3FPYVb6M/fffvfjz/35xJuSg/76UPPohc8fLq9IyUgrzEg5VdvANEGXkaLOW0qvhBABtbd2AKBaGzxqwwqgqL0L44wBKb9hkFLI+dL31n+2uRQAopa95MfTinOz+uZmHTlW8eHm0rEjBs66+XpF9O8Hjx2srCq5uvfgwlwI+htbIgAQMI1n77tt3c59Gw8c2b3nEE9K+N5n4AJRRG0kNm4itZl9cdS1hx8AAWfIOAMAzTQgORGkrKiuAwBdE0iQ2zPry79/oiAzzetmiMiVEgAEYyLgf3Ht5zcO6H3DgL7TRg29vWSY47j/tGHro2+853aUhTrmQohtZl80cfCOR+saXhiNbY/2SlX7FigCKUGRh4chRm3nyZlTCjLTIjFr0aoP+85ZPOXp1adqG7x7Bef1oebxi16YtOTV5eu/OHammjE2d9KYeVNuVuEoZ5ca3KEHiAi8rfdix1tr22oEBC9Ft/qCIVqO60gphEhNCIDHJwkAoVWH2sZhpiZ6pacAwLnGplffWRd1nPLS/XddO7goO8NVipQSmnAc99MNW3//rxtWDhtQ9trTQW4MKujZ4V53HEIEREToWXtJjBCgZxa1XzU0UV9Tf7K2oX9u9l2jR346c8qe46c89HEdihNLRLRc90DlmYkjBuWl9Xj+sYfW7tibHPANLS7y4t5ynDf/ctaAXjll5ZWW4w4vyvdpAgDKjlV+fwAIBMwb+GBb0McPg2idcFwonDGIRH769gerHpudGPAN751feqziIuCt8BljAdN4ZvX6Uf2uumlQv4cnj5k3eUwcmO1s2PsNY3xEn4IhhXkj+xayOJmG13638VefbmYBn1TqUlsvJ3NSqaBpDL2ql67xI2fOVdU1CCFc1y3ITOuTk9kSi+3+9qRUJJXqEfQPKcxjiIdOfXeusQlsp2dW+oi+BV9XVlXVN17f/yoA2HviVCgcI6L0pITBhT0t291z4lQkEhXISgb1G5ifk+gzI7ZTca5uz/GTVdV1TBPJwcCggp5FWekJPjMUiZYeq/im/CT3GdARqb4UQHxgqJSybCBCXWsbbirHJccBxljrAIukUranpjPBEVE6Dlk26hoKoWIWEDBTR8YAQElJlg2IzNA9yiCjMXBlm2tA14SueSQALAeUjOdyTdNM45LBXqchFG8dGNP8PkRQqjXrE3FNMEPzSGKc4XGmBXwAQIq8RS4E03VFigi8S97MEAAY5yzoBwKP4SCi5vextkkjxJ9ARIJzDAqMJ+T4aLGzhqaDM9A+HqT2n17lkupSdi5VPL1ga8JqC1N1mfIlK15N7GAHvVHrxeWms37gv/qB4081Nf/e8v/gC83/cukG0NXSDaCrpRtAV0s3gK6WbgBdLd0Aulr+AwEb+4AgdGJJAAAAJXRFWHRkYXRlOmNyZWF0ZQAyMDI2LTExLTExVDIyOjQ5OjE5KzAwOjAwceqxXQAAACV0RVh0ZGF0ZTptb2RpZnkAMjAyNi0xMS0xMVQyMjo0OToxOSswMDowMAC3CeEAAAAASUVORK5CYII=';

export const DEFAULT_FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Como funciona a compra e a cotação?',
    answer:
      'Escolha a quantidade desejada e clique em "Cotar agora no WhatsApp" ou adicione à cesta de cotação junto com outros itens. Nossa equipe responde rapidamente com valores e disponibilidade.'
  },
  {
    question: 'Qual o prazo de entrega em Belo Horizonte e Região?',
    answer:
      'Mantemos estoque local em Belo Horizonte com entrega própria ágil para BH e Região Metropolitana, além de opção de retirada no endereço da distribuidora.'
  },
  {
    question: 'Vocês atendem paciente (CPF) e clínica ou hospital (CNPJ)?',
    answer:
      'Sim. Atendemos tanto compras individuais para cuidados domiciliares (CPF) quanto pedidos em maior volume para hospitais, clínicas e consultórios (CNPJ), com emissão de Nota Fiscal.'
  },
  {
    question: 'Como confirmar medidas, marca ou disponibilidade em grande quantidade?',
    answer:
      'Clique no botão de WhatsApp do site ou da página do item informando o volume desejado. Nossa equipe confirma prontamente lotes, prazos de reposição e especificações técnicas.'
  }
];

export const DEFAULT_CHATBOT_RULES: ChatbotRule[] = [
  {
    id: 'rule-frete',
    label: 'Frete e Entrega em BH',
    keywords: 'frete, entrega, entregar, prazo, motoboy, bh, belo horizonte, regiao metropolitana, envio, enviar, taxa, demora',
    answer:
      'Realizamos entrega própria ágil em Belo Horizonte e Região Metropolitana, além de opção de retirada no bairro Alípio de Melo. Consulte prazos e condições para seu endereço no WhatsApp.',
    showQuickButton: true
  },
  {
    id: 'rule-cotacao',
    label: 'Como fazer cotação (CNPJ/CPF)',
    keywords: 'cnpj, cpf, cotacao, cotar, orcamento, preco, valor, valores, comprar, compra, pedido, nota fiscal, nf, nfe',
    answer:
      'Atendemos hospitais, clínicas, consultórios (CNPJ) e cuidados domiciliares (CPF), com emissão de Nota Fiscal. Adicione os itens à Cesta de Cotação e envie direto pelo WhatsApp.',
    showQuickButton: true
  },
  {
    id: 'rule-produtos',
    label: 'Produtos Hospitalares / Splint',
    keywords: 'splint, tala, colar, cervical, hospital, hospitalar, fralda, absorvente, curativo, descartavel, touca, malha, meia, ampola, isopor, mamadeira, produto, catalogo, estoque, material',
    answer:
      'Trabalhamos com materiais hospitalares, imobilização (talas metálicas, colares cervicais, splints intranasais), curativos, fraldas infantis/neonatais/geriátricas, absorventes pós-operatórios e descartáveis clínicos.',
    showQuickButton: true
  },
  {
    id: 'rule-horario',
    label: 'Endereço e Horário',
    keywords: 'endereco, localizacao, onde fica, bairro, alipio de melo, horario, funcionamento, aberto, abre, fecha, sabado, retirada, retirar, buscar',
    answer:
      'Estamos localizados na R. dos Arquitetos, 408 — Alípio de Melo, Belo Horizonte - MG (CEP 30840-160). Atendimento de segunda a sexta, das 08h00 às 18h00.',
    showQuickButton: true
  },
  {
    id: 'rule-pagamento',
    label: 'Pagamento e Nota Fiscal',
    keywords: 'pagamento, pagar, pix, boleto, cartao, credito, debito, faturado, faturamento, prazo pagamento, parcela, transferencia, recibo',
    answer:
      'Emitimos Nota Fiscal para pedidos CPF e CNPJ e combinamos a melhor forma de pagamento diretamente no fechamento da cotação pelo WhatsApp.',
    showQuickButton: true
  },
  {
    id: 'rule-whatsapp',
    label: 'Falar no WhatsApp',
    keywords: 'whats, whatsapp, zap, telefone, contato, atendente, humano, falar, ligar, vendedor, comercial',
    answer:
      'Clique no botão abaixo para falar diretamente com nossa equipe comercial no WhatsApp.',
    showQuickButton: true
  }
];

export const DEFAULT_SITE_TEXTS: SiteTexts = {
  header: {
    searchPlaceholder: 'Busque por material hospitalar, fraldas, descartáveis ou código SKU...',
    mobileSearchPlaceholder: 'Buscar produto ou SKU...',
    searchButtonLabel: 'Buscar',
    quoteButtonLabel: 'Cesta de Cotação',
    navHome: 'Início',
    navProducts: 'Produtos',
    navPopular: 'Mais Populares',
    navAbout: 'Sobre Nós',
    navLocation: 'Localização',
    navContact: 'Contato',
    allProductsLabel: 'Todos os Produtos'
  },
  quoteDrawer: {
    title: 'Cesta de Cotação',
    trustBanner:
      'Atendimento rápido para clínicas, hospitais (CNPJ) e cuidados domiciliares (CPF).',
    emptyTitle: 'Sua cesta de cotação está vazia',
    emptySubtitle:
      'Adicione itens do catálogo para montar sua lista de orçamento e enviar diretamente pelo WhatsApp.',
    whatsappButtonLabel: 'Enviar Cotação pelo WhatsApp',
    formButtonLabel: 'Preencher Formulário de Contato',
    clearButtonLabel: 'Limpar lista'
  },
  home: {
    popularTitle: 'Produtos mais populares',
    popularSubtitle:
      'Os itens hospitalares mais procurados por clínicas, consultórios e cuidados domiciliares. Deslize para o lado ou use as setas para explorar.',
    popularViewAllLabel: 'Ver catálogo completo',
    faqTitle: 'Dúvidas Rápidas',
    faqSubtitle:
      'Respostas rápidas sobre compras, entregas e atendimento em Belo Horizonte e Região Metropolitana.',
    roomsHeading: 'Compre por Ambiente',
    segmentsHeading: 'Compre por Segmento',
    secondaryBannerLabel: 'Ver ofertas',
    locationTitle: 'Localização',
    locationSubtitle:
      'Confira nosso endereço completo e horário de atendimento para retiradas e visitas comerciais.',
    locationButtonLabel: 'Abrir no Google Maps',
    contactTitle: 'Entre em contato conosco',
    contactSubtitle:
      'Atendimento comercial para empresas (CNPJ) e consumidores residenciais (CPF). Fale conosco pelo canal de sua preferência.',
    contactButtonLabel: 'Enviar Mensagem',
    contactSuccessText: 'Mensagem recebida! Entraremos em contato em breve.'
  },
  catalog: {
    pageTitle: 'Produtos',
    slimBannerText:
      'Cotação direta sem burocracia para CNPJ e CPF · Entrega própria em BH e Região Metropolitana.',
    sidebarTitle: 'Filtros',
    sidebarCategoriesTitle: 'Categorias',
    sidebarSubTypesTitle: 'Tipos de Produto',
    allProductsLabel: 'Todos os Produtos',
    allSubTypesLabel: 'Todos os Tipos',
    clearFiltersLabel: 'Limpar filtros',
    cardCtaLabel: 'Cotar item',
    cardAddedLabel: 'Adicionado!',
    emptyTitle: 'Nenhum item encontrado neste filtro',
    emptySubtitle:
      'Em breve novidades cadastradas para este filtro — clique abaixo para consultar disponibilidade imediata no WhatsApp',
    emptyCtaLabel: 'Consultar disponibilidade no WhatsApp',
    emptyResetLabel: 'Ver todos os produtos'
  },
  productPage: {
    whatsappCtaLabel: 'Cotar agora no WhatsApp',
    addToCartLabel: 'Adicionar à Cesta',
    addedToCartLabel: 'Adicionado à cesta!',
    trustStrip: 'Entrega própria em BH e Região · Atendimento CPF e CNPJ · Nota Fiscal',
    specsTitle: 'Ficha Técnica',
    recommendedTitle: 'Produtos recomendados',
    recommendedCtaLabel: 'Adicionar à cotação'
  },
  footer: {
    description:
      'Atendemos hospitais, clínicas, consultórios (CNPJ) e cuidados domiciliares (CPF) em Belo Horizonte e Região Metropolitana.',
    navHeading: 'Navegação',
    contactsHeading: 'Contatos',
    copyrightText: '© 2026 Faberminas. Todos os direitos reservados.',
    privacyLabel: 'Política de Privacidade'
  },
  chatbot: {
    title: 'Assistente FaberMinas',
    tooltip: 'Assistente FaberMinas',
    subtitle: 'Atendimento rápido online',
    greeting: 'Olá! Sou o assistente da Faberminas. Como posso ajudar você hoje?',
    inputPlaceholder: 'Digite sua dúvida (ex: frete, CNPJ, splint)...',
    fallbackReply:
      'Posso te ajudar melhor pelo WhatsApp com nossa equipe comercial! Clique abaixo para continuar a conversa.',
    whatsappContinueLabel: 'Continuar no WhatsApp',
    quickReply1Label: 'Frete e Entrega em BH',
    quickReply1Answer:
      'Realizamos entrega própria ágil em Belo Horizonte e Região Metropolitana, além de opção de retirada no bairro Alípio de Melo. Consulte prazos e condições para seu endereço no WhatsApp.',
    quickReply2Label: 'Como fazer cotação (CNPJ/CPF)',
    quickReply2Answer:
      'Atendemos hospitais, clínicas, consultórios (CNPJ) e cuidados domiciliares (CPF), com emissão de Nota Fiscal. Adicione os itens à Cesta de Cotação e envie direto pelo WhatsApp.',
    quickReply3Label: 'Produtos Hospitalares / Splint',
    quickReply3Answer:
      'Trabalhamos com materiais hospitalares, imobilização (talas metálicas, colares cervicais, splints intranasais), curativos, fraldas infantis/neonatais/geriátricas, absorventes pós-operatórios e descartáveis clínicos.',
    quickReply4Label: 'Falar no WhatsApp',
    quickReply4Answer:
      'Clique no botão abaixo para falar diretamente com nossa equipe comercial no WhatsApp.'
  },
  whatsappTemplates: {
    floatingContact: 'Olá! Vim pelo site da FaberMinas e gostaria de atendimento.',
    quoteHeader: 'Olá! Gostaria de solicitar uma cotação com a Faberminas:',
    quoteItemFormat: '- {qty}x [{sku}] {name}',
    quoteFooter: 'Aguardo retorno.',
    singleProduct:
      'Olá! Gostaria de cotar na Faberminas:\n\n- {qty}x {name} (SKU: {sku})\n\nAguardo retorno.',
    emptyFilterTemplate:
      'Olá! Gostaria de consultar a disponibilidade imediata de materiais na Faberminas.'
  },
  faqItems: DEFAULT_FAQ_ITEMS,
  chatbotRules: DEFAULT_CHATBOT_RULES
};

export function mergeSiteTexts(raw?: Partial<SiteTexts> | null): SiteTexts {
  if (!raw || typeof raw !== 'object') {
    return {
      header: { ...DEFAULT_SITE_TEXTS.header },
      quoteDrawer: { ...DEFAULT_SITE_TEXTS.quoteDrawer },
      home: { ...DEFAULT_SITE_TEXTS.home },
      catalog: { ...DEFAULT_SITE_TEXTS.catalog },
      productPage: { ...DEFAULT_SITE_TEXTS.productPage },
      footer: { ...DEFAULT_SITE_TEXTS.footer },
      chatbot: { ...DEFAULT_SITE_TEXTS.chatbot },
      whatsappTemplates: { ...DEFAULT_SITE_TEXTS.whatsappTemplates },
      faqItems: DEFAULT_FAQ_ITEMS.map((item) => ({ ...item }))
    };
  }

  const normalizedFaq = Array.isArray(raw.faqItems)
    ? raw.faqItems
        .filter((f): f is FaqItem => Boolean(f && typeof f === 'object' && typeof f.question === 'string' && f.question.trim()))
        .slice(0, 15)
        .map((f) => ({
          question: String(f.question).trim().slice(0, 300),
          answer: String(f.answer || '').trim().slice(0, 1500)
        }))
    : DEFAULT_FAQ_ITEMS.map((item) => ({ ...item }));

  const defaultRules = DEFAULT_CHATBOT_RULES.map((r) => ({ ...r }));
  const normalizedChatbotRules: ChatbotRule[] = Array.isArray(raw.chatbotRules)
    ? raw.chatbotRules
        .filter((r): r is ChatbotRule => Boolean(r && typeof r === 'object' && typeof r.answer === 'string' && r.answer.trim()))
        .slice(0, 25)
        .map((r, idx) => ({
          id: String(r.id || `rule-${idx + 1}`).trim().slice(0, 80),
          label: String(r.label || '').trim().slice(0, 120),
          keywords: String(r.keywords || '').trim().slice(0, 600),
          answer: String(r.answer || '').trim().slice(0, 1200),
          showQuickButton: r.showQuickButton !== false
        }))
    : defaultRules.map((rule) => {
        if (rule.id === 'rule-frete' && raw.chatbot?.quickReply1Label) {
          return {
            ...rule,
            label: raw.chatbot.quickReply1Label,
            answer: raw.chatbot.quickReply1Answer || rule.answer
          };
        }
        if (rule.id === 'rule-cotacao' && raw.chatbot?.quickReply2Label) {
          return {
            ...rule,
            label: raw.chatbot.quickReply2Label,
            answer: raw.chatbot.quickReply2Answer || rule.answer
          };
        }
        if (rule.id === 'rule-produtos' && raw.chatbot?.quickReply3Label) {
          return {
            ...rule,
            label: raw.chatbot.quickReply3Label,
            answer: raw.chatbot.quickReply3Answer || rule.answer
          };
        }
        if (rule.id === 'rule-whatsapp' && raw.chatbot?.quickReply4Label) {
          return {
            ...rule,
            label: raw.chatbot.quickReply4Label,
            answer: raw.chatbot.quickReply4Answer || rule.answer
          };
        }
        return rule;
      });

  return {
    header: { ...DEFAULT_SITE_TEXTS.header, ...(raw.header || {}) },
    quoteDrawer: { ...DEFAULT_SITE_TEXTS.quoteDrawer, ...(raw.quoteDrawer || {}) },
    home: { ...DEFAULT_SITE_TEXTS.home, ...(raw.home || {}) },
    catalog: { ...DEFAULT_SITE_TEXTS.catalog, ...(raw.catalog || {}) },
    productPage: { ...DEFAULT_SITE_TEXTS.productPage, ...(raw.productPage || {}) },
    footer: { ...DEFAULT_SITE_TEXTS.footer, ...(raw.footer || {}) },
    chatbot: { ...DEFAULT_SITE_TEXTS.chatbot, ...(raw.chatbot || {}) },
    whatsappTemplates: {
      ...DEFAULT_SITE_TEXTS.whatsappTemplates,
      ...(raw.whatsappTemplates || {})
    },
    faqItems: normalizedFaq.length > 0 ? normalizedFaq : DEFAULT_FAQ_ITEMS.map((i) => ({ ...i })),
    chatbotRules: normalizedChatbotRules.length > 0 ? normalizedChatbotRules : defaultRules
  };
}

export function resolveSiteTexts(siteData?: Partial<SiteData> | null): SiteTexts {
  return mergeSiteTexts(siteData?.siteTexts);
}

export function formatWhatsAppTemplate(
  template: string,
  vars: Record<string, string | number | undefined>
): string {
  return String(template || '')
    .replace(/\{([a-zA-Z0-9_]+)\}/g, (_match, key: string) => {
      const value = vars[key];
      return value !== undefined && value !== null ? String(value) : '';
    })
    .replace(/\s*\(SKU:\s*\)/gi, '')
    .replace(/\s*\[\s*\]\s*/g, ' ')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

export const DEFAULT_SITE_DATA: SiteData = {
  updatedAt: 0,
  logoDataUrl: EXACT_LOGO_PATH,
  heroBgUrl: '',
  legalName: 'Faberminas',
  cnpj: '27.424.764/0001-60',
  heroTitle: 'Materiais hospitalares e suprimentos clínicos com entrega rápida.',
  heroSubtitle:
    'Atendemos hospitais, clínicas, consultórios (CNPJ) e cuidados domiciliares (CPF) com estoque especializado e entrega própria em BH e Região Metropolitana.',
  heroCta: 'Venha conhecer nossos produtos',
  aboutUsTitle: 'Sobre a Faberminas',
  aboutUsText:
    'Atuamos em Belo Horizonte e Região Metropolitana no fornecimento de materiais hospitalares, imobilização, curativos, fraldas infantis e geriátricas, absorventes pós-operatórios e descartáveis clínicos.\n\nCom atendimento ágil tanto para hospitais e clínicas (CNPJ) quanto para consumidores residenciais (CPF), unimos estoque especializado à pronta entrega, logística própria e cotação direta sem burocracia pelo WhatsApp.',
  aboutUsImage: '',
  differentials: [
    { icon: 'truck', title: 'Entrega Própria', desc: 'Logística ágil em BH e Região Metropolitana' },
    { icon: 'building-2', title: 'Clínicas (CNPJ) e CPF', desc: 'Atendimento hospitalar, consultórios e cuidados domiciliares' },
    { icon: 'package-check', title: 'Pronta Entrega', desc: 'Estoque hospitalar com reposição constante' },
    { icon: 'headphones', title: 'Cotação Rápida', desc: 'Monte sua lista e envie direto pelo WhatsApp' }
  ],
  address: 'R. dos Arquitetos, 408 — Alípio de Melo\nBelo Horizonte - MG, CEP 30840-160',
  hours: 'Segunda a Sexta: 08h00 às 18h00',
  phone: '(31) 3333-4455',
  whatsapp: '(31) 99999-8877',
  email: 'contato@faberminas.com.br',
  instagram: 'https://instagram.com/faberminas',
  mapsEmbed:
    'https://maps.google.com/maps?q=R.%20dos%20Arquitetos,%20408%20-%20Al%C3%ADpio%20de%20Melo,%20Belo%20Horizonte%20-%20MG,%2030840-160&t=&z=16&ie=UTF8&iwloc=&output=embed',
  categories: REAL_CATEGORIES,
  rooms: [
    {
      id: 'cozinha',
      label: 'Cozinha & Copa',
      shortLabel: 'Cozinha',
      icon: 'utensils',
      desc: 'Insumos de neonatologia, mamadeiras, bicos e transporte térmico.'
    },
    {
      id: 'banheiro',
      label: 'Higiene & Cuidados',
      shortLabel: 'Cuidados',
      icon: 'sparkles',
      desc: 'Fraldas infantis, neonatais, geriátricas e absorventes pós-operatórios.'
    },
    {
      id: 'area-servico',
      label: 'Apoio Técnico',
      shortLabel: 'Apoio',
      icon: 'droplets',
      desc: 'Materiais de apoio e proteção clínica.'
    },
    {
      id: 'escritorio',
      label: 'Recepção & Triagem',
      shortLabel: 'Triagem',
      icon: 'briefcase',
      desc: 'Materiais de triagem e pronto atendimento.'
    }
  ],
  segments: [
    {
      id: 'clinicas',
      label: 'Clínicas & Saúde',
      icon: 'heart-pulse',
      desc: 'Imobilização, curativos, fraldas hospitalares, descartáveis e linha clínica.'
    }
  ],
  products: REAL_CATALOG_PRODUCTS,
  siteTexts: DEFAULT_SITE_TEXTS,
  banners: {
    carousel: [
      {
        id: 'slide-1',
        enabled: true,
        title: 'Materiais hospitalares e suprimentos clínicos com entrega rápida.',
        subtitle:
          'Atendemos hospitais, clínicas, consultórios (CNPJ) e cuidados domiciliares (CPF) com estoque especializado e entrega própria em BH e Região Metropolitana.',
        showButton: true,
        ctaLabel: 'Venha conhecer nossos produtos',
        ctaLink: '#/produtos',
        image: ''
      },
      {
        id: 'slide-2',
        enabled: true,
        title: 'Linha hospitalar completa para Clínicas, Hospitais e Cuidados Domiciliares.',
        subtitle:
          'Talas, colares cervicais, splints, fraldas neonatais e geriátricas, absorventes pós-operatórios e descartáveis com atendimento ágil pelo WhatsApp.',
        showButton: true,
        ctaLabel: 'Ver catálogo completo',
        ctaLink: '#/produtos',
        image: ''
      },
      {
        id: 'slide-3',
        enabled: true,
        title: 'Entrega própria ágil em Belo Horizonte e Região Metropolitana.',
        subtitle:
          'Monte sua cesta de cotação sem burocracia para compras hospitalares (CNPJ) ou residenciais (CPF).',
        showButton: true,
        ctaLabel: 'Explorar produtos hospitalares',
        ctaLink: '#/produtos',
        image: ''
      }
    ],
    promotional: [],
    catalog: {
      enabled: false,
      image: '',
      title: '',
      linkUrl: '',
      showButton: false,
      ctaLabel: 'Ver ofertas'
    }
  }
};

function sanitizeMediaString(url?: string): string {
  const s = (url || '').trim();
  if (!s || s.startsWith('blob:')) return '';
  return s;
}

export function mergeSiteDataWithDefaults(
  base: SiteData,
  raw?: Partial<SiteData> | null,
  preserveCatalog = true
): SiteData {
  if (!raw || typeof raw !== 'object' || Object.keys(raw).length === 0) {
    return base;
  }

  const normalizeProducts = (rawList: Product[]): Product[] =>
    rawList.map((p) => {
      const fallbackProd = base.products.find(
        (dp) => dp.id === p.id || (p.sku && dp.sku === p.sku)
      );
      return {
        ...p,
        sku: p.sku || fallbackProd?.sku,
        about: p.about ?? fallbackProd?.about ?? '',
        description: p.description ?? fallbackProd?.description ?? '',
        measures: p.measures ?? fallbackProd?.measures ?? '',
        qtdMinima: Math.max(1, Number(p.qtdMinima ?? fallbackProd?.qtdMinima) || 1),
        rooms: Array.isArray(p.rooms) ? p.rooms : fallbackProd?.rooms || [],
        segments: Array.isArray(p.segments) ? p.segments : fallbackProd?.segments || [],
        relatedProductIds: Array.isArray(p.relatedProductIds)
          ? Array.from(
              new Set(
                p.relatedProductIds
                  .map((rid) => Math.floor(Number(rid)))
                  .filter((rid) => Number.isFinite(rid) && rid >= 1 && rid !== p.id)
              )
            ).slice(0, 12)
          : fallbackProd?.relatedProductIds,
        image: sanitizeMediaString(p.image)
      };
    });

  const rawBanners = raw.banners || ({} as Partial<SiteData['banners']>);
  const normalizedPromotional = Array.isArray(rawBanners.promotional)
    ? rawBanners.promotional.map((b) => ({
        ...b,
        image: sanitizeMediaString(b.image),
        mobileImage:
          b.mobileImage !== undefined ? sanitizeMediaString(b.mobileImage) : ''
      }))
    : [rawBanners.secondary1, rawBanners.secondary2, rawBanners.home]
        .filter((b): b is NonNullable<typeof b> => Boolean(b && sanitizeMediaString(b.image)))
        .map((b, idx) => ({
          id: b.id || `promo-${idx + 1}`,
          enabled: b.enabled !== false,
          image: sanitizeMediaString(b.image),
          mobileImage:
            b.mobileImage !== undefined ? sanitizeMediaString(b.mobileImage) : '',
          title: b.title || '',
          linkUrl: b.linkUrl || '',
          showButton: Boolean(b.showButton),
          ctaLabel: b.ctaLabel || 'Ver ofertas'
        }));

  const rawProducts =
    preserveCatalog && Array.isArray(raw.products) && raw.products.length > 0
      ? normalizeProducts(raw.products)
      : base.products;

  return {
    ...base,
    ...raw,
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : base.updatedAt || 0,
    legalName:
      raw.legalName && !raw.legalName.includes('Distribuidora') ? raw.legalName : 'Faberminas',
    logoDataUrl: sanitizeMediaString(raw.logoDataUrl) || EXACT_LOGO_PATH,
    heroBgUrl: sanitizeMediaString(raw.heroBgUrl),
    aboutUsTitle: raw.aboutUsTitle ?? base.aboutUsTitle,
    aboutUsText: raw.aboutUsText ?? base.aboutUsText,
    aboutUsImage:
      raw.aboutUsImage !== undefined
        ? sanitizeMediaString(raw.aboutUsImage)
        : base.aboutUsImage || '',
    differentials:
      Array.isArray(raw.differentials) && raw.differentials.length > 0
        ? raw.differentials
        : base.differentials,
    categories:
      preserveCatalog && Array.isArray(raw.categories) && raw.categories.length > 0
        ? raw.categories
        : base.categories,
    rooms: Array.isArray(raw.rooms) && raw.rooms.length > 0 ? raw.rooms : base.rooms,
    segments:
      Array.isArray(raw.segments) && raw.segments.length > 0 ? raw.segments : base.segments,
    products: rawProducts,
    siteTexts: mergeSiteTexts(raw.siteTexts || base.siteTexts),
    banners: {
      carousel:
        Array.isArray(rawBanners.carousel) && rawBanners.carousel.length > 0
          ? rawBanners.carousel.map((s) => ({
              ...s,
              image: sanitizeMediaString(s.image),
              mobileImage:
                s.mobileImage !== undefined ? sanitizeMediaString(s.mobileImage) : '',
              showButton: s.showButton !== false
            }))
          : base.banners.carousel,
      promotional: normalizedPromotional,
      catalog: {
        ...base.banners.catalog,
        ...(rawBanners.catalog || {}),
        image:
          rawBanners.catalog?.image !== undefined
            ? sanitizeMediaString(rawBanners.catalog.image)
            : base.banners.catalog.image,
        mobileImage:
          rawBanners.catalog?.mobileImage !== undefined
            ? sanitizeMediaString(rawBanners.catalog.mobileImage)
            : base.banners.catalog.mobileImage || ''
      }
    }
  };
}

export const INITIAL_SITE_DATA: SiteData = mergeSiteDataWithDefaults(
  DEFAULT_SITE_DATA,
  siteConfigOverride as Partial<SiteData>,
  true
);

