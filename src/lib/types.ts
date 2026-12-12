export interface Category {
  id: number;
  nome: string;
  slug: string;
  icone: string;
  descricao: string;
  ordem: number;
  ativa?: boolean;
}

export interface Brand {
  id: number;
  nome: string;
  slug: string;
}

export interface ProductVariationGroup {
  nome: string; // Ex: "Voltagem", "Tamanho", "Potência", "Cor"
  opcoes: string[]; // Ex: ["110V", "220V", "Bivolt"]
}

export interface Product {
  id: number;
  categoria_id: number;
  marca_id: number;
  nome: string;
  slug: string;
  sku: string;
  gtin_ean?: string;
  ncm?: string;
  palavras_chave?: string;
  subcategoria?: string;
  descricao_curta: string;
  descricao_longa: string;
  especificacoes: string;
  preco_de: number;
  preco_por: number;
  preco_custo?: number;
  estoque: number;
  estoque_minimo?: number;
  disponibilizar_sem_estoque?: boolean;
  quantidade_minima_compra?: number;
  prioridade_exibicao?: number;
  alerta_acabando?: boolean;
  frete_gratis_item?: boolean;
  valor_declarado?: number;
  valor_adicional_frete?: number;
  imagem_url: string;
  galeria_fotos?: string[];
  peso_kg?: number;
  altura_cm?: number;
  largura_cm?: number;
  comprimento_cm?: number;
  voltagem?: string;
  registro_anvisa?: string;
  garantia_meses?: number;
  variacoes?: ProductVariationGroup[];
  seo_titulo?: string;
  seo_descricao?: string;
  destaque: number;
  lancamento: number;
  sob_consulta?: boolean;
  oferta?: number;
  desconto_pix?: number;
  max_parcelas?: number;
  valor_parcela?: number;
  com_juros?: boolean;
  parcelas_sem_juros?: number;
  ativo: number;
  categoria_nome: string;
  categoria_slug: string;
  marca_nome: string;
  marca_slug: string;
  custom_created?: boolean;
  created_at?: string;
}

