import lojavirtualAdminDb from "@/data/lojavirtual-admin-db.json";
import { SITE_CONFIG } from "@/lib/constants";
import type {
  AbandonedCartRecord,
  AdminAuditLogEntry,
  AdminTaskNotice,
  AffiliateRecord,
  AutoEmailTemplate,
  CouponRecord,
  CustomerRecord,
  FunnelStats,
  OrderRecord,
  ProductOverride,
  ProductQuestion,
  SearchTermLog,
  StoreCustomPage,
  StoreGeneralSettings,
  TimelineEvent,
  VisitorSession,
  WholesalePromotionRule
} from "@/lib/types";

export const LOJAVIRTUAL_DB_META = lojavirtualAdminDb.meta;

// Tabela real de juros automáticos da Cielo (Gateway 17 extraído da LojaVirtual oficial)
export const OFFICIAL_CIELO_INTEREST_TABLE: Record<number, number> = {
  1: 0,
  2: 0,
  3: 0,
  4: 7.76,
  5: 8.19,
  6: 8.92,
  7: 9.41,
  8: 9.47,
  9: 9.78,
  10: 9.99,
  11: 10.65,
  12: 11.43
};

export const DEFAULT_STORE_SETTINGS: StoreGeneralSettings = {
  nome_loja: "NORTEMEDICA COMERCIO E REPRESENTAÇÕES LTDA.",
  razao_social: "NORTEMEDICA COMERCIO E REPRESENTAÇÕES LTDA",
  representante_legal: "Jonatas da Silva Ferreira",
  inscricao_estadual: "00000001282964",
  plano_atual: "Loja Mais 300 (Ilimitado na Nova Plataforma)",
  limite_produtos_plano: 300,
  dominio_principal: "www.nortemedica.com.br",
  ssl_ativo: true,
  em_manutencao: false,
  estilo_negocio: "loja_padrao",
  mensagem_manutencao:
    "Estamos atualizando nosso catálogo médico-hospitalar. Voltamos em instantes ou atenda-se pelo WhatsApp Comercial.",
  descricao_seo:
    "Produtos e Equipamentos Médicos Hospitalar e Laboratorial e Assistência Técnica",
  palavras_chave_seo:
    "Laboratório, Hospitalar, hospital, Medica, dental, medico, loja de produtos medicos laboratorial em porto velho, nortemedica, norte medica, sinnowa, biotecnica, sercon, instramed, nortemedica em rondonia, Produtos Medicos Hospitalar, Autoclaves Horizontal, Monitor Multiparametrico, Balança eletronica digital antropometrica, cardioversor desfibrilador, desfibrilador, sensor para oximetria de pulso, cardioversor, Ventilador Pulmonar mecânico, Instramed, Magnamed, SERCON, ASSISTÊNCIA TÉCNICA",

  cnpj: SITE_CONFIG.cnpj,
  telefone: "(69) 3222-5705",
  telefone_secundario: "(69) 3222-6544",
  whatsapp: "5569993668204",
  whatsapp_flutuante_ativo: true,
  whatsapp_mensagem_padrao:
    "Olá, tudo bem? Gostaria de ter mais informações sobre ",
  horario_atendimento: "Horário Comercial (Segunda a Sexta, 08h às 18h)",
  email: "licita@nortemedica.com.br",
  email_remetente_nome: "NORTEMEDICA",
  email_remetente_endereco: "contato@nortemedica.com.br",
  email_cadastro: "nortemedica@nortemedica.com",
  endereco:
    "Av. Guanabara, 1275 (sub esquina com Almirante Barroso) - Nossa Senhora das Graças - Porto Velho - RO - CEP 76804-131",
  facebook_url: "https://www.facebook.com/nortemedica.comercio",
  instagram_url: "https://www.instagram.com/nortemedica/",
  pinterest_url: "https://br.pinterest.com/pin/592012313503531882/",

  // PIX Oficial extraído da LojaVirtual (Gateway 7 - ID 63413)
  pix_ativo: true,
  pix_tipo_chave: "E-mail",
  pix_chave: "financeiro@nortemedica.com",
  pix_beneficiario: "NORTEMEDICA COM E REPRESENTAÇÕES LTDA",
  pix_desconto_padrao: 0,

  // Depósito Bancário Oficial extraído da LojaVirtual (Gateway 7 - ID 25800)
  deposito_ativo: true,
  deposito_banco: "Banco do Brasil (001)",
  deposito_agencia: "0102-3",
  deposito_conta: "112802-7 (Op. 001 Conta Corrente)",
  deposito_titular: "NORTEMEDICA COM E REPR LTDA (CNPJ: 06.253.085/0001-04)",
  deposito_desconto_pct: 0,

  // Cielo Cartões Oficial extraído da LojaVirtual (Gateway 17)
  cartao_ativo: true,
  cartao_gateway_nome: "Cielo (Análise de Risco Ativa)",
  cartao_max_parcelas: 12,
  cartao_parcelas_sem_juros: 3,
  cartao_parcela_minima: 30,
  cartao_tabela_juros: OFFICIAL_CIELO_INTEREST_TABLE,
  cartao_taxa_juros_mensal: 1.99,
  cartao_taxa_operadora_pct: 3.49,

  boleto_ativo: true,
  boleto_prazo_dias: 3,

  // Funções Avançadas & Aplicativos Reais
  alerta_acabando_ativo: true,
  estoque_minimo_padrao: 5,
  vendas_pf_pj: true,
  compra_sem_cadastro: true,
  preco_avista_destaque: true,
  prazo_cancelamento_auto_dias: 10,
  valor_minimo_pedido: 0,
  mostrar_estoque_vitrine: true,
  ocultar_produtos_sem_estoque: false,
  tambem_comprou_ativo: true,
  google_shopping_ativo: true,
  facebook_pixel_ativo: true,
  facebook_pixel_id: "https://www.facebook.com/nortemedica.comercio",
  script_head_custom: "",
  script_body_custom:
    '<script src="https://metrics.datatraceo.com/js/loja-virtual-a668eb.js" async></script>',

  notificar_novo_cadastro: true,
  notificar_pagamento_aprovado: true,
  notificar_encomenda_entregue: true,
  notificar_estoque_critico: true
};

