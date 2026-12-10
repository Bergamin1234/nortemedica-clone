import { SITE_CONFIG } from "@/lib/constants";
import type {
  AdminTaskNotice,
  CouponRecord,
  CustomerRecord,
  FunnelStats,
  OrderRecord,
  ProductOverride,
  ProductQuestion,
  StoreGeneralSettings,
  TimelineEvent,
  VisitorSession
} from "@/lib/types";

export const DEFAULT_STORE_SETTINGS: StoreGeneralSettings = {
  nome_loja: SITE_CONFIG.nome,
  dominio_principal: "www.nortemedica.com.br",
  ssl_ativo: true,
  em_manutencao: false,
  mensagem_manutencao:
    "Estamos atualizando nosso catálogo médico-hospitalar. Voltamos em instantes ou atenda-se pelo WhatsApp Comercial.",
  alerta_acabando_ativo: true,
  estoque_minimo_padrao: 5,
  cnpj: SITE_CONFIG.cnpj,
  telefone: SITE_CONFIG.telefone,
  whatsapp: SITE_CONFIG.whatsapp,
  email: SITE_CONFIG.email,
  endereco: SITE_CONFIG.endereco,
  pix_ativo: true,
  pix_chave: SITE_CONFIG.chavePix,
  pix_desconto_padrao: 5,
  cartao_ativo: true,
  cartao_max_parcelas: 12,
  cartao_parcelas_sem_juros: 3,
  cartao_taxa_juros_mensal: 1.99,
  cartao_taxa_operadora_pct: 3.49,
  boleto_ativo: true,
  boleto_prazo_dias: 3
};

export const INITIAL_LOW_STOCK_OVERRIDES: Record<number, ProductOverride> = {
  1: { estoque: 3, estoque_minimo: 5, alerta_acabando: true, desconto_pix: 5 },
  11: { estoque: 2, estoque_minimo: 4, alerta_acabando: true, desconto_pix: 5 },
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
    usos: 8,
    ativo: true
  },
  {
    id: "cup-clinica100",
    codigo: "CLINICA100",
    descricao: "R$ 100,00 OFF para pedidos acima de R$ 2.000,00",
    tipo: "fixo",
    valor: 100,
    valor_minimo_pedido: 2000,
    usos: 3,
    ativo: true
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
    nome_cliente: " Roberto Almeida — Compras UTI Neonatal",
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
    frete_tipo: "Correios SEDEX",
    frete_valor: 62.5,
    desconto: 400,
    taxas: 0,
    cupom_codigo: "HOSPITAL5",
    total: 7662.5,
    metodo_pagamento: "PIX",
    status_pagamento: "Pago",
    status_pedido: "Aguardando envio",
    observacoes: "Emitir NF-e com destaque do número de série do DEA.",
    created_at: daysAgoIso(0, 3),
    dados_pagamento: {
      chave_pix: SITE_CONFIG.chavePix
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
    frete_tipo: "Correios PAC",
    frete_valor: 84.9,
    desconto: 0,
    taxas: 66.31,
    total: 1984.9,
    metodo_pagamento: "CARTAO",
    status_pagamento: "Pago",
    status_pedido: "Enviado",
    codigo_rastreio: "QF849201745BR",
    created_at: daysAgoIso(1, 6),
    dados_pagamento: {
      parcelas: 3,
      valor_parcela: 661.63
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
    desconto: 52.5,
    taxas: 0,
    total: 1115.9,
    metodo_pagamento: "PIX",
    status_pagamento: "Pago",
    status_pedido: "Atrasado",
    codigo_rastreio: "SX219048332BR",
    created_at: daysAgoIso(4, 2),
    dados_pagamento: {
      chave_pix: SITE_CONFIG.chavePix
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
    frete_tipo: "Retirada na Loja (Porto Velho - RO)",
    frete_valor: 0,
    desconto: 0,
    taxas: 14.5,
    total: 1500,
    metodo_pagamento: "BOLETO",
    status_pagamento: "Pago",
    status_pedido: "Entregue",
    created_at: daysAgoIso(7, 4),
    dados_pagamento: {
      vencimento: "05/12/2026"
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
    total_gasto: 7662.5,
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
    total_gasto: 1984.9,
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
    total_gasto: 1115.9,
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
      "Clínica Cardiológica Vida Plena Ltda adquiriu DEA Desfibrilador Toth 5800 via PIX.",
    referencia_id: "NM-20261209-H8K2",
    cliente_nome: "Clínica Cardiológica Vida Plena Ltda",
    valor: 7662.5,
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
    titulo: "Pedido #NM-20261208-M4P9 despachado (QF849201745BR)",
    descricao:
      "Centro Cirúrgico Integrado do Norte S/A — 2x Resistência Autoclave 8000W enviado via Correios PAC.",
    referencia_id: "NM-20261208-M4P9",
    cliente_nome: "Centro Cirúrgico Integrado do Norte S/A",
    valor: 1984.9,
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
  },
  {
    id: "tl-6",
    tipo: "novo_pedido",
    titulo: "Novo Pedido #NM-20261205-A9T1 confirmado",
    descricao:
      "Dr. Henrique Mendonça (São Paulo/SP) — 3x Frasco Plástico 5L Nevoni via Correios SEDEX.",
    referencia_id: "NM-20261205-A9T1",
    cliente_nome: "Dr. Henrique Mendonça",
    valor: 1115.9,
    lido: true,
    created_at: daysAgoIso(4, 2)
  }
];

export const INITIAL_VISITORS: VisitorSession[] = [
  {
    id: "vis-1",
    minutos_atras: 1,
    identificacao: "Visitante #8492 (Hospitalar PJ)",
    tela_acessada: "/produto/dea_desfibrilador_externo_automatico_toth_5800",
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
    cidade: "Cuiabá",
    uf: "MT",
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
  },
  {
    id: "vis-6",
    minutos_atras: 19,
    identificacao: "Visitante #8477",
    tela_acessada: "/?categoria=desfibriladores-cardioversores",
    cidade: "Curitiba",
    uf: "PR",
    dispositivo: "Mobile",
    timestamp: new Date(Date.now() - 1_140_000).toISOString()
  },
  {
    id: "vis-7",
    minutos_atras: 24,
    identificacao: "Visitante #8471",
    tela_acessada: "/produto/incubadora_neonatal_estacionaria_",
    cidade: "Rio Branco",
    uf: "AC",
    dispositivo: "Desktop",
    timestamp: new Date(Date.now() - 1_440_000).toISOString()
  }
];

export const INITIAL_STATE_ACCESS_MAP: Record<string, number> = {
  RO: 482,
  SP: 318,
  AM: 214,
  MT: 176,
  AC: 164,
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
  acesso_carrinho: 284,
  cadastros: 118,
  pedidos: 46,
  pageviews: 5620
};

export const INITIAL_ADMIN_NOTICES: AdminTaskNotice[] = [
  {
    id: "notice-1",
    titulo: "Conferir tabela de frete para autoclaves e berços aquecidos (> 30 kg)",
    descricao: "Validar regras de cubagem nacional na aba Configurações > Formas de Envio.",
    urgente: false,
    concluida: false,
    created_at: daysAgoIso(1)
  }
];
