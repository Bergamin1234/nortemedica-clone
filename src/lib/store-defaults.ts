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

export const INITIAL_ABANDONED_CARTS: AbandonedCartRecord[] = [
  {
    id: "ab-1",
    nome_cliente: "Hospital Regional São Francisco",
    email: "compras@hrsaofrancisco.com.br",
    telefone: "(69) 99210-4418",
    cidade_uf: "Ji-Paraná - RO",
    valor_total: 1850,
    itens_resumo: "2x Resistência Autoclave 8000W + 1x Guarnição Silicone Sercon",
    email_recuperacao_enviado: true,
    updated_at: new Date(Date.now() - 18 * 3600 * 1000).toISOString()
  },
  {
    id: "ab-2",
    nome_cliente: "Clínica Médica Bem Estar",
    email: "atendimento@clinicabemestarac.com.br",
    telefone: "(68) 99945-7712",
    cidade_uf: "Rio Branco - AC",
    valor_total: 700,
    itens_resumo: "2x Frasco Plástico 5 Litros com Tampa Nevoni",
    email_recuperacao_enviado: false,
    updated_at: new Date(Date.now() - 5 * 3600 * 1000).toISOString()
  }
];

export const INITIAL_SEARCH_LOGS: SearchTermLog[] = [
  { termo: "autoclave", buscas: 142, ultima_busca: new Date().toISOString() },
  { termo: "desfibrilador dea", buscas: 98, ultima_busca: new Date().toISOString() },
  { termo: "guarnição sercon", buscas: 84, ultima_busca: new Date().toISOString() },
  { termo: "berço aquecido", buscas: 67, ultima_busca: new Date().toISOString() },
  { termo: "lavadora ultrassônica", buscas: 61, ultima_busca: new Date().toISOString() },
  { termo: "incubadora neonatal", buscas: 53, ultima_busca: new Date().toISOString() },
  { termo: "tubo silicone", buscas: 49, ultima_busca: new Date().toISOString() },
  { termo: "monitor multiparamétrico", buscas: 44, ultima_busca: new Date().toISOString() }
];

export const INITIAL_AUDIT_LOGS: AdminAuditLogEntry[] = [
  {
    id: "log-1",
    usuario: "nortemedica",
    acao: "Sincronização Inicial LojaVirtual",
    detalhe:
      "Contratos Correios (03220/03298), Eucatur RO/AC, PIX financeiro@nortemedica.com, Cielo 12x e TEMA 13 carregados.",
    created_at: new Date().toISOString()
  }
];

export const INITIAL_AFFILIATES: AffiliateRecord[] = [];

export const INITIAL_LOW_STOCK_OVERRIDES: Record<number, ProductOverride> = {
  1: { estoque: 3, estoque_minimo: 5, alerta_acabando: true },
  11: { estoque: 2, estoque_minimo: 4, alerta_acabando: true },
  12: { estoque: 4, estoque_minimo: 5, alerta_acabando: true },
  25: { estoque: 2, estoque_minimo: 5, alerta_acabando: true }
};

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

function daysAgoIso(days: number, hourOffset = 2): string {
  const d = new Date(Date.now() - days * 24 * 60 * 60 * 1000 - hourOffset * 3600 * 1000);
  return d.toISOString();
}