// Promoções reais extraídas de /admin_loja/atacado/listar_promocoes/
export const INITIAL_WHOLESALE_PROMOTIONS: WholesalePromotionRule[] = [
  {
    id: "promo-14729",
    codigo: "14729",
    nome_regra: "MASCARA E PRESILHA (Atacado & Varejo por Grupo)",
    modalidade: "grupo_atacado",
    desconto_pct: 15,
    valor_minimo: 0,
    ativo: true
  },
  {
    id: "promo-3794",
    codigo: "3794",
    nome_regra: "Umidificador Ultra-Sônico Allergy Free Dual G-Tech (Desconto por Compra)",
    modalidade: "valor_compra",
    desconto_pct: 10,
    valor_minimo: 250,
    ativo: true
  }
];

// Páginas Institucionais reais extraídas de Configurações Gerais -> Páginas da Loja
export const INITIAL_CUSTOM_PAGES: StoreCustomPage[] = [
  {
    id: "pg-2017267",
    codigo: "2017267",
    titulo: "POLÍTICA DE DEVOLUÇÃO",
    slug: "politica-de-devolucao",
    ativa: true,
    conteudo: `A NORTEMEDICA COMERCIO E REPRESENTAÇÕES LTDA. (CNPJ 06.253.085/0001-04) garante total transparência e respeito ao Código de Defesa do Consumidor e às normas sanitárias vigentes para equipamentos e suprimentos médico-hospitalares.

1. Prazo para Troca ou Arrependimento:
Solicitações de devolução por arrependimento podem ser registradas em até 7 (sete) dias corridos após o recebimento da mercadoria, desde que o equipamento ou insumo esteja lacrado em sua embalagem original, sem indícios de uso clínico e acompanhado da respectiva Nota Fiscal (NF-e).

2. Garantia Técnica e Assistência Autorizada:
Em caso de defeito de fabricação, nossa Engenharia Clínica própria em Porto Velho/RO realiza o suporte técnico e encaminhamento junto ao fabricante oficial dentro do prazo de garantia de cada equipamento.

3. Atendimento Rápido:
Entre em contato pelos telefones (69) 3222-5705 / WhatsApp (69) 99366-8204 ou e-mail contato@nortemedica.com.br informando o número do pedido.`
  },
  {
    id: "pg-2014014",
    codigo: "2014014",
    titulo: "REGISTRO ANVISA",
    slug: "registro-anvisa",
    ativa: true,
    conteudo: `Conformidade Sanitária e Regulamentação ANVISA — Norte Médica

A NORTEMEDICA COMERCIO E REPRESENTAÇÕES LTDA. atua regularmente no comércio atacadista e varejista de instrumentos, materiais e equipamentos médico-hospitalares, cirúrgicos e laboratoriais, trabalhando exclusivamente com fabricantes homologados pela Agência Nacional de Vigilância Sanitária (ANVISA) e certificação INMETRO quando aplicável.

• Rastreabilidade de Lote e Número de Série na Nota Fiscal Eletrônica (NF-e);
• Autorização de Funcionamento e Licenciamento Sanitário vigentes;
• Suporte documental completo para processos de Licitação Pública, Pregões Eletrônicos, Hospitais e Clínicas em todo o território nacional (licita@nortemedica.com.br).`
  },
  {
    id: "pg-125291",
    codigo: "125291",
    titulo: "QUEM SOMOS",
    slug: "quem-somos",
    ativa: true,
    conteudo: `Fundada em Porto Velho/RO (Av. Guanabara, 1275 - Bairro Nossa Senhora das Graças), a Norte Médica é referência na distribuição de equipamentos hospitalares, laboratoriais, UTI neonatal, esterilização/autoclaves, cardiologia e engenharia clínica autorizada, atendendo clínicas, hospitais e profissionais da saúde em todo o Brasil.`
  },
  {
    id: "pg-331073",
    codigo: "331073",
    titulo: "GALERIA",
    slug: "galeria",
    ativa: false,
    conteudo: `Galeria institucional de equipamentos, showroom e laboratório de engenharia clínica da Norte Médica.`
  }
];

