import type { CarrierConfig, CustomFreightRule, ShippingSettings } from "@/lib/types";
import { SITE_CONFIG } from "@/lib/constants";

export const DEFAULT_CARRIERS: CarrierConfig[] = [
  // 1. Formas de Envio Automáticas (já ativas por padrão no contrato atual)
  {
    id: "correios_sedex",
    nome: "Correios SEDEX",
    grupo: "automatico",
    descricao: "Entrega expressa nacional com rastreamento completo pelos Correios (Contrato Ativo).",
    ativo: true,
    contrato_padrao: true,
    prazo_base_ro: [1, 2],
    prazo_base_nacional: [2, 5],
    fator_preco: 1.45,
    peso_max_kg: 30,
    taxa_fixa_adicional: 0,
    prazo_adicional_dias: 0,
    credenciais: {
      contrato: process.env.CORREIOS_CONTRATO || "CONTRATO-NM-RO",
      cartao_postagem: process.env.CORREIOS_CARTAO || "",
      token: process.env.CORREIOS_API_TOKEN || "",
      cnpj: SITE_CONFIG.cnpj,
      ambiente: "producao"
    }
  },
  {
    id: "correios_pac",
    nome: "Correios PAC",
    grupo: "automatico",
    descricao: "Encomenda econômica nacional para insumos, peças e equipamentos até 30 kg (Contrato Ativo).",
    ativo: true,
    contrato_padrao: true,
    prazo_base_ro: [2, 4],
    prazo_base_nacional: [5, 10],
    fator_preco: 1.0,
    peso_max_kg: 30,
    taxa_fixa_adicional: 0,
    prazo_adicional_dias: 0,
    credenciais: {
      contrato: process.env.CORREIOS_CONTRATO || "CONTRATO-NM-RO",
      cartao_postagem: process.env.CORREIOS_CARTAO || "",
      token: process.env.CORREIOS_API_TOKEN || "",
      cnpj: SITE_CONFIG.cnpj,
      ambiente: "producao"
    }
  },
  {
    id: "retirada_loja",
    nome: "Retirada na Loja (Porto Velho - RO)",
    grupo: "automatico",
    descricao: "Retirada sem custo na sede da Norte Médica após confirmação do pedido.",
    ativo: true,
    contrato_padrao: true,
    prazo_base_ro: [1, 1],
    prazo_base_nacional: [1, 1],
    fator_preco: 0,
    peso_max_kg: 9999,
    taxa_fixa_adicional: 0,
    prazo_adicional_dias: 0,
    credenciais: {
      endereco_retirada: SITE_CONFIG.endereco,
      horario_retirada: "Segunda a Sexta, das 08h às 18h (após liberação de faturamento)"
    }
  },

  // 2. Demais Modalidades dos Correios Integráveis/Ativáveis
  {
    id: "correios_pac_mini",
    nome: "Correios PAC Mini Envios",
    grupo: "correios_extra",
    descricao: "Tarifa reduzida para pequenos acessórios, sensores, cabos de ECG e peças leves (até 300g).",
    ativo: false,
    contrato_padrao: false,
    prazo_base_ro: [3, 5],
    prazo_base_nacional: [6, 12],
    fator_preco: 0.62,
    peso_max_kg: 0.3,
    taxa_fixa_adicional: 0,
    prazo_adicional_dias: 0,
    credenciais: { ambiente: "producao" }
  },
  {
    id: "correios_sedex_12",
    nome: "Correios SEDEX 12",
    grupo: "correios_extra",
    descricao: "Entrega urgente até às 12h do dia útil seguinte para localidades atendidas.",
    ativo: false,
    contrato_padrao: false,
    prazo_base_ro: [1, 1],
    prazo_base_nacional: [1, 2],
    fator_preco: 2.1,
    peso_max_kg: 10,
    taxa_fixa_adicional: 18,
    prazo_adicional_dias: 0,
    credenciais: { ambiente: "producao" }
  },
  {
    id: "correios_sedex_hoje",
    nome: "Correios SEDEX Hoje",
    grupo: "correios_extra",
    descricao: "Entrega no mesmo dia para urgências hospitalares na região metropolitana de origem.",
    ativo: false,
    contrato_padrao: false,
    prazo_base_ro: [0, 1],
    prazo_base_nacional: [1, 1],
    fator_preco: 2.45,
    peso_max_kg: 10,
    taxa_fixa_adicional: 25,
    prazo_adicional_dias: 0,
    credenciais: { ambiente: "producao" }
  },
  {
    id: "correios_carta_registrada",
    nome: "Correios Carta Registrada",
    grupo: "correios_extra",
    descricao: "Envio econômico rastreado para documentos de licitação, laudos e itens planos até 500g.",
    ativo: false,
    contrato_padrao: false,
    prazo_base_ro: [3, 5],
    prazo_base_nacional: [5, 9],
    fator_preco: 0.48,
    peso_max_kg: 0.5,
    taxa_fixa_adicional: 0,
    prazo_adicional_dias: 0,
    credenciais: { ambiente: "producao" }
  },
  {
    id: "correios_carta_simples",
    nome: "Correios Carta Simples",
    grupo: "correios_extra",
    descricao: "Postagem simples para impressos, catálogos e documentos leves.",
    ativo: false,
    contrato_padrao: false,
    prazo_base_ro: [4, 6],
    prazo_base_nacional: [6, 11],
    fator_preco: 0.35,
    peso_max_kg: 0.5,
    taxa_fixa_adicional: 0,
    prazo_adicional_dias: 0,
    credenciais: { ambiente: "producao" }
  },

  // 3. Transportadoras e Gateways Logísticos Integráveis
  {
    id: "jadlog",
    nome: "JadLog (.Package & .Com)",
    grupo: "integradora",
    descricao: "Transporte rodoviário e aéreo para caixas médias e equipamentos médicos até 120 kg.",
    ativo: false,
    contrato_padrao: false,
    prazo_base_ro: [2, 3],
    prazo_base_nacional: [4, 8],
    fator_preco: 1.12,
    peso_max_kg: 120,
    taxa_fixa_adicional: 0,
    prazo_adicional_dias: 0,
    credenciais: {
      token: process.env.JADLOG_TOKEN || "",
      cnpj: SITE_CONFIG.cnpj,
      contrato: "",
      ambiente: "producao"
    }
  },
  {
    id: "melhor_envio",
    nome: "Melhor Envio",
    grupo: "integradora",
    descricao: "Cotação simultânea com múltiplas transportadoras parceiras (Azul Cargo, Buslog, LATAM Cargo).",
    ativo: false,
    contrato_padrao: false,
    prazo_base_ro: [2, 4],
    prazo_base_nacional: [4, 7],
    fator_preco: 0.94,
    peso_max_kg: 150,
    taxa_fixa_adicional: 0,
    prazo_adicional_dias: 0,
    credenciais: {
      token: process.env.MELHOR_ENVIO_TOKEN || "",
      ambiente: "producao"
    }
  },
  {
    id: "jamef",
    nome: "Jamef Encomendas Urgentes",
    grupo: "integradora",
    descricao: "Especialista em cargas fracionadas de alto valor agregado e equipamentos hospitalares sensíveis.",
    ativo: false,
    contrato_padrao: false,
    prazo_base_ro: [2, 4],
    prazo_base_nacional: [4, 7],
    fator_preco: 1.25,
    peso_max_kg: 500,
    taxa_fixa_adicional: 12,
    prazo_adicional_dias: 0,
    credenciais: {
      usuario: process.env.JAMEF_USER || "",
      token: process.env.JAMEF_TOKEN || "",
      cnpj: SITE_CONFIG.cnpj,
      filial: "PVH",
      ambiente: "producao"
    }
  },
  {
    id: "kangu",
    nome: "Kangu",
    grupo: "integradora",
    descricao: "Malha logística nacional competitiva com pontos de coleta e entrega em todo o Brasil.",
    ativo: false,
    contrato_padrao: false,
    prazo_base_ro: [3, 5],
    prazo_base_nacional: [5, 9],
    fator_preco: 0.89,
    peso_max_kg: 60,
    taxa_fixa_adicional: 0,
    prazo_adicional_dias: 0,
    credenciais: {
      token: process.env.KANGU_TOKEN || "",
      ambiente: "producao"
    }
  }
];

