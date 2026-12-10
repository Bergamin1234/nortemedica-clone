export interface Category {
  id: number;
  nome: string;
  slug: string;
  icone: string;
  descricao: string;
  ordem: number;
}

export interface Brand {
  id: number;
  nome: string;
  slug: string;
}

export interface Product {
  id: number;
  categoria_id: number;
  marca_id: number;
  nome: string;
  slug: string;
  sku: string;
  subcategoria?: string;
  descricao_curta: string;
  descricao_longa: string;
  especificacoes: string;
  preco_de: number;
  preco_por: number;
  estoque: number;
  estoque_minimo?: number;
  alerta_acabando?: boolean;
  imagem_url: string;
  galeria_fotos?: string[];
  peso_kg?: number;
  altura_cm?: number;
  largura_cm?: number;
  comprimento_cm?: number;
  voltagem?: string;
  registro_anvisa?: string;
  garantia_meses?: number;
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
  seo_titulo?: string;
  seo_descricao?: string;
  preco_de?: number;
  preco_por?: number;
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
  alerta_acabando?: boolean;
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
  | "Pago"
  | "Aguardando envio"
  | "Enviado"
  | "Entregue"
  | "Atrasado"
  | "Cancelado";

export interface OrderRecord {
  codigo_pedido: string;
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
  metodo_pagamento: "PIX" | "CARTAO" | "BOLETO";
  status_pagamento: string;
  status_pedido: string;
  codigo_rastreio?: string;
  prazo_estimado?: string;
  observacoes?: string;
  created_at: string;
  updated_at?: string;
  dados_pagamento: {
    copia_e_cola?: string;
    chave_pix?: string;
    parcelas?: number;
    valor_parcela?: number;
    vencimento?: string;
    linha_digitavel?: string;
  };
  itens: {
    produto_id: number;
    sku?: string;
    nome_produto: string;
    preco_unitario: number;
    quantidade: number;
    subtotal: number;
  }[];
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
  email: string;
  telefone: string;
  cep: string;
  endereco: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  total_pedidos: number;
  total_gasto: number;
  created_at: string;
  observacoes?: string;
}

export interface TimelineEvent {
  id: string;
  tipo:
    | "duvida_produto"
    | "novo_pedido"
    | "status_pedido"
    | "cadastro_cliente"
    | "estoque_baixo"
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
  credenciais: {
    token?: string;
    contrato?: string;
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
  cep_inicio: string;
  cep_fim: string;
  peso_min_kg: number;
  peso_max_kg: number;
  valor_fixo: number;
  adicional_por_kg: number;
  ad_valorem_pct: number;
  prazo_dias_uteis: number;
  fator_cubagem?: number;
  ativo: boolean;
}

export interface ShippingSettings {
  cep_origem: string;
  prazo_manuseio_dias: number;
  frete_gratis_ativo: boolean;
  frete_gratis_valor_minimo: number;
  frete_gratis_ufs: string[];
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

export interface StoreGeneralSettings {
  nome_loja: string;
  dominio_principal: string;
  ssl_ativo: boolean;
  em_manutencao: boolean;
  mensagem_manutencao: string;
  alerta_acabando_ativo: boolean;
  estoque_minimo_padrao: number;
  cnpj: string;
  telefone: string;
  whatsapp: string;
  email: string;
  endereco: string;
  pix_ativo: boolean;
  pix_chave: string;
  pix_desconto_padrao: number;
  cartao_ativo: boolean;
  cartao_max_parcelas: number;
  cartao_parcelas_sem_juros: number;
  cartao_taxa_juros_mensal: number;
  cartao_taxa_operadora_pct: number;
  boleto_ativo: boolean;
  boleto_prazo_dias: number;
}

export interface AdminTaskNotice {
  id: string;
  titulo: string;
  descricao: string;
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