export const INITIAL_AUTO_EMAILS: AutoEmailTemplate[] = [
  {
    codigo: "01",
    titulo: "Confirmação de Novo Pedido Recebido",
    gatilho: "Imediatamente após finalizar o checkout",
    assunto: "[Norte Médica] Recebemos seu pedido #{codigo_pedido}",
    ativo: true
  },
  {
    codigo: "03",
    titulo: "Confirmação de Pagamento Aprovado",
    gatilho: "Quando o status muda para Pago",
    assunto: "[Norte Médica] Pagamento confirmado — Pedido #{codigo_pedido}",
    ativo: true
  },
  {
    codigo: "07",
    titulo: "Pedido Enviado + Código de Rastreamento",
    gatilho: "Ao inserir o código de rastreio e marcar como Enviado",
    assunto: "[Norte Médica] Seu pedido #{codigo_pedido} está a caminho!",
    ativo: true
  },
  {
    codigo: "29",
    titulo: "Recuperação de Carrinho Abandonado (24h)",
    gatilho: "24 horas após abandono do carrinho sem concluir compra",
    assunto: "[Norte Médica] Seus equipamentos médicos continuam reservados no carrinho",
    ativo: true
  },
  {
    codigo: "42",
    titulo: "Alerta Interno de Estoque Crítico",
    gatilho: "Quando um produto atinge o estoque mínimo configurado",
    assunto: "[Alerta Gestor] Produto com estoque crítico na loja",
    ativo: true
  },
  {
    codigo: "64",
    titulo: "Solicitação de Avaliação pós-entrega (+4 dias)",
    gatilho: "4 dias após encomenda marcada como Entregue",
    assunto: "[Norte Médica] Como foi sua experiência com nossos equipamentos?",
    ativo: true
  }
];