export const INITIAL_PRODUCT_QUESTIONS: ProductQuestion[] = [
  {
    id: "q-lavadora-01",
    produto_id: 66,
    produto_nome: "Lavadora Ultrassônica BR 5 LC",
    produto_slug: "lavadora_ultrassonica_br_5_lc",
    produto_sku: "2167086",
    nome_cliente: "Dra. Mariana Vasconcelos — CME Hospital São Lucas",
    email_cliente: "cme@hospitalsaolucas.med.br",
    telefone_cliente: "(11) 99412-8830",
    cidade_uf: "São Paulo - SP",
    pergunta:
      "Olá! Esta Lavadora Ultrassônica BR 5 LC possui aquecimento integrado e cesto em inox cirúrgico? Qual o prazo de envio para São Paulo/SP com nota fiscal para CNPJ hospitalar?",
    status: "pendente",
    created_at: daysAgoIso(0, 1)
  },
  {
    id: "q-berco-02",
    produto_id: 49,
    produto_nome: "BERÇO AQUECIDO MODELO NEOSOLUTION",
    produto_slug: "berco_aquecido_modelo_neosolution",
    produto_sku: "9248559",
    nome_cliente: "Eng. Clínico Carlos Eduardo — Maternidade Santa Clara",
    email_cliente: "engenharia@maternidadesantaclara.com.br",
    telefone_cliente: "(92) 98140-5510",
    cidade_uf: "Manaus - AM",
    pergunta:
      "Prezados, precisamos de cotação de 3 unidades do Berço Aquecido Modelo Neosolution com sensor de pele RN e balança integrada para entrega em Manaus/AM.",
    status: "pendente",
    created_at: daysAgoIso(1, 3)
  },
  {
    id: "q-incubadora-03",
    produto_id: 7,
    produto_nome: "INCUBADORA NEONATAL ESTACIONARIA",
    produto_slug: "incubadora_neonatal_estacionaria_",
    produto_sku: "9248549",
    nome_cliente: "Roberto Almeida — Compras UTI Neonatal",
    email_cliente: "compras@institutoneovida.org.br",
    telefone_cliente: "(65) 99205-1944",
    cidade_uf: "Cuiabá - MT",
    pergunta:
      "A Incubadora Neonatal Estacionária acompanha cúpula de parede dupla e certificado de calibração RBC? Vocês atendem faturamento via pregão/empenho?",
    resposta:
      "Sim! Possui registro ANVISA ativo, cúpula acrílica óptica e suporte completo da engenharia clínica Nortemedica. Enviamos orçamento formal por e-mail.",
    status: "respondida",
    created_at: daysAgoIso(2, 5)
  }
];

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    codigo_pedido: "NM-20261209-H8K2",
    tipo_cliente: "PJ",
    nome_cliente: "Clínica Cardiológica Vida Plena Ltda",
    documento: "18.452.910/0001-64",
    email: "financeiro@clinicavidaplena.com.br",
    telefone: "(69) 99244-1180",
    cep: "76804-131",
    endereco: "Av. Carlos Gomes",
    numero: "2140",
    complemento: "Sala 304",
    bairro: "São Cristóvão",
    cidade: "Porto Velho",
    estado: "RO",
    subtotal: 8000,
    frete_tipo: "EUCATUR CARGAS E ENCOMENDAS (RO Capital e Interior)",
    frete_valor: 80,
    desconto: 0,
    taxas: 0,
    total: 8080,
    metodo_pagamento: "PIX",
    status_pagamento: "Pago",
    status_pedido: "Aguardando envio",
    observacoes: "Emitir NF-e com destaque do número de série do DEA.",
    created_at: daysAgoIso(0, 3),
    dados_pagamento: {
      chave_pix: "financeiro@nortemedica.com"
    },
    itens: [
      {
        produto_id: 11,
        sku: "2167846",
        nome_produto: "DEA - DESFIBRILADOR EXTERNO AUTOMÁTICO - Toth 5800",
        preco_unitario: 8000,
        quantidade: 1,
        subtotal: 8000
      }
    ]
  },
  {
    codigo_pedido: "NM-20261208-M4P9",
    tipo_cliente: "PJ",
    nome_cliente: "Centro Cirúrgico Integrado do Norte S/A",
    documento: "24.801.332/0001-19",
    email: "suprimentos@ccintegrado.com.br",
    telefone: "(68) 99911-3402",
    cep: "69900-070",
    endereco: "Rua Marechal Deodoro",
    numero: "890",
    complemento: "Bloco B",
    bairro: "Centro",
    cidade: "Rio Branco",
    estado: "AC",
    subtotal: 1900,
    frete_tipo: "EUCATUR CARGAS ACRE",
    frete_valor: 80,
    desconto: 0,
    taxas: 0,
    total: 1980,
    metodo_pagamento: "CARTAO",
    status_pagamento: "Pago",
    status_pedido: "Enviado",
    codigo_rastreio: "QF849201745BR",
    created_at: daysAgoIso(1, 6),
    dados_pagamento: {
      parcelas: 3,
      valor_parcela: 660
    },
    itens: [
      {
        produto_id: 25,
        sku: "4025994",
        nome_produto: "RESISTENCIA AUTOCLAVE 8000W -230 C/ PÇO P/ TERM 60CM",
        preco_unitario: 950,
        quantidade: 2,
        subtotal: 1900
      }
    ]
  },
  {
    codigo_pedido: "NM-20261205-A9T1",
    tipo_cliente: "PF",
    nome_cliente: "Dr. Henrique Mendonça",
    documento: "741.289.032-15",
    email: "dr.henrique@consultoriomendonca.med.br",
    telefone: "(11) 98821-7090",
    cep: "04038-001",
    endereco: "Rua Borges Lagoa",
    numero: "1080",
    complemento: "Conj. 72",
    bairro: "Vila Clementino",
    cidade: "São Paulo",
    estado: "SP",
    subtotal: 1050,
    frete_tipo: "Correios SEDEX",
    frete_valor: 118.4,
    desconto: 0,
    taxas: 0,
    total: 1168.4,
    metodo_pagamento: "PIX",
    status_pagamento: "Pago",
    status_pedido: "Atrasado",
    codigo_rastreio: "SX219048332BR",
    created_at: daysAgoIso(4, 2),
    dados_pagamento: {
      chave_pix: "financeiro@nortemedica.com"
    },
    itens: [
      {
        produto_id: 1,
        sku: "6522698",
        nome_produto: "FRASCO PLASTICO 5 LITROS COM TAMPA NEVONI - PARA ASPIRADORES CIRÚRGICOS",
        preco_unitario: 350,
        quantidade: 3,
        subtotal: 1050
      }
    ]
  },
  {
    codigo_pedido: "NM-20261202-R3V7",
    tipo_cliente: "PJ",
    nome_cliente: "Laboratório BioDiagnóstico Amazônia Ltda",
    documento: "09.312.774/0001-08",
    email: "compras@biodiagnostico.com.br",
    telefone: "(69) 3225-9012",
    cep: "76820-112",
    endereco: "Av. Sete de Setembro",
    numero: "3415",
    complemento: "",
    bairro: "Agenor de Carvalho",
    cidade: "Porto Velho",
    estado: "RO",
    subtotal: 1500,
    frete_tipo: "Retirada na Loja",
    frete_valor: 0,
    desconto: 0,
    taxas: 0,
    total: 1500,
    metodo_pagamento: "DEPOSITO",
    status_pagamento: "Pago",
    status_pedido: "Entregue",
    created_at: daysAgoIso(7, 4),
    dados_pagamento: {
      dados_bancarios: "Banco do Brasil Ag. 0102-3 CC 112802-7"
    },
    itens: [
      {
        produto_id: 34,
        sku: "7971121",
        nome_produto: "BOMBA D AGUA INOX PARA AUTOCLAVE 0,5 HP / 50 L/MIM BIVOLT",
        preco_unitario: 900,
        quantidade: 1,
        subtotal: 900
      },
      {
        produto_id: 14,
        sku: "10755210",
        nome_produto:
          "GUARNIÇÃO SILICONE P VEDAÇÃO DE PORTA DE AUTOCLAVE SERCON 2640 MM P PORTA 560 X 760",
        preco_unitario: 600,
        quantidade: 1,
        subtotal: 600
      }
    ]
  }
];