export interface ProductOverride {
  nome?: string;
  slug?: string;
  sku?: string;
  gtin_ean?: string;
  ncm?: string;
  palavras_chave?: string;
  subcategoria?: string;
  marca_nome?: string;
  categoria_nome?: string;
  categoria_slug?: string;
  descricao_curta?: string;
  descricao_longa?: string;
  especificacoes?: string;
  imagem_url?: string;
  galeria_fotos?: string[];
  peso_kg?: number;
  altura_cm?: number;
  largura_cm?: number;
  comprimento_cm?: number;
  voltagem?: string;
  registro_anvisa?: string;
  garantia_meses?: number;
  variacoes?: ProductVariationGroup[];
  seo_titulo?: string;
  seo_descricao?: string;
  preco_de?: number;
  preco_por?: number;
  preco_custo?: number;
  desconto_pix?: number;
  max_parcelas?: number;
  parcelas_sem_juros?: number;
  lancamento?: number;
  destaque?: number;
  sob_consulta?: boolean;
  oferta?: number;
  valor_parcela?: number;
  com_juros?: boolean;
  estoque?: number;
  estoque_minimo?: number;
  disponibilizar_sem_estoque?: boolean;
  quantidade_minima_compra?: number;
  prioridade_exibicao?: number;
  alerta_acabando?: boolean;
  frete_gratis_item?: boolean;
  valor_declarado?: number;
  valor_adicional_frete?: number;
  ativo?: number;
  deleted?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface ShippingOption {
  id: string;
  transportadora: string;
  nome: string;
  prazo: string;
  prazo_dias: number;
  valor: number;
  valor_formatado: string;
  gratis: boolean;
  modalidade_tipo?: "correios" | "transportadora" | "retirada" | "personalizada";
  detalhe?: string;
}

export type OrderStatus =
  | "Aguardando pagamento"
  | "Analisando pagamento"
  | "Pago"
  | "Aguardando envio"
  | "Em trânsito"
  | "Enviado"
  | "Entregue"
  | "Atrasado"
  | "Cancelamento solicitado"
  | "Cancelado";

export interface OrderRecord {
  codigo_pedido: string;
  cliente_id?: string;
  tipo_cliente: "PF" | "PJ";
  nome_cliente: string;
  documento: string;
  email: string;
  telefone: string;
  cep: string;
  endereco: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  subtotal: number;
  frete_tipo: string;
  frete_valor: number;
  desconto: number;
  taxas?: number;
  cupom_codigo?: string;
  total: number;
  metodo_pagamento: "PIX" | "CARTAO" | "BOLETO" | "DEPOSITO";
  gateway_pagamento?: string;
  status_pagamento: string;
  status_pedido: string;
  sub_status?: string;
  atrasado?: boolean;
  codigo_rastreio?: string;
  prazo_estimado?: string;
  observacoes?: string;
  dispositivo_origem?: string;
  origem_pedido?: "loja_online" | "manual_admin" | "whatsapp";
  created_at: string;
  updated_at?: string;
  dados_pagamento: {
    copia_e_cola?: string;
    chave_pix?: string;
    parcelas?: number;
    valor_parcela?: number;
    vencimento?: string;
    linha_digitavel?: string;
    dados_bancarios?: string;
  };
  itens: {
    produto_id: number;
    sku?: string;
    produto_slug?: string;
    nome_produto: string;
    preco_unitario: number;
    quantidade: number;
    subtotal: number;
  }[];
}

export interface AbandonedCartRecord {
  id: string;
  cliente_id?: string;
  nome_cliente: string;
  email: string;
  telefone: string;
  cidade_uf: string;
  valor_total: number;
  itens_resumo: string;
  produto_id?: number;
  produto_slug?: string;
  carrinho_recuperado?: boolean;
  email_recuperacao_enviado: boolean;
  updated_at: string;
}

export interface ProductQuestion {
  id: string;
  produto_id: number;
  produto_nome: string;
  produto_slug: string;
  produto_sku: string;
  nome_cliente: string;
  email_cliente: string;
  telefone_cliente?: string;
  cidade_uf?: string;
  pergunta: string;
  resposta?: string;
  status: "pendente" | "respondida";
  created_at: string;
}

export interface CustomerRecord {
  id: string;
  tipo: "PF" | "PJ";
  nome: string;
  documento: string;
  inscricao_estadual?: string;
  email: string;
  telefone: string;
  cep: string;
  endereco: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  grupo_atacado?: string;
  total_pedidos: number;
  total_gasto: number;
  pedidos_codigos?: string[];
  created_at: string;
  observacoes?: string;
}

export interface AffiliateRecord {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  codigo_afiliado: string;
  comissao_pct: number;
  cliques: number;
  vendas_geradas: number;
  ativo: boolean;
  created_at: string;
}

export interface TimelineEvent {
  id: string;
  tipo:
    | "duvida_produto"
    | "novo_pedido"
    | "status_pedido"
    | "cadastro_cliente"
    | "estoque_baixo"
    | "tema"
    | "sistema";
  titulo: string;
  descricao: string;
  referencia_id?: string;
  produto_nome?: string;
  produto_slug?: string;
  cliente_nome?: string;
  valor?: number;
  lido?: boolean;
  created_at: string;
}

export interface VisitorSession {
  id: string;
  minutos_atras: number;
  identificacao: string;
  tela_acessada: string;
  cidade: string;
  uf: string;
  dispositivo: "Desktop" | "Mobile";
  timestamp: string;
}

export type CarrierId =
  | "correios_sedex"
  | "correios_pac"
  | "retirada_loja"
  | "correios_carta_registrada"
  | "correios_carta_simples"
  | "correios_sedex_hoje"
  | "correios_sedex_12"
  | "correios_pac_mini"
  | "jadlog"
  | "melhor_envio"
  | "jamef"
  | "kangu";

export interface CarrierConfig {
  id: CarrierId;
  nome: string;
  grupo: "automatico" | "correios_extra" | "integradora";
  descricao: string;
  ativo: boolean;
  contrato_padrao: boolean;
  prazo_base_ro: [number, number];
  prazo_base_nacional: [number, number];
  fator_preco: number;
  peso_max_kg: number;
  taxa_fixa_adicional: number;
  prazo_adicional_dias: number;
  opcoes_correios?: {
    entrega_em_maos?: boolean;
    declarar_valor?: boolean;
    aviso_recebimento?: boolean;
    exibir_nome_alternativo?: boolean;
  };
  credenciais: {
    token?: string;
    contrato?: string;
    codigo_servico?: string;
    cartao_postagem?: string;
    cnpj?: string;
    usuario?: string;
    filial?: string;
    ambiente?: "producao" | "homologacao";
    endereco_retirada?: string;
    horario_retirada?: string;
  };
}

export interface CustomFreightRule {
  id: string;
  transportadora: string;
  uf: string;
  abrangencia?: "TODAS" | "CAPITAL" | "INTERIOR";
  cep_inicio: string;
  cep_fim: string;
  peso_min_kg: number;
  peso_max_kg: number;
  preco_min_pedido?: number;
  preco_max_pedido?: number;
  somar_frete_fixo?: boolean;
  valor_fixo: number;
  adicional_por_kg: number;
  ad_valorem_pct: number;
  prazo_dias_uteis: number;
  fator_cubagem?: number;
  ativo: boolean;
}

export interface ShippingSettings {
  calculo_frete_ativo: boolean;
  cep_origem: string;
  endereco_origem?: string;
  remetente_nome?: string;
  acrescimo_frete_pct: number;
  acrescimo_frete_fixo: number;
  prazo_manuseio_dias: number;
  frete_gratis_ativo: boolean;
  meta_frete_gratis_carrinho: boolean;
  frete_gratis_valor_minimo: number;
  frete_gratis_ufs: string[];
  correios_api_integrada?: boolean;
  correios_usuario_portal?: string;
  correios_cartao_postagem?: string;
  carriers: CarrierConfig[];
  custom_rules: CustomFreightRule[];
}

export interface CouponRecord {
  id: string;
  codigo: string;
  descricao: string;
  tipo: "percentual" | "fixo";
  valor: number;
  valor_minimo_pedido: number;
  usos: number;
  ativo: boolean;
}

export interface WholesalePromotionRule {
  id: string;
  codigo: string;
  nome_regra: string;
  modalidade: "grupo_atacado" | "valor_compra";
  desconto_pct: number;
  valor_minimo: number;
  ativo: boolean;
}

export interface StoreCustomPage {
  id: string;
  codigo: string;
  titulo: string;
  slug: string;
  conteudo: string;
  ativa: boolean;
}

export interface AutoEmailTemplate {
  codigo: string;
  titulo: string;
  gatilho: string;
  assunto: string;
  ativo: boolean;
}

export interface AdminAuditLogEntry {
  id: string;
  usuario: string;
  acao: string;
  detalhe: string;
  created_at: string;
}

export interface SearchTermLog {
  termo: string;
  buscas: number;
  ultima_busca: string;
}

// ============================================================================
// SISTEMA DE TEMAS / APARÊNCIA DA LOJA (Padrão LojaVirtual — TEMA 13 + Galeria)
// ============================================================================
export interface StoreThemeConfig {
  id: string;
  codigo_tema: string; // Ex: "TEMA 13", "TEMA 25", "TEMA 183"
  nome_exibicao: string;
  categoria_negocio: string;
  descricao: string;
  ativo: boolean;
  // Aba 1: Logotipo & Favicon
  logo_url: string;
  logo_tamanho: "pequeno" | "medio" | "grande";
  favicon_url: string;
  // Aba 2: Cores do Tema
  cor_primaria: string; // Header / Institucional (ex: #0b2545)
  cor_secundaria: string; // Destaques / Selos (ex: #10b981)
  cor_botao_compra: string; // CTA Comprar (ex: #c52228)
  cor_preco: string; // Preço à vista (ex: #059669)
  cor_fundo_pagina: string; // Background vitrine (ex: #f8fafc)
  cor_rodape: string; // Footer background (ex: #0b2545)
  // Aba 3: Imagem de Fundo & Layout da Vitrine
  imagem_fundo_url: string;
  colunas_vitrine: 3 | 4;
  estilo_cards: "arredondado" | "clinico_retangular" | "elevado";
  exibir_faixa_beneficios: boolean;
  exibir_marcas_parceiras: boolean;
  // Aba 4: Outros / Marca D'água / CSS
  fonte_principal: "Inter" | "Roboto" | "Montserrat" | "System";
  marca_dagua_ativa: boolean;
  marca_dagua_texto: string;
  css_personalizado: string;
  updated_at: string;
}

export interface StoreGeneralSettings {
  nome_loja: string;
  razao_social: string;
  representante_legal: string;
  inscricao_estadual: string;
  plano_atual: string;
  limite_produtos_plano: number;
  dominio_principal: string;
  ssl_ativo: boolean;
  em_manutencao: boolean;
  estilo_negocio: "loja_padrao" | "modo_orcamento" | "modo_vitrine";
  mensagem_manutencao: string;
  descricao_seo: string;
  palavras_chave_seo: string;