export const DEFAULT_CUSTOM_FREIGHT_RULES: CustomFreightRule[] = [
  {
    id: "rule-ro-ac-pesado",
    transportadora: "Transportadora Médica Especializada (Norte)",
    uf: "RO",
    cep_inicio: "76800000",
    cep_fim: "76999999",
    peso_min_kg: 0,
    peso_max_kg: 500,
    valor_fixo: 48.0,
    adicional_por_kg: 1.6,
    ad_valorem_pct: 0.3,
    prazo_dias_uteis: 2,
    fator_cubagem: 6000,
    ativo: true
  },
  {
    id: "rule-norte-geral",
    transportadora: "Transportadora Médica Especializada (Região Norte)",
    uf: "AM,AC,RR,PA,AP,TO",
    cep_inicio: "66000000",
    cep_fim: "77999999",
    peso_min_kg: 10,
    peso_max_kg: 600,
    valor_fixo: 115.0,
    adicional_por_kg: 2.8,
    ad_valorem_pct: 0.5,
    prazo_dias_uteis: 6,
    fator_cubagem: 6000,
    ativo: true
  },
  {
    id: "rule-nacional-grande-porte",
    transportadora: "Carga Hospitalar Dedicada (Grande Porte / Cubagem)",
    uf: "TODOS",
    cep_inicio: "01000000",
    cep_fim: "99999999",
    peso_min_kg: 30.01,
    peso_max_kg: 1500,
    valor_fixo: 165.0,
    adicional_por_kg: 3.4,
    ad_valorem_pct: 0.6,
    prazo_dias_uteis: 8,
    fator_cubagem: 6000,
    ativo: true
  }
];

export const DEFAULT_SHIPPING_SETTINGS: ShippingSettings = {
  cep_origem: "76804-131",
  prazo_manuseio_dias: 1,
  frete_gratis_ativo: true,
  frete_gratis_valor_minimo: 1500,
  frete_gratis_ufs: ["RO"],
  carriers: DEFAULT_CARRIERS,
  custom_rules: DEFAULT_CUSTOM_FREIGHT_RULES
};