export const INITIAL_CUSTOMERS: CustomerRecord[] = [
  {
    id: "cust-1",
    tipo: "PJ",
    nome: "Clínica Cardiológica Vida Plena Ltda",
    documento: "18.452.910/0001-64",
    email: "financeiro@clinicavidaplena.com.br",
    telefone: "(69) 99244-1180",
    cep: "76804-131",
    endereco: "Av. Carlos Gomes",
    numero: "2140",
    complemento: "Sala 304",
    bairro: "São Cristóvão",
    cidade: "Porto Velho",
    estado: "RO",
    total_pedidos: 1,
    total_gasto: 8080,
    created_at: daysAgoIso(10)
  },
  {
    id: "cust-2",
    tipo: "PJ",
    nome: "Centro Cirúrgico Integrado do Norte S/A",
    documento: "24.801.332/0001-19",
    email: "suprimentos@ccintegrado.com.br",
    telefone: "(68) 99911-3402",
    cep: "69900-070",
    endereco: "Rua Marechal Deodoro",
    numero: "890",
    complemento: "Bloco B",
    bairro: "Centro",
    cidade: "Rio Branco",
    estado: "AC",
    total_pedidos: 1,
    total_gasto: 1980,
    created_at: daysAgoIso(8)
  },
  {
    id: "cust-3",
    tipo: "PF",
    nome: "Dr. Henrique Mendonça",
    documento: "741.289.032-15",
    email: "dr.henrique@consultoriomendonca.med.br",
    telefone: "(11) 98821-7090",
    cep: "04038-001",
    endereco: "Rua Borges Lagoa",
    numero: "1080",
    complemento: "Conj. 72",
    bairro: "Vila Clementino",
    cidade: "São Paulo",
    estado: "SP",
    total_pedidos: 1,
    total_gasto: 1168.4,
    created_at: daysAgoIso(6)
  },
  {
    id: "cust-4",
    tipo: "PJ",
    nome: "Laboratório BioDiagnóstico Amazônia Ltda",
    documento: "09.312.774/0001-08",
    email: "compras@biodiagnostico.com.br",
    telefone: "(69) 3225-9012",
    cep: "76820-112",
    endereco: "Av. Sete de Setembro",
    numero: "3415",
    bairro: "Agenor de Carvalho",
    cidade: "Porto Velho",
    estado: "RO",
    total_pedidos: 1,
    total_gasto: 1500,
    created_at: daysAgoIso(12)
  }
];