  // Contato, Redes Sociais e E-mail Remetente
  cnpj: string;
  telefone: string;
  telefone_secundario: string;
  whatsapp: string;
  whatsapp_flutuante_ativo: boolean;
  whatsapp_mensagem_padrao: string;
  horario_atendimento: string;
  email: string;
  email_remetente_nome: string;
  email_remetente_endereco: string;
  email_cadastro: string;
  endereco: string;
  facebook_url: string;
  instagram_url: string;
  pinterest_url: string;

  // Pagamentos Reais (PIX Oficial, Depósito Banco do Brasil, Cielo 12x e Boleto)
  pix_ativo: boolean;
  pix_tipo_chave: "E-mail" | "CNPJ" | "Telefone" | "Aleatória";
  pix_chave: string;
  pix_beneficiario: string;
  pix_desconto_padrao: number;

  deposito_ativo: boolean;
  deposito_banco: string;
  deposito_agencia: string;
  deposito_conta: string;
  deposito_titular: string;
  deposito_desconto_pct: number;

  cartao_ativo: boolean;
  cartao_gateway_nome: string;
  cartao_max_parcelas: number;
  cartao_parcelas_sem_juros: number;
  cartao_parcela_minima: number;
  cartao_tabela_juros: Record<number, number>;
  cartao_taxa_juros_mensal: number;
  cartao_taxa_operadora_pct: number;

