import { Category, Product } from "../types";

const BASE_CATEGORIES: Category[] = [
  { id: "hospitalar", label: "Hospitalar", icon: "stethoscope", desc: "Imobilização, curativos, neonatologia e insumos clínicos" },
  { id: "higiene-absorventes", label: "Fraldas & Pós-Operatório", icon: "shield-check", desc: "Fraldas neonatais, infantis, geriátricas e absorventes pós-operatórios" },
  { id: "embalagens", label: "Transporte Térmico", icon: "package", desc: "Caixas térmicas e berços protetores em isopor (EPS) para ampolas" },
  { id: "epi", label: "Descartáveis & Proteção", icon: "hard-hat", desc: "Toucas TNT descartáveis e insumos de proteção clínica" }
];

export interface SubTypeFilter {
  id: string;
  label: string;
  match: (p: Product) => boolean;
}

const norm = (s: string) =>
  (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export const PRODUCT_SUBTYPE_FILTERS: SubTypeFilter[] = [
  { id: "fralda", label: "Fraldas", match: (p) => /\bfralda\b/.test(norm(p.name)) },
  { id: "absorvente", label: "Absorventes Pós-Operatórios", match: (p) => /\babsorvente\b/.test(norm(p.name)) },
  { id: "avental-touca", label: "Toucas & Descartáveis TNT", match: (p) => /\b(avental|touca)\b/.test(norm(p.name)) },
  { id: "compressa", label: "Curativos, Meias & Malha Tubular", match: (p) => /\b(compressa|malha tubular|meia termica)\b/.test(norm(p.name)) },
  { id: "mamadeira-bico", label: "Mamadeiras, Bicos & Chupetas", match: (p) => /^(mamadeira|bico|chupeta)\b/.test(norm(p.name)) },
  { id: "tala-colar", label: "Talas, Splints & Colares Cervicais", match: (p) => /\b(tala|colar|splint)\b/.test(norm(p.name)) },
  { id: "gelo-isopor", label: "Caixas & Berços de Isopor", match: (p) => /\b(gelo|isopor)\b/.test(norm(p.name)) }
];

interface RawCatalogEntry {
  codigo: string;
  nome: string;
  categoria?: string;
  medidas?: string;
  especificacoes?: string;
}

const CATEGORY_MAP: Record<string, string> = {
  "Higiene Pessoal": "higiene-pessoal",
  "Limpeza": "limpeza",
  "Hospitalar": "hospitalar",
  "Ferramentas": "ferramentas",
  "EPI": "epi",
  "Higiene & Absorventes": "higiene-absorventes",
  "Embalagens": "embalagens",
  "Diversos": "diversos"
};

function cleanProductTitle(rawName: string): string {
  return (rawName || "").trim().replace(/\s{2,}/g, " ");
}

function buildAbout(catLabel: string, cleanName: string, rawName: string): string {
  const n = norm(rawName);
  if (n.includes("fralda geriatrica")) return `${cleanName} de alta absorção, projetado para oferecer conforto prolongado, segurança contra vazamentos e praticidade na troca diária.`;
  if (n.includes("fralda")) return `${cleanName} com ajuste anatômico e toque macio, desenvolvido para manter a pele seca e protegida com máxima mobilidade.`;
  if (n.includes("absorvente")) return `${cleanName} com cobertura suave e alta capacidade de retenção para proteção segura no pós-operatório ou uso diário.`;
  if (n.includes("rodo")) return `${cleanName} desenvolvido para escoamento eficiente de água e secagem uniforme de pisos sem deixar marcas.`;
  if (n.includes("vassoura") || n.includes("vassourao") || n.includes("vasculho")) return `${cleanName} com cerdas resistentes para varrição eficiente de poeira, resíduos e sujidades em diferentes superfícies.`;
  if (n.includes("mop")) return `${cleanName} prático para higienização rápida de pisos, reduzindo o esforço operacional e otimizando o consumo de água.`;
  if (n.includes("cabo") || n.includes("prolongador")) return `${cleanName} com encaixe firme para acoplamento seguro de rodos, vassouras e acessórios de limpeza.`;
  if (n.includes("pano") || n.includes("flanela")) return `${cleanName} de alta absorção e resistência a lavagens frequentes, ideal para secar e dar acabamento sem riscar superfícies.`;
  if (n.includes("esponja") || n.includes("fibra")) return `${cleanName} desenvolvido para agilizar a remoção de gorduras, incrustações e sujeiras do dia a dia com ótimo rendimento.`;
  if (n.includes("capacho")) return `${cleanName} resistente para retenção de poeira e umidade em acessos de alto fluxo.`;
  if (n.includes("lixeira") || n.includes("pa de lixo")) return `${cleanName} estruturado para coleta e acondicionamento higiênico de resíduos com praticidade no esvaziamento.`;
  if (n.includes("sabonete") || n.includes("sabao") || n.includes("pasta para limpeza")) return `${cleanName} com formulação equilibrada para limpeza eficaz, promovendo remoção de sujidades e higienização confiável.`;
  if (n.includes("desentupidor")) return `${cleanName} de vedação eficiente, desenvolvido para desobstruir pias e vasos sanitários de forma mecânica e rápida.`;
  if (n.includes("disco enceradeira")) return `${cleanName} de alta performance para enceradeiras conservadoras, garantindo tratamento uniforme de pisos.`;
  if (n.includes("escova dental") || n.includes("fio dental")) return `${cleanName} voltado à higiene bucal diária com conforto, alcance eficiente e suavidade.`;
  if (n.includes("escova")) return `${cleanName} com ergonomia funcional e cerdas duráveis para limpeza precisa e sem esforço excessivo.`;
  if (n.includes("shampoo") || n.includes("condicionador") || n.includes("desodorante") || n.includes("haste flexivel") || n.includes("aparelho de barbear") || n.includes("cortador de unhas")) {
    return `${cleanName} selecionado para rotinas de cuidado pessoal, hotelaria, vestiários corporativos e uso doméstico.`;
  }
  if (n.includes("touca")) return `${cleanName} leve e respirável para controle sanitário e higiene em cozinhas, clínicas e áreas técnicas.`;
  if (n.includes("balde")) return `${cleanName} reforçado para preparo de soluções, transporte de água e apoio em serviços de manutenção.`;
  if (n.includes("martelo") || n.includes("arco de serra") || n.includes("trena")) return `${cleanName} robusto e preciso, projetado para rotinas de manutenção predial, reparos e medições profissionais.`;
  if (n.includes("isopor")) return `${cleanName} em poliestireno expandido (EPS) para isolamento térmico seguro e proteção física no transporte.`;
  if (n.includes("mamadeira") || n.includes("chupeta") || n.includes("bico")) return `${cleanName} fabricado com material atóxico e acabamento suave para segurança neonatal e pediátrica.`;
  if (n.includes("tala") || n.includes("colar") || n.includes("splint") || n.includes("malha tubular") || n.includes("meia termica")) {
    return `${cleanName} de padrão clínico-hospitalar, desenvolvido para oferecer conforto, imobilização segura e suporte assistencial.`;
  }
  return `${cleanName} pertencente à linha ${catLabel}, selecionado pela Faberminas para suprimento contínuo com excelente custo-benefício.`;
}

function buildDescription(rawName: string, catLabel: string, measures: string): string {
  const n = norm(rawName);
  const medidaInfo = measures && measures !== "Padrão comercial" ? ` Formato disponível: ${measures}.` : "";

  if (n.includes("fralda")) {
    return `Indicado para rotinas assistenciais em clínicas, residências e instituições.${medidaInfo} Verifique o ajuste nas abas laterais e elásticos após a colocação para garantir vedação completa e bem-estar.`;
  }
  if (n.includes("absorvente")) {
    return `Indicado para cuidados pós-operatórios e proteção íntima prolongada.${medidaInfo} Posicione de forma centralizada e realize trocas periódicas para manter a pele limpa e seca.`;
  }
  if (n.includes("rodo") || n.includes("mop") || n.includes("cabo") || n.includes("prolongador")) {
    return `Aplicado na manutenção de pisos frios, porcelanatos, corredores corporativos e áreas externas.${medidaInfo} Enxágue e deixe secar após o uso para prolongar a vida útil da base, borracha ou refil.`;
  }
  if (n.includes("vassoura") || n.includes("vassourao") || n.includes("vasculho")) {
    return `Recomendado para varrição interna e externa em condomínios, escritórios, comércios e residências.${medidaInfo} Armazene suspenso pelo cabo para preservar o alinhamento original das cerdas.`;
  }
  if (n.includes("pano") || n.includes("flanela") || n.includes("capacho")) {
    return `Ideal para higienização de bancadas, vidros, pisos e áreas de circulação em empresas e lares.${medidaInfo} Lave separadamente após o expediente de limpeza para manter a eficiência das fibras.`;
  }
  if (n.includes("esponja") || n.includes("fibra")) {
    return `Indicado para copas, cozinhas industriais, banheiros e manutenção geral.${medidaInfo} Quando utilizar fibras abrasivas em superfícies polidas ou antiaderentes, realize teste prévio em área discreta.`;
  }
  if (n.includes("lixeira") || n.includes("pa de lixo")) {
    return `Adequado para escritórios, sanitários, consultórios e áreas comuns condominiais.${medidaInfo} Combine com sacos plásticos compatíveis à capacidade para agilizar o descarte diário.`;
  }
  if (n.includes("disco enceradeira")) {
    return `Projetado para acoplamento em conservadoras e enceradeiras industriais em hospitais, shoppings e galpões.${medidaInfo} Centralize no prato suporte antes de iniciar a operação e higienize após o uso.`;
  }
  if (n.includes("martelo") || n.includes("arco de serra") || n.includes("trena") || n.includes("balde")) {
    return `Indicado para equipes de manutenção predial, zeladoria condominial, oficinas e uso doméstico.${medidaInfo} Utilize sempre conforme a capacidade e especificação técnica de trabalho.`;
  }
  if (n.includes("isopor")) {
    return `Indicado para acondicionamento térmico e transporte seguro de insumos sensíveis, medicamentos ou ampolas.${medidaInfo} Mantenha tampado durante todo o trajeto para preservar a estabilidade interna.`;
  }
  if (norm(catLabel) === "hospitalar") {
    return `Destinado ao suporte de procedimentos clínicos, ambulatoriais e cuidados hospitalares ou domiciliares.${medidaInfo} Armazenar em local limpo, seco e protegido da umidade, seguindo boas práticas de higiene.`;
  }
  if (norm(catLabel) === "higiene pessoal") {
    return `Indicado para abastecimento de sanitários, kits individuais, hotéis, clínicas e uso residencial.${medidaInfo} Disponível para cotação unitária (CPF) ou em lotes corporativos (CNPJ) com entrega própria.`;
  }
  return `Aplicável em rotinas profissionais e residenciais da linha ${catLabel}, atendendo pedidos avulsos (CPF) e reposições empresariais (CNPJ).${medidaInfo} Consulte disponibilidade e prazos de entrega em BH e Região via WhatsApp.`;
}

const RAW_ENTRIES: RawCatalogEntry[] = [
  { codigo: "00393", nome: "Fralda Descartável c/ Barreira e Indicador Karicia Infantil", categoria: "Higiene & Absorventes", medidas: "Tamanho PP", especificacoes: "Com barreira antivazamento e indicador de umidade, marca Karicia" },
  { codigo: "1686844", nome: "Absorvente Higiênico Pós-Operatório", categoria: "Higiene & Absorventes", medidas: "10cm x 40cm | Pct c/ 20un", especificacoes: "Uso pós-operatório, pacote com 20 unidades, marca Incontinence" },
  { codigo: "FLY350HO", nome: "Bico de Mamadeira Mamasil Silicone", categoria: "Hospitalar", medidas: "Padrão mamadeira", especificacoes: "Silicone atóxico, marca Fly Colors" },
  { codigo: "FLY353HO", nome: "Bico de Mamadeira Mini-Ortodôntico Silicone", categoria: "Hospitalar", medidas: "Mini-ortodôntico", especificacoes: "Silicone atóxico, marca Fly Colors" },
  { codigo: "FLY370HO", nome: "Bico de Mamadeira Ortodôntico Silicone", categoria: "Hospitalar", medidas: "Ortodôntico", especificacoes: "Silicone atóxico, marca Fly Colors" },
  { codigo: "FM0001", nome: "Fralda Infantil Neonatus", categoria: "Higiene & Absorventes", medidas: "Neonatal (0,8 a 2kg) | Pct c/ 20un", especificacoes: "Pacote com 20 unidades, linha Neonatus" },
  { codigo: "HF0120", nome: "Fralda Infantil Cherito", categoria: "Higiene & Absorventes", medidas: "Neonatal (0,8 a 2kg) | Pct c/ 20un", especificacoes: "Pacote com 20 unidades, marca Cherito" },
  { codigo: "LOLLY1", nome: "Chupeta Silicone Bebês", categoria: "Hospitalar", medidas: "0 a 6 meses", especificacoes: "Silicone macio atóxico, marca Lolly" },
  { codigo: "LOLLY1971-00-AZ", nome: "Mamadeira Mini Tip Bico Silicone Redondo", categoria: "Hospitalar", medidas: "50ml", especificacoes: "Bico de silicone redondo, marca Lolly" },
  { codigo: "MH00393", nome: "Fralda Infantil Karicia c/ Barreira e Indicador", categoria: "Higiene & Absorventes", medidas: "Tamanho PP | Pct c/ 16un", especificacoes: "Com barreira antivazamento e indicador de umidade, marca Karicia" },
  { codigo: "MH00401", nome: "Fralda Infantil Karicia c/ Barreira e Indicador", categoria: "Higiene & Absorventes", medidas: "Tamanho P | Pct c/ 14un", especificacoes: "Com barreira antivazamento e indicador de umidade, marca Karicia" },
  { codigo: "MH00402", nome: "Fralda Infantil Karicia c/ Barreira e Indicador", categoria: "Higiene & Absorventes", medidas: "Tamanho M | Pct c/ 12un", especificacoes: "Com barreira antivazamento e indicador de umidade, marca Karicia" },
  { codigo: "MH00403", nome: "Fralda Infantil Karicia c/ Barreira e Indicador", categoria: "Higiene & Absorventes", medidas: "Tamanho G | Pct c/ 10un", especificacoes: "Com barreira antivazamento e indicador de umidade, marca Karicia" },
  { codigo: "MH00404", nome: "Fralda Infantil Karicia c/ Barreira e Indicador", categoria: "Higiene & Absorventes", medidas: "Tamanho EG | Pct c/ 10un", especificacoes: "Com barreira antivazamento e indicador de umidade, marca Karicia" },
  { codigo: "MH00430", nome: "Fralda Geriátrica Incontinence", categoria: "Higiene & Absorventes", medidas: "Tamanho G | Pct c/ 08un", especificacoes: "Uso geriátrico/adulto, marca Incontinence" },
  { codigo: "MH00431", nome: "Fralda Geriátrica Incontinence", categoria: "Higiene & Absorventes", medidas: "Tamanho EG | Pct c/ 08un", especificacoes: "Uso geriátrico/adulto, marca Incontinence" },
  { codigo: "MH00432", nome: "Fralda Geriátrica Incontinence", categoria: "Higiene & Absorventes", medidas: "Tamanho P | Pct c/ 08un", especificacoes: "Uso geriátrico/adulto, marca Incontinence" },
  { codigo: "MH00453", nome: "Fralda Infantil Karicia c/ Barreira e Indicador", categoria: "Higiene & Absorventes", medidas: "Tamanho SEG | Pct c/ 08un", especificacoes: "Com barreira antivazamento e indicador de umidade, marca Karicia" },
  { codigo: "MH00465", nome: "Fralda Geriátrica Medifral Plus Sec c/ Barreira", categoria: "Higiene & Absorventes", medidas: "Tamanho P | Pct c/ 08un", especificacoes: "Gel absorvente, barreira antivazamento e indicador de umidade, marca Medifral Plus" },
  { codigo: "MH00466", nome: "Fralda Geriátrica Medifral Plus Sec c/ Barreira", categoria: "Higiene & Absorventes", medidas: "Tamanho M | Pct c/ 08un", especificacoes: "Gel absorvente, barreira antivazamento e indicador de umidade, marca Medifral Plus" },
  { codigo: "MH00467", nome: "Fralda Geriátrica Medifral Plus Sec c/ Barreira", categoria: "Higiene & Absorventes", medidas: "Tamanho G | Pct c/ 08un", especificacoes: "Gel absorvente, barreira antivazamento e indicador de umidade, marca Medifral Plus" },
  { codigo: "MH101148", nome: "Splint Intranasal Especial", categoria: "Hospitalar", medidas: "Cartela c/ 02 unidades", especificacoes: "Silicone grau médico, modelo especial, marca Medi House" },
  { codigo: "MSO45", nome: "Malha Tubular para Dedos Cru", categoria: "Hospitalar", medidas: "Rolo 25 metros", especificacoes: "Algodão cru tubular para curativos digitais" },
  { codigo: "MSO55", nome: "Tala Metálica Imobilizadora c/ Espuma", categoria: "Hospitalar", medidas: "19mm x 180mm", especificacoes: "Alumínio moldável revestido com espuma, marca MSO" },
  { codigo: "MSO70", nome: "Colar Cervical de Espuma", categoria: "Hospitalar", medidas: "Tamanho P", especificacoes: "Espuma anatômica com fecho aderente, marca MSO" },
  { codigo: "MSO71", nome: "Colar Cervical de Espuma", categoria: "Hospitalar", medidas: "Tamanho M", especificacoes: "Espuma anatômica com fecho aderente, marca MSO" },
  { codigo: "MSO72", nome: "Colar Cervical de Espuma", categoria: "Hospitalar", medidas: "Tamanho G", especificacoes: "Espuma anatômica com fecho aderente, marca MSO" },
  { codigo: "MSO730", nome: "Meia Térmica de Algodão", categoria: "Hospitalar", medidas: "Tamanho único", especificacoes: "Algodão térmico para conforto hospitalar, marca MSO" },
  { codigo: "PRD00001", nome: "Fralda Geriátrica Medifral Plus Sec c/ Barreira", categoria: "Higiene & Absorventes", medidas: "Tamanho EG | Pct c/ 08un", especificacoes: "Gel absorvente, barreira antivazamento e indicador de umidade, marca Medifral Plus" },
  { codigo: "PRD00030", nome: "Caixa Térmica Isopor", categoria: "Embalagens", medidas: "Capacidade 500g", especificacoes: "Poliestireno expandido (EPS) com tampa, marca Isofort" },
  { codigo: "PRD00031", nome: "Berço Isopor p/ 05 Ampolas", categoria: "Embalagens", medidas: "Para 05 ampolas", especificacoes: "Suporte protetor em isopor (EPS) para transporte de ampolas, marca Isofort" },
  { codigo: "TLG7364", nome: "Touca TNT Sanfonada Branca", categoria: "EPI", medidas: "Gramatura 10g/m² | Tamanho único", especificacoes: "TNT descartável sanfonada com elástico duplo, cor branca, marca Talge" }
];

function curateRoomsAndSegments(
  item: RawCatalogEntry,
  _catId: string
): { rooms: string[]; segments: string[] } {
  const n = norm(item.nome);

  // 1. Imobilização, curativos e transporte de ampolas
  if (
    n.includes("splint intranasal") ||
    n.includes("malha tubular") ||
    n.includes("tala metalica") ||
    n.includes("colar cervical") ||
    n.includes("meia termica") ||
    n.includes("berco isopor")
  ) {
    return { rooms: [], segments: ["clinicas"] };
  }

  // 2. Mamadeiras, bicos e caixa térmica EPS
  if (n.includes("bico de mamadeira") || n.includes("mamadeira") || n.includes("caixa termica isopor") || n.includes("touca tnt")) {
    return { rooms: ["cozinha"], segments: ["clinicas"] };
  }

  // 3. Chupetas, fraldas e absorvente pós-operatório
  if (n.includes("chupeta") || n.includes("fralda") || n.includes("absorvente higienico")) {
    return { rooms: ["banheiro"], segments: ["clinicas"] };
  }

  return { rooms: ["area-servico"], segments: ["clinicas"] };
}

export const REAL_CATALOG_PRODUCTS: Product[] = RAW_ENTRIES.map((item, idx) => {
  const catLabel = item.categoria && CATEGORY_MAP[item.categoria] ? item.categoria : "Diversos";
  const catId = CATEGORY_MAP[catLabel] || "diversos";
  const measures = (item.medidas || "").trim() || "Padrão comercial";
  const spec = (item.especificacoes || "").trim() || "Uso geral / padrão distribuidor";
  const cleanName = cleanProductTitle(item.nome);
  const { rooms, segments } = curateRoomsAndSegments(item, catId);

  return {
    id: idx + 1,
    sku: item.codigo,
    name: cleanName,
    category: catId,
    rooms,
    segments,
    about: buildAbout(catLabel, cleanName, item.nome),
    description: buildDescription(item.nome, catLabel, measures),
    measures,
    spec,
    qtdMinima: 1,
    image: ""
  };
});

export const REAL_CATEGORIES: Category[] = BASE_CATEGORIES.filter((cat) =>
  REAL_CATALOG_PRODUCTS.some((product) => product.category === cat.id)
);