export const INITIAL_TIMELINE: TimelineEvent[] = [
  {
    id: "tl-1",
    tipo: "duvida_produto",
    titulo: "Nova dúvida enviada sobre Lavadora Ultrassônica BR 5 LC",
    descricao:
      "Dra. Mariana Vasconcelos (São Paulo/SP) perguntou sobre aquecimento integrado e prazo para CNPJ hospitalar.",
    referencia_id: "q-lavadora-01",
    produto_nome: "Lavadora Ultrassônica BR 5 LC",
    produto_slug: "lavadora_ultrassonica_br_5_lc",
    cliente_nome: "Dra. Mariana Vasconcelos",
    lido: false,
    created_at: daysAgoIso(0, 1)
  },
  {
    id: "tl-2",
    tipo: "novo_pedido",
    titulo: "Novo Pedido #NM-20261209-H8K2 realizado",
    descricao:
      "Clínica Cardiológica Vida Plena Ltda adquiriu DEA Desfibrilador Toth 5800 via PIX (Eucatur RO).",
    referencia_id: "NM-20261209-H8K2",
    cliente_nome: "Clínica Cardiológica Vida Plena Ltda",
    valor: 8080,
    lido: false,
    created_at: daysAgoIso(0, 3)
  },
  {
    id: "tl-3",
    tipo: "duvida_produto",
    titulo: "Cotação/Dúvida em BERÇO AQUECIDO MODELO NEOSOLUTION",
    descricao:
      "Eng. Clínico Carlos Eduardo (Manaus/AM) solicitou informações técnicas para 3 unidades com balança integrada.",
    referencia_id: "q-berco-02",
    produto_nome: "BERÇO AQUECIDO MODELO NEOSOLUTION",
    produto_slug: "berco_aquecido_modelo_neosolution",
    cliente_nome: "Eng. Clínico Carlos Eduardo",
    lido: false,
    created_at: daysAgoIso(1, 3)
  },
  {
    id: "tl-4",
    tipo: "novo_pedido",
    titulo: "Pedido #NM-20261208-M4P9 despachado via EUCATUR CARGAS ACRE",
    descricao:
      "Centro Cirúrgico Integrado do Norte S/A — 2x Resistência Autoclave 8000W (Cartão Cielo 3x sem juros).",
    referencia_id: "NM-20261208-M4P9",
    cliente_nome: "Centro Cirúrgico Integrado do Norte S/A",
    valor: 1980,
    lido: true,
    created_at: daysAgoIso(1, 6)
  },
  {
    id: "tl-5",
    tipo: "duvida_produto",
    titulo: "Dúvida respondida em INCUBADORA NEONATAL ESTACIONARIA",
    descricao:
      "Roberto Almeida (Cuiabá/MT) consultou sobre cúpula dupla, calibração RBC e faturamento via empenho.",
    referencia_id: "q-incubadora-03",
    produto_nome: "INCUBADORA NEONATAL ESTACIONARIA",
    produto_slug: "incubadora_neonatal_estacionaria_",
    cliente_nome: "Roberto Almeida",
    lido: true,
    created_at: daysAgoIso(2, 5)
  }
];