  boleto_ativo: boolean;
  boleto_prazo_dias: number;

  // Funções Avançadas & Aplicativos (LojaVirtual)
  alerta_acabando_ativo: boolean;
  estoque_minimo_padrao: number;
  vendas_pf_pj: boolean;
  compra_sem_cadastro: boolean;
  preco_avista_destaque: boolean;
  prazo_cancelamento_auto_dias: number;
  valor_minimo_pedido: number;
  mostrar_estoque_vitrine: boolean;
  ocultar_produtos_sem_estoque: boolean;
  tambem_comprou_ativo: boolean;
  google_shopping_ativo: boolean;
  facebook_pixel_ativo: boolean;
  facebook_pixel_id: string;
  script_head_custom: string;
  script_body_custom: string;

  // Notificações do Gestor
  notificar_novo_cadastro: boolean;
  notificar_pagamento_aprovado: boolean;
  notificar_encomenda_entregue: boolean;
  notificar_estoque_critico: boolean;
}

export interface AdminTaskNotice {
  id: string;
  titulo: string;
  descricao: string;
  nivel?: "urgente" | "atencao" | "informacao";
  urgente: boolean;
  concluida: boolean;
  created_at: string;
}

export interface FunnelStats {
  visitantes_unicos: number;
  acesso_produto: number;
  acesso_carrinho: number;
  cadastros: number;
  pedidos: number;
  pageviews: number;
}