// ============================================================================
// ISOLAMENTO TOTAL DO CATÁLOGO DE PRODUTOS (190 produtos intocados como estão)
// ============================================================================
export const INITIAL_LOW_STOCK_OVERRIDES: Record<number, ProductOverride> = {};

// ============================================================================
// BANCO OPERACIONAL REAL DA LOJAVIRTUAL CRUZADO (Somente Leitura -> Admin)
// ============================================================================
export const INITIAL_ORDERS: OrderRecord[] =
  lojavirtualAdminDb.orders as unknown as OrderRecord[];

export const INITIAL_CUSTOMERS: CustomerRecord[] =
  lojavirtualAdminDb.customers as unknown as CustomerRecord[];

export const INITIAL_ABANDONED_CARTS: AbandonedCartRecord[] =
  lojavirtualAdminDb.abandoned_carts as unknown as AbandonedCartRecord[];

export const INITIAL_TIMELINE: TimelineEvent[] =
  lojavirtualAdminDb.timeline as unknown as TimelineEvent[];

export const INITIAL_PRODUCT_QUESTIONS: ProductQuestion[] =
  lojavirtualAdminDb.questions as unknown as ProductQuestion[];

export const INITIAL_SEARCH_LOGS: SearchTermLog[] =
  lojavirtualAdminDb.search_logs as unknown as SearchTermLog[];

export const INITIAL_VISITORS: VisitorSession[] =
  lojavirtualAdminDb.visitors as unknown as VisitorSession[];

export const INITIAL_STATE_ACCESS_MAP: Record<string, number> =
  lojavirtualAdminDb.state_access_map;

export const INITIAL_FUNNEL_STATS: FunnelStats =
  lojavirtualAdminDb.funnel_stats;

export const INITIAL_AUDIT_LOGS: AdminAuditLogEntry[] = [
  {
    id: "log-lv-sync-db",
    usuario: "nortemedica",
    acao: "Cruzamento Completo do Banco LojaVirtual",
    detalhe:
      "384 clientes, 264 pedidos históricos, 6 carrinhos abandonados, 16 eventos da linha do tempo e 96 termos de busca cruzados com os 190 produtos isolados.",
    created_at: lojavirtualAdminDb.meta.extracted_at
  },
  {
    id: "log-1",
    usuario: "nortemedica",
    acao: "Sincronização Inicial de Parâmetros & Temas",
    detalhe:
      "Contratos Correios (03220/03298), Eucatur RO/AC, PIX financeiro@nortemedica.com, Cielo 12x e TEMA 13 carregados.",
    created_at: "2026-12-10T23:30:00.000Z"
  }
];

export const INITIAL_AFFILIATES: AffiliateRecord[] = [];

export const DEFAULT_COUPONS: CouponRecord[] = [
  {
    id: "cup-hosp5",
    codigo: "HOSPITAL5",
    descricao: "5% de desconto em equipamentos e insumos médico-hospitalares",
    tipo: "percentual",
    valor: 5,
    valor_minimo_pedido: 300,
    usos: 0,
    ativo: false
  }
];

export const INITIAL_ADMIN_NOTICES: AdminTaskNotice[] = [
  {
    id: "notice-lv-db",
    titulo: "Banco Operacional LojaVirtual Cruzado (384 Clientes & 264 Pedidos)",
    descricao:
      "Catálogo de 190 produtos mantido 100% isolado; histórico completo de clientes, pedidos, rastreios e dúvidas vinculado na área administrativa.",
    nivel: "informacao",
    urgente: false,
    concluida: false,
    created_at: lojavirtualAdminDb.meta.extracted_at
  }
];