export const INITIAL_VISITORS: VisitorSession[] = [
  {
    id: "vis-1",
    minutos_atras: 1,
    identificacao: "Visitante #8492 (Hospitalar PJ)",
    tela_acessada: "/produto/_dea_desfibrilador_externo_automatico_toth_5800",
    cidade: "Porto Velho",
    uf: "RO",
    dispositivo: "Desktop",
    timestamp: new Date(Date.now() - 60_000).toISOString()
  },
  {
    id: "vis-2",
    minutos_atras: 3,
    identificacao: "Dra. Mariana V. (cme@hospitalsaolucas...)",
    tela_acessada: "/produto/lavadora_ultrassonica_br_5_lc",
    cidade: "São Paulo",
    uf: "SP",
    dispositivo: "Desktop",
    timestamp: new Date(Date.now() - 180_000).toISOString()
  },
  {
    id: "vis-3",
    minutos_atras: 6,
    identificacao: "Visitante #8489",
    tela_acessada: "/?categoria=esteriliza-o-autoclaves",
    cidade: "Manaus",
    uf: "AM",
    dispositivo: "Mobile",
    timestamp: new Date(Date.now() - 360_000).toISOString()
  },
  {
    id: "vis-4",
    minutos_atras: 9,
    identificacao: "Visitante #8485",
    tela_acessada: "/carrinho",
    cidade: "Rio Branco",
    uf: "AC",
    dispositivo: "Desktop",
    timestamp: new Date(Date.now() - 540_000).toISOString()
  },
  {
    id: "vis-5",
    minutos_atras: 14,
    identificacao: "Clínica Santa Helena",
    tela_acessada: "/produto/berco_aquecido_modelo_neosolution",
    cidade: "Belo Horizonte",
    uf: "MG",
    dispositivo: "Desktop",
    timestamp: new Date(Date.now() - 840_000).toISOString()
  }
];

export const INITIAL_STATE_ACCESS_MAP: Record<string, number> = {
  RO: 482,
  SP: 318,
  AM: 214,
  AC: 196,
  MT: 176,
  MG: 142,
  PR: 118,
  PA: 112,
  RJ: 105,
  GO: 94,
  BA: 83,
  RS: 77,
  SC: 71,
  DF: 68,
  MS: 54,
  PE: 49,
  CE: 45,
  TO: 42,
  RR: 38,
  ES: 33,
  MA: 29,
  PB: 24,
  RN: 22,
  PI: 19,
  AL: 17,
  AP: 16,
  SE: 14
};

export const INITIAL_FUNNEL_STATS: FunnelStats = {
  visitantes_unicos: 1840,
  acesso_produto: 1195,
  acesso_carrinho: 384,
  cadastros: 384,
  pedidos: 264,
  pageviews: 5620
};

export const INITIAL_ADMIN_NOTICES: AdminTaskNotice[] = [
  {
    id: "notice-1",
    titulo: "Integração Correios API (Cartão 0079840280) e Tabelas Eucatur RO/AC",
    descricao: "Contratos SEDEX (03220) e PAC (03298) sincronizados em Configurações > Formas de Envio.",
    nivel: "informacao",
    urgente: false,
    concluida: false,
    created_at: daysAgoIso(0)
  }
];
