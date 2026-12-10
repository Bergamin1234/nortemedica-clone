"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import { getAllCategories, getAllProducts } from "@/lib/catalog";
import { SITE_CONFIG } from "@/lib/constants";
import { DEFAULT_SHIPPING_SETTINGS } from "@/lib/shipping/carriers-default";
import { estimateProductDimensions } from "@/lib/shipping/calculator";
import {
  DEFAULT_COUPONS,
  DEFAULT_STORE_SETTINGS,
  INITIAL_ABANDONED_CARTS,
  INITIAL_ADMIN_NOTICES,
  INITIAL_AFFILIATES,
  INITIAL_AUDIT_LOGS,
  INITIAL_AUTO_EMAILS,
  INITIAL_CUSTOM_PAGES,
  INITIAL_CUSTOMERS,
  INITIAL_FUNNEL_STATS,
  INITIAL_LOW_STOCK_OVERRIDES,
  INITIAL_ORDERS,
  INITIAL_PRODUCT_QUESTIONS,
  INITIAL_SEARCH_LOGS,
  INITIAL_STATE_ACCESS_MAP,
  INITIAL_TIMELINE,
  INITIAL_VISITORS,
  INITIAL_WHOLESALE_PROMOTIONS
} from "@/lib/store-defaults";
import {
  type CatalogTemplatePreset,
  INITIAL_SAVED_THEMES
} from "@/lib/themes-defaults";
import type {
  AbandonedCartRecord,
  AdminAuditLogEntry,
  AdminTaskNotice,
  AffiliateRecord,
  AutoEmailTemplate,
  Category,
  CouponRecord,
  CustomerRecord,
  FunnelStats,
  OrderRecord,
  Product,
  ProductOverride,
  ProductQuestion,
  SearchTermLog,
  ShippingSettings,
  StoreCustomPage,
  StoreGeneralSettings,
  StoreThemeConfig,
  TimelineEvent,
  VisitorSession,
  WholesalePromotionRule
} from "@/lib/types";

const KEYS = {
  OVERRIDES: "nortemedica_product_overrides_v3",
  LEGACY_OVERRIDES: "nortemedica_product_overrides",
  CUSTOM_PRODUCTS: "nortemedica_custom_products_v1",
  CATEGORIES: "nortemedica_categories_v1",
  ORDERS: "nortemedica_orders_v4",
  LEGACY_ORDERS: "nortemedica_orders",
  ABANDONED: "nortemedica_abandoned_carts_v1",
  CUSTOMERS: "nortemedica_customers_v2",
  AFFILIATES: "nortemedica_affiliates_v1",
  QUESTIONS: "nortemedica_questions_v1",
  TIMELINE: "nortemedica_timeline_v2",
  SHIPPING: "nortemedica_shipping_settings_v2",
  SETTINGS: "nortemedica_general_settings_v2",
  THEMES: "nortemedica_saved_themes_v1",
  COUPONS: "nortemedica_coupons_v2",
  PROMOTIONS: "nortemedica_wholesale_promos_v1",
  PAGES: "nortemedica_custom_pages_v1",
  AUTO_EMAILS: "nortemedica_auto_emails_v1",
  SEARCH_LOGS: "nortemedica_search_logs_v1",
  AUDIT_LOGS: "nortemedica_audit_logs_v1",
  FUNNEL: "nortemedica_funnel_v2",
  NOTICES: "nortemedica_admin_notices_v2",
  VISITORS: "nortemedica_visitors_v1",
  STATE_MAP: "nortemedica_state_map_v1"
};

export function slugifyText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function mergeProductWithOverride(
  product: Product,
  ov?: ProductOverride,
  defaultPixDiscount: number = SITE_CONFIG.descontoPixPercentual,
  defaultMinStock: number = 5
): Product {
  const dims = estimateProductDimensions(product);
  const baseSobConsulta = Boolean(product.sob_consulta || product.preco_por <= 0);
  const baseOferta = !baseSobConsulta && product.preco_de > product.preco_por ? 1 : 0;

  if (!ov) {
    const estMin = product.estoque_minimo ?? defaultMinStock;
    return {
      ...product,
      peso_kg: dims.peso_kg,
      altura_cm: dims.altura_cm,
      largura_cm: dims.largura_cm,
      comprimento_cm: dims.comprimento_cm,
      galeria_fotos:
        product.galeria_fotos && product.galeria_fotos.length > 0
          ? product.galeria_fotos
          : [product.imagem_url],
      estoque_minimo: estMin,
      alerta_acabando:
        product.alerta_acabando !== undefined
          ? product.alerta_acabando
          : product.estoque > 0 && product.estoque <= estMin,
      sob_consulta: baseSobConsulta,
      oferta: product.oferta ?? baseOferta,
      desconto_pix: product.desconto_pix ?? defaultPixDiscount,
      max_parcelas: product.max_parcelas ?? 12,
      parcelas_sem_juros: product.parcelas_sem_juros ?? 3
    };
  }

  const precoPor = ov.preco_por !== undefined ? ov.preco_por : product.preco_por;
  const precoDe = ov.preco_de !== undefined ? ov.preco_de : product.preco_de;
  const sobConsulta =
    ov.sob_consulta !== undefined ? ov.sob_consulta : precoPor <= 0 ? true : baseSobConsulta;
  const oferta = sobConsulta
    ? 0
    : ov.oferta !== undefined
      ? ov.oferta
      : precoDe > precoPor
        ? 1
        : 0;

  const maxParcelas =
    ov.max_parcelas !== undefined ? ov.max_parcelas : (product.max_parcelas ?? 12);

  const priceOrInstallmentsChanged =
    (ov.preco_por !== undefined && ov.preco_por !== product.preco_por) ||
    (ov.max_parcelas !== undefined && ov.max_parcelas !== product.max_parcelas);

  const valorParcela =
    ov.valor_parcela !== undefined
      ? ov.valor_parcela
      : priceOrInstallmentsChanged
        ? precoPor / Math.max(1, maxParcelas)
        : (product.valor_parcela ?? precoPor / Math.max(1, maxParcelas));

  const comJuros =
    ov.com_juros !== undefined
      ? ov.com_juros
      : priceOrInstallmentsChanged
        ? false
        : Boolean(product.com_juros);

  const mergedImg = ov.imagem_url !== undefined ? ov.imagem_url : product.imagem_url;
  const mergedGallery =
    ov.galeria_fotos && ov.galeria_fotos.length > 0
      ? ov.galeria_fotos
      : product.galeria_fotos && product.galeria_fotos.length > 0
        ? [mergedImg, ...product.galeria_fotos.filter((u) => u !== mergedImg)]
        : [mergedImg];

  const mergedEstoque = ov.estoque !== undefined ? ov.estoque : product.estoque;
  const mergedEstoqueMin =
    ov.estoque_minimo !== undefined
      ? ov.estoque_minimo
      : (product.estoque_minimo ?? defaultMinStock);
  const mergedAlertaAcabando =
    ov.alerta_acabando !== undefined
      ? ov.alerta_acabando
      : mergedEstoque > 0 && mergedEstoque <= mergedEstoqueMin;

  const catNome = ov.categoria_nome !== undefined ? ov.categoria_nome : product.categoria_nome;
  const catSlug =
    ov.categoria_slug !== undefined
      ? ov.categoria_slug
      : ov.categoria_nome
        ? slugifyText(ov.categoria_nome)
        : product.categoria_slug;

  const marcaNome = ov.marca_nome !== undefined ? ov.marca_nome : product.marca_nome;

  return {
    ...product,
    nome: ov.nome !== undefined ? ov.nome : product.nome,
    slug: ov.slug !== undefined ? ov.slug : product.slug,
    sku: ov.sku !== undefined ? ov.sku : product.sku,
    gtin_ean: ov.gtin_ean !== undefined ? ov.gtin_ean : product.gtin_ean,
    ncm: ov.ncm !== undefined ? ov.ncm : product.ncm,
    palavras_chave:
      ov.palavras_chave !== undefined ? ov.palavras_chave : product.palavras_chave,
    subcategoria: ov.subcategoria !== undefined ? ov.subcategoria : product.subcategoria,
    marca_nome: marcaNome,
    marca_slug: ov.marca_nome ? slugifyText(marcaNome) : product.marca_slug,
    categoria_nome: catNome,
    categoria_slug: catSlug,
    descricao_curta:
      ov.descricao_curta !== undefined ? ov.descricao_curta : product.descricao_curta,
    descricao_longa:
      ov.descricao_longa !== undefined ? ov.descricao_longa : product.descricao_longa,
    especificacoes: ov.especificacoes !== undefined ? ov.especificacoes : product.especificacoes,
    imagem_url: mergedImg,
    galeria_fotos: mergedGallery,
    peso_kg: ov.peso_kg !== undefined ? ov.peso_kg : dims.peso_kg,
    altura_cm: ov.altura_cm !== undefined ? ov.altura_cm : dims.altura_cm,
    largura_cm: ov.largura_cm !== undefined ? ov.largura_cm : dims.largura_cm,
    comprimento_cm: ov.comprimento_cm !== undefined ? ov.comprimento_cm : dims.comprimento_cm,
    voltagem: ov.voltagem !== undefined ? ov.voltagem : product.voltagem,
    registro_anvisa:
      ov.registro_anvisa !== undefined ? ov.registro_anvisa : product.registro_anvisa,
    garantia_meses:
      ov.garantia_meses !== undefined ? ov.garantia_meses : product.garantia_meses,
    variacoes: ov.variacoes !== undefined ? ov.variacoes : product.variacoes,
    seo_titulo: ov.seo_titulo !== undefined ? ov.seo_titulo : product.seo_titulo,
    seo_descricao: ov.seo_descricao !== undefined ? ov.seo_descricao : product.seo_descricao,
    preco_por: precoPor,
    preco_de: precoDe,
    preco_custo: ov.preco_custo !== undefined ? ov.preco_custo : product.preco_custo,
    sob_consulta: sobConsulta,
    desconto_pix:
      ov.desconto_pix !== undefined
        ? ov.desconto_pix
        : (product.desconto_pix ?? defaultPixDiscount),
    max_parcelas: maxParcelas,
    valor_parcela: valorParcela,
    com_juros: comJuros,
    parcelas_sem_juros:
      ov.parcelas_sem_juros !== undefined
        ? ov.parcelas_sem_juros
        : (product.parcelas_sem_juros ?? 3),
    lancamento: ov.lancamento !== undefined ? ov.lancamento : product.lancamento,
    destaque: ov.destaque !== undefined ? ov.destaque : product.destaque,
    oferta,
    estoque: mergedEstoque,
    estoque_minimo: mergedEstoqueMin,
    disponibilizar_sem_estoque:
      ov.disponibilizar_sem_estoque !== undefined
        ? ov.disponibilizar_sem_estoque
        : product.disponibilizar_sem_estoque,
    quantidade_minima_compra:
      ov.quantidade_minima_compra !== undefined
        ? ov.quantidade_minima_compra
        : product.quantidade_minima_compra,
    prioridade_exibicao:
      ov.prioridade_exibicao !== undefined
        ? ov.prioridade_exibicao
        : product.prioridade_exibicao,
    alerta_acabando: mergedAlertaAcabando,
    frete_gratis_item:
      ov.frete_gratis_item !== undefined ? ov.frete_gratis_item : product.frete_gratis_item,
    valor_declarado:
      ov.valor_declarado !== undefined ? ov.valor_declarado : product.valor_declarado,
    valor_adicional_frete:
      ov.valor_adicional_frete !== undefined
        ? ov.valor_adicional_frete
        : product.valor_adicional_frete,
    ativo: ov.ativo !== undefined ? ov.ativo : product.ativo
  };
}

export interface StoreDataContextValue {
  overrides: Record<number, ProductOverride>;
  applyProductOverride: (product: Product) => Product;
  saveProductOverride: (id: number, override: ProductOverride) => void;
  resetProductOverride: (id: number) => void;
  clearAllOverrides: () => void;

  // Catalog & Categories CRUD
  allAdminProducts: Product[];
  publicProducts: Product[];
  getPublicProductBySlug: (slug: string) => Product | undefined;
  createCustomProduct: (data: Partial<Product>) => Product;
  duplicateProduct: (product: Product) => Product;
  toggleProductActive: (id: number) => void;
  deleteProduct: (id: number) => void;
  categories: Category[];
  saveCategory: (cat: Partial<Category> & { nome: string }) => void;
  deleteCategory: (id: number) => void;

  // Orders & Abandoned Carts
  orders: OrderRecord[];
  registerOrder: (order: OrderRecord) => void;
  updateOrder: (codigoPedido: string, patch: Partial<OrderRecord>) => void;
  abandonedCarts: AbandonedCartRecord[];
  sendAbandonedCartRecovery: (id: string) => void;

  // Customers, Affiliates & Questions
  customers: CustomerRecord[];
  upsertCustomer: (customer: Omit<CustomerRecord, "id" | "created_at"> & { id?: string }) => void;
  affiliates: AffiliateRecord[];
  saveAffiliate: (aff: Omit<AffiliateRecord, "id" | "created_at"> & { id?: string }) => void;
  deleteAffiliate: (id: string) => void;
  questions: ProductQuestion[];
  submitProductQuestion: (
    q: Omit<ProductQuestion, "id" | "status" | "created_at">
  ) => ProductQuestion;
  answerProductQuestion: (id: string, resposta: string) => void;

  // Themes / Aparência da Loja (TEMA 13 + Galeria LojaVirtual)
  savedThemes: StoreThemeConfig[];
  activeTheme: StoreThemeConfig;
  activateTheme: (id: string) => void;
  saveTheme: (theme: StoreThemeConfig) => void;
  duplicateTheme: (id: string) => void;
  renameTheme: (id: string, novoNome: string) => void;
  deleteTheme: (id: string) => void;
  installCatalogTemplate: (preset: CatalogTemplatePreset) => StoreThemeConfig;

  // Timeline, Visitors, Map, Search Logs, Audit Logs & Funnel
  timeline: TimelineEvent[];
  addTimelineEvent: (ev: Omit<TimelineEvent, "id" | "created_at">) => void;
  markAllTimelineRead: () => void;
  visitors: VisitorSession[];
  stateAccessMap: Record<string, number>;
  funnelStats: FunnelStats;
  recordPageVisit: (pathname: string) => void;
  recordCartVisit: () => void;
  searchLogs: SearchTermLog[];
  recordSearchTerm: (termo: string) => void;
  auditLogs: AdminAuditLogEntry[];
  logAdminAction: (acao: string, detalhe: string) => void;

  // Settings, Shipping, Coupons, Promotions, Pages, Auto Emails & Notices
  shippingSettings: ShippingSettings;
  updateShippingSettings: (next: ShippingSettings) => void;
  storeSettings: StoreGeneralSettings;
  updateStoreSettings: (patch: Partial<StoreGeneralSettings>) => void;
  coupons: CouponRecord[];
  saveCoupon: (coupon: CouponRecord) => void;
  deleteCoupon: (id: string) => void;
  validateCoupon: (
    code: string,
    subtotal: number
  ) => { valid: boolean; discount: number; message: string; coupon?: CouponRecord };
  wholesalePromotions: WholesalePromotionRule[];
  saveWholesalePromotion: (rule: WholesalePromotionRule) => void;
  deleteWholesalePromotion: (id: string) => void;
  customPages: StoreCustomPage[];
  saveCustomPage: (page: StoreCustomPage) => void;
  deleteCustomPage: (id: string) => void;
  autoEmails: AutoEmailTemplate[];
  toggleAutoEmail: (codigo: string) => void;
  adminNotices: AdminTaskNotice[];
  addAdminNotice: (titulo: string, descricao: string, urgente: boolean) => void;
  toggleAdminNotice: (id: string) => void;
  deleteAdminNotice: (id: string) => void;
}

const CatalogOverridesContext = createContext<StoreDataContextValue | null>(null);

function safeLoad<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeSave(key: string, val: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore
  }
}

export function CatalogOverridesProvider({ children }: { children: React.ReactNode }) {
  const baseCatalogProducts = useMemo(() => getAllProducts(), []);
  const baseCategories = useMemo(() => getAllCategories(), []);

  const [overrides, setOverrides] = useState<Record<number, ProductOverride>>(
    INITIAL_LOW_STOCK_OVERRIDES
  );
  const [customProducts, setCustomProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>(baseCategories);
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [abandonedCarts, setAbandonedCarts] =
    useState<AbandonedCartRecord[]>(INITIAL_ABANDONED_CARTS);
  const [customers, setCustomers] = useState<CustomerRecord[]>(INITIAL_CUSTOMERS);
  const [affiliates, setAffiliates] = useState<AffiliateRecord[]>(INITIAL_AFFILIATES);
  const [questions, setQuestions] = useState<ProductQuestion[]>(INITIAL_PRODUCT_QUESTIONS);
  const [savedThemes, setSavedThemes] = useState<StoreThemeConfig[]>(INITIAL_SAVED_THEMES);
  const [timeline, setTimeline] = useState<TimelineEvent[]>(INITIAL_TIMELINE);
  const [shippingSettings, setShippingSettings] =
    useState<ShippingSettings>(DEFAULT_SHIPPING_SETTINGS);
  const [storeSettings, setStoreSettings] =
    useState<StoreGeneralSettings>(DEFAULT_STORE_SETTINGS);
  const [coupons, setCoupons] = useState<CouponRecord[]>(DEFAULT_COUPONS);
  const [wholesalePromotions, setWholesalePromotions] = useState<WholesalePromotionRule[]>(
    INITIAL_WHOLESALE_PROMOTIONS
  );
  const [customPages, setCustomPages] = useState<StoreCustomPage[]>(INITIAL_CUSTOM_PAGES);
  const [autoEmails, setAutoEmails] = useState<AutoEmailTemplate[]>(INITIAL_AUTO_EMAILS);
  const [searchLogs, setSearchLogs] = useState<SearchTermLog[]>(INITIAL_SEARCH_LOGS);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [funnelStats, setFunnelStats] = useState<FunnelStats>(INITIAL_FUNNEL_STATS);
  const [adminNotices, setAdminNotices] = useState<AdminTaskNotice[]>(INITIAL_ADMIN_NOTICES);
  const [visitors, setVisitors] = useState<VisitorSession[]>(INITIAL_VISITORS);
  const [stateAccessMap, setStateAccessMap] =
    useState<Record<string, number>>(INITIAL_STATE_ACCESS_MAP);

  useEffect(() => {
    function loadAll() {
      const legacyOv = safeLoad<Record<number, ProductOverride>>(KEYS.LEGACY_OVERRIDES, {});
      const savedOv = safeLoad<Record<number, ProductOverride> | null>(KEYS.OVERRIDES, null);
      setOverrides(
        savedOv ? { ...legacyOv, ...savedOv } : { ...INITIAL_LOW_STOCK_OVERRIDES, ...legacyOv }
      );

      setCustomProducts(safeLoad<Product[]>(KEYS.CUSTOM_PRODUCTS, []));
      setCategories(safeLoad<Category[]>(KEYS.CATEGORIES, baseCategories));

      const legacyOrders = safeLoad<OrderRecord[]>(KEYS.LEGACY_ORDERS, []);
      const savedOrders = safeLoad<OrderRecord[] | null>(KEYS.ORDERS, null);
      if (savedOrders) {
        setOrders(savedOrders);
      } else if (legacyOrders.length > 0) {
        setOrders([
          ...legacyOrders,
          ...INITIAL_ORDERS.filter(
            (io) => !legacyOrders.some((lo) => lo.codigo_pedido === io.codigo_pedido)
          )
        ]);
      }

      setAbandonedCarts(
        safeLoad<AbandonedCartRecord[]>(KEYS.ABANDONED, INITIAL_ABANDONED_CARTS)
      );
      setCustomers(safeLoad<CustomerRecord[]>(KEYS.CUSTOMERS, INITIAL_CUSTOMERS));
      setAffiliates(safeLoad<AffiliateRecord[]>(KEYS.AFFILIATES, INITIAL_AFFILIATES));
      setQuestions(safeLoad<ProductQuestion[]>(KEYS.QUESTIONS, INITIAL_PRODUCT_QUESTIONS));
      setSavedThemes(safeLoad<StoreThemeConfig[]>(KEYS.THEMES, INITIAL_SAVED_THEMES));
      setTimeline(safeLoad<TimelineEvent[]>(KEYS.TIMELINE, INITIAL_TIMELINE));
      setShippingSettings(safeLoad<ShippingSettings>(KEYS.SHIPPING, DEFAULT_SHIPPING_SETTINGS));
      setStoreSettings(safeLoad<StoreGeneralSettings>(KEYS.SETTINGS, DEFAULT_STORE_SETTINGS));
      setCoupons(safeLoad<CouponRecord[]>(KEYS.COUPONS, DEFAULT_COUPONS));
      setWholesalePromotions(
        safeLoad<WholesalePromotionRule[]>(KEYS.PROMOTIONS, INITIAL_WHOLESALE_PROMOTIONS)
      );
      setCustomPages(safeLoad<StoreCustomPage[]>(KEYS.PAGES, INITIAL_CUSTOM_PAGES));
      setAutoEmails(safeLoad<AutoEmailTemplate[]>(KEYS.AUTO_EMAILS, INITIAL_AUTO_EMAILS));
      setSearchLogs(safeLoad<SearchTermLog[]>(KEYS.SEARCH_LOGS, INITIAL_SEARCH_LOGS));
      setAuditLogs(safeLoad<AdminAuditLogEntry[]>(KEYS.AUDIT_LOGS, INITIAL_AUDIT_LOGS));
      setFunnelStats(safeLoad<FunnelStats>(KEYS.FUNNEL, INITIAL_FUNNEL_STATS));
      setAdminNotices(safeLoad<AdminTaskNotice[]>(KEYS.NOTICES, INITIAL_ADMIN_NOTICES));
      setVisitors(safeLoad<VisitorSession[]>(KEYS.VISITORS, INITIAL_VISITORS));
      setStateAccessMap(safeLoad<Record<string, number>>(KEYS.STATE_MAP, INITIAL_STATE_ACCESS_MAP));
    }

    loadAll();
    window.addEventListener("storage", loadAll);
    return () => window.removeEventListener("storage", loadAll);
  }, [baseCategories]);

  const logAdminAction = useCallback((acao: string, detalhe: string) => {
    const entry: AdminAuditLogEntry = {
      id: `audit_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      usuario: "nortemedica",
      acao,
      detalhe,
      created_at: new Date().toISOString()
    };
    setAuditLogs((prev) => {
      const next = [entry, ...prev].slice(0, 120);
      safeSave(KEYS.AUDIT_LOGS, next);
      return next;
    });
  }, []);

  const activeTheme = useMemo(() => {
    return savedThemes.find((t) => t.ativo) || savedThemes[0] || INITIAL_SAVED_THEMES[0];
  }, [savedThemes]);

  const applyProductOverride = useCallback(
    (product: Product): Product => {
      const merged = mergeProductWithOverride(
        product,
        overrides[product.id],
        storeSettings.pix_desconto_padrao,
        storeSettings.estoque_minimo_padrao
      );
      if (storeSettings.estilo_negocio === "modo_orcamento") {
        return { ...merged, sob_consulta: true };
      }
      return merged;
    },
    [
      overrides,
      storeSettings.pix_desconto_padrao,
      storeSettings.estoque_minimo_padrao,
      storeSettings.estilo_negocio
    ]
  );

  const allAdminProducts = useMemo(() => {
    const mergedCustom = customProducts
      .filter((p) => !overrides[p.id]?.deleted)
      .map((p) =>
        mergeProductWithOverride(
          p,
          overrides[p.id],
          storeSettings.pix_desconto_padrao,
          storeSettings.estoque_minimo_padrao
        )
      );
    const mergedBase = baseCatalogProducts
      .filter((p) => !overrides[p.id]?.deleted)
      .map((p) =>
        mergeProductWithOverride(
          p,
          overrides[p.id],
          storeSettings.pix_desconto_padrao,
          storeSettings.estoque_minimo_padrao
        )
      );
    return [...mergedCustom, ...mergedBase];
  }, [
    customProducts,
    baseCatalogProducts,
    overrides,
    storeSettings.pix_desconto_padrao,
    storeSettings.estoque_minimo_padrao
  ]);

  const publicProducts = useMemo(() => {
    return allAdminProducts
      .filter((p) => {
        if (p.ativo === 0) return false;
        if (storeSettings.ocultar_produtos_sem_estoque && !p.sob_consulta && p.estoque <= 0) {
          return false;
        }
        return true;
      })
      .map((p) =>
        storeSettings.estilo_negocio === "modo_orcamento" ? { ...p, sob_consulta: true } : p
      );
  }, [
    allAdminProducts,
    storeSettings.ocultar_produtos_sem_estoque,
    storeSettings.estilo_negocio
  ]);

  const getPublicProductBySlug = useCallback(
    (slug: string): Product | undefined => {
      return publicProducts.find((p) => p.slug === slug);
    },
    [publicProducts]
  );

  const saveProductOverride = useCallback(
    (id: number, override: ProductOverride) => {
      setOverrides((prev) => {
        const next = { ...prev, [id]: { ...prev[id], ...override } };
        safeSave(KEYS.OVERRIDES, next);
        return next;
      });
      logAdminAction("Edição de Produto", `ID #${id} atualizado (${override.nome || "campos"}).`);
    },
    [logAdminAction]
  );

  const resetProductOverride = useCallback(
    (id: number) => {
      setOverrides((prev) => {
        const next = { ...prev };
        delete next[id];
        safeSave(KEYS.OVERRIDES, next);
        return next;
      });
      logAdminAction("Restauração de Produto", `ID #${id} restaurado para original.`);
    },
    [logAdminAction]
  );

  const clearAllOverrides = useCallback(() => {
    setOverrides({});
    safeSave(KEYS.OVERRIDES, {});
  }, []);

  const createCustomProduct = useCallback(
    (data: Partial<Product>): Product => {
      const maxId = Math.max(
        1000,
        ...baseCatalogProducts.map((p) => p.id),
        ...customProducts.map((p) => p.id)
      );
      const newId = maxId + 1;
      const nome = (data.nome || "Novo Equipamento Médico").trim();
      const baseSlug = data.slug?.trim() ? slugifyText(data.slug) : slugifyText(nome);
      const uniqueSlug = allAdminProducts.some((p) => p.slug === baseSlug)
        ? `${baseSlug}-${newId}`
        : baseSlug;
      const catNome = data.categoria_nome || "Equipamentos & Suprimentos Hospitalares";
      const marcaNome = (data.marca_nome || "NORTEMEDICA").toUpperCase();
      const imgUrl = data.imagem_url || "/images/icon.png";

      const newProd: Product = {
        id: newId,
        categoria_id: data.categoria_id || 1,
        marca_id: data.marca_id || 58,
        nome,
        slug: uniqueSlug,
        sku: data.sku?.trim() || `NM-${newId}`,
        gtin_ean: data.gtin_ean || "",
        ncm: data.ncm || "",
        palavras_chave: data.palavras_chave || "",
        subcategoria: data.subcategoria || "",
        descricao_curta: data.descricao_curta || nome,
        descricao_longa: data.descricao_longa || nome,
        especificacoes: data.especificacoes || `Fabricante: ${marcaNome}`,
        preco_de: Number(data.preco_de) || 0,
        preco_por: Number(data.preco_por) || 0,
        preco_custo: Number(data.preco_custo) || 0,
        estoque: Number(data.estoque ?? 10),
        estoque_minimo: Number(data.estoque_minimo ?? storeSettings.estoque_minimo_padrao),
        disponibilizar_sem_estoque: Boolean(data.disponibilizar_sem_estoque),
        quantidade_minima_compra: Number(data.quantidade_minima_compra) || 1,
        prioridade_exibicao: Number(data.prioridade_exibicao) || 0,
        alerta_acabando: Boolean(data.alerta_acabando),
        frete_gratis_item: Boolean(data.frete_gratis_item),
        valor_declarado: Number(data.valor_declarado) || 0,
        valor_adicional_frete: Number(data.valor_adicional_frete) || 0,
        imagem_url: imgUrl,
        galeria_fotos:
          data.galeria_fotos && data.galeria_fotos.length > 0 ? data.galeria_fotos : [imgUrl],
        peso_kg: Number(data.peso_kg) || 1.5,
        altura_cm: Number(data.altura_cm) || 20,
        largura_cm: Number(data.largura_cm) || 25,
        comprimento_cm: Number(data.comprimento_cm) || 30,
        voltagem: data.voltagem || "Bivolt",
        registro_anvisa: data.registro_anvisa || "",
        garantia_meses: Number(data.garantia_meses) || 12,
        variacoes: data.variacoes || [],
        seo_titulo: data.seo_titulo || nome,
        seo_descricao: data.seo_descricao || data.descricao_curta || nome,
        destaque: data.destaque ?? 1,
        lancamento: data.lancamento ?? 1,
        sob_consulta: Boolean(data.sob_consulta || (Number(data.preco_por) || 0) <= 0),
        oferta: data.oferta ?? 0,
        desconto_pix: Number(data.desconto_pix ?? storeSettings.pix_desconto_padrao),
        max_parcelas: Number(data.max_parcelas ?? storeSettings.cartao_max_parcelas),
        parcelas_sem_juros: Number(
          data.parcelas_sem_juros ?? storeSettings.cartao_parcelas_sem_juros
        ),
        ativo: data.ativo ?? 1,
        categoria_nome: catNome,
        categoria_slug: slugifyText(catNome),
        marca_nome: marcaNome,
        marca_slug: slugifyText(marcaNome),
        custom_created: true,
        created_at: new Date().toISOString()
      };

      setCustomProducts((prev) => {
        const next = [newProd, ...prev];
        safeSave(KEYS.CUSTOM_PRODUCTS, next);
        return next;
      });

      logAdminAction("Cadastro de Produto", `Produto "${nome}" (SKU ${newProd.sku}) criado.`);
      return newProd;
    },
    [
      allAdminProducts,
      baseCatalogProducts,
      customProducts,
      storeSettings.cartao_max_parcelas,
      storeSettings.cartao_parcelas_sem_juros,
      storeSettings.estoque_minimo_padrao,
      storeSettings.pix_desconto_padrao,
      logAdminAction
    ]
  );

  const duplicateProduct = useCallback(
    (product: Product): Product => {
      return createCustomProduct({
        ...product,
        nome: `${product.nome} (Cópia)`,
        sku: `${product.sku}-COPIA`,
        slug: `${product.slug}-copia-${Date.now().toString().slice(-4)}`
      });
    },
    [createCustomProduct]
  );

  const toggleProductActive = useCallback(
    (id: number) => {
      const target = allAdminProducts.find((p) => p.id === id);
      if (!target) return;
      const nextAtivo = target.ativo === 0 ? 1 : 0;
      saveProductOverride(id, { ativo: nextAtivo });
    },
    [allAdminProducts, saveProductOverride]
  );

  const deleteProduct = useCallback(
    (id: number) => {
      setCustomProducts((prev) => {
        if (prev.some((p) => p.id === id)) {
          const next = prev.filter((p) => p.id !== id);
          safeSave(KEYS.CUSTOM_PRODUCTS, next);
          return next;
        }
        return prev;
      });
      setOverrides((prev) => {
        const next = { ...prev, [id]: { ...prev[id], deleted: true, ativo: 0 } };
        safeSave(KEYS.OVERRIDES, next);
        return next;
      });
      logAdminAction("Exclusão de Produto", `Produto ID #${id} removido.`);
    },
    [logAdminAction]
  );

  const saveCategory = useCallback(
    (cat: Partial<Category> & { nome: string }) => {
      setCategories((prev) => {
        if (cat.id) {
          const next = prev.map((c) =>
            c.id === cat.id
              ? {
                  ...c,
                  ...cat,
                  slug: cat.slug || slugifyText(cat.nome)
                }
              : c
          );
          safeSave(KEYS.CATEGORIES, next);
          return next;
        }
        const newId = Math.max(20, ...prev.map((c) => c.id)) + 1;
        const created: Category = {
          id: newId,
          nome: cat.nome.trim(),
          slug: slugifyText(cat.nome),
          icone: cat.icone || "fa-kit-medical",
          descricao: cat.descricao || cat.nome.trim(),
          ordem: cat.ordem ?? prev.length + 1,
          ativa: true
        };
        const next = [...prev, created];
        safeSave(KEYS.CATEGORIES, next);
        return next;
      });
      logAdminAction("Categoria Salva", `Categoria "${cat.nome}" atualizada.`);
    },
    [logAdminAction]
  );

  const deleteCategory = useCallback(
    (id: number) => {
      setCategories((prev) => {
        const next = prev.filter((c) => c.id !== id);
        safeSave(KEYS.CATEGORIES, next);
        return next;
      });
      logAdminAction("Categoria Removida", `Categoria ID #${id} removida.`);
    },
    [logAdminAction]
  );

  // Themes CRUD
  const addTimelineEvent = useCallback((ev: Omit<TimelineEvent, "id" | "created_at">) => {
    const newEv: TimelineEvent = {
      ...ev,
      id: `tl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      created_at: new Date().toISOString()
    };
    setTimeline((prev) => {
      const next = [newEv, ...prev].slice(0, 100);
      safeSave(KEYS.TIMELINE, next);
      return next;
    });
  }, []);

  const activateTheme = useCallback(
    (id: string) => {
      setSavedThemes((prev) => {
        const next = prev.map((t) => ({ ...t, ativo: t.id === id }));
        safeSave(KEYS.THEMES, next);
        const activated = next.find((t) => t.id === id);
        if (activated) {
          logAdminAction(
            "Tema Ativado",
            `Tema "${activated.nome_exibicao}" ativado na vitrine pública.`
          );
          addTimelineEvent({
            tipo: "tema",
            titulo: `Aparência da Loja atualizada: ${activated.codigo_tema}`,
            descricao: `O tema "${activated.nome_exibicao}" foi ativado na vitrine pública.`,
            lido: true
          });
        }
        return next;
      });
    },
    [logAdminAction, addTimelineEvent]
  );

  const saveTheme = useCallback(
    (theme: StoreThemeConfig) => {
      setSavedThemes((prev) => {
        const exists = prev.some((t) => t.id === theme.id);
        const stamped = { ...theme, updated_at: new Date().toISOString() };
        const next = exists
          ? prev.map((t) => (t.id === theme.id ? stamped : t))
          : [stamped, ...prev];
        safeSave(KEYS.THEMES, next);
        return next;
      });
      logAdminAction(
        "Personalização de Tema",
        `Configurações visuais de "${theme.nome_exibicao}" salvas.`
      );
    },
    [logAdminAction]
  );

  const duplicateTheme = useCallback(
    (id: string) => {
      setSavedThemes((prev) => {
        const orig = prev.find((t) => t.id === id);
        if (!orig) return prev;
        const copy: StoreThemeConfig = {
          ...orig,
          id: `theme_${Date.now()}`,
          nome_exibicao: `Cópia de ${orig.nome_exibicao}`,
          ativo: false,
          updated_at: new Date().toISOString()
        };
        const next = [copy, ...prev];
        safeSave(KEYS.THEMES, next);
        return next;
      });
      logAdminAction("Tema Duplicado", `Cópia de segurança de tema criada.`);
    },
    [logAdminAction]
  );

  const renameTheme = useCallback((id: string, novoNome: string) => {
    if (!novoNome.trim()) return;
    setSavedThemes((prev) => {
      const next = prev.map((t) =>
        t.id === id ? { ...t, nome_exibicao: novoNome.trim() } : t
      );
      safeSave(KEYS.THEMES, next);
      return next;
    });
  }, []);

  const deleteTheme = useCallback((id: string) => {
    setSavedThemes((prev) => {
      const target = prev.find((t) => t.id === id);
      if (!target || target.ativo || prev.length <= 1) return prev;
      const next = prev.filter((t) => t.id !== id);
      safeSave(KEYS.THEMES, next);
      return next;
    });
  }, []);

  const installCatalogTemplate = useCallback(
    (preset: CatalogTemplatePreset): StoreThemeConfig => {
      const installed: StoreThemeConfig = {
        id: `theme_${Date.now()}`,
        codigo_tema: preset.codigo,
        nome_exibicao: `${preset.codigo} — ${preset.nome}`,
        categoria_negocio: preset.categoria,
        descricao: `Template ${preset.codigo} instalado da Galeria LojaVirtual (${preset.categoria}).`,
        ativo: false,
        logo_url: "/images/logo.png",
        logo_tamanho: "medio",
        favicon_url: "/images/favicon.png",
        cor_primaria: preset.cor_primaria,
        cor_secundaria: preset.cor_secundaria,
        cor_botao_compra: preset.cor_botao_compra,
        cor_preco: "#059669",
        cor_fundo_pagina: "#f8fafc",
        cor_rodape: preset.cor_primaria,
        imagem_fundo_url: "",
        colunas_vitrine: preset.colunas,
        estilo_cards: preset.estilo_cards,
        exibir_faixa_beneficios: true,
        exibir_marcas_parceiras: true,
        fonte_principal: "Inter",
        marca_dagua_ativa: false,
        marca_dagua_texto: "NORTEMEDICA",
        css_personalizado: "",
        updated_at: new Date().toISOString()
      };
      setSavedThemes((prev) => {
        const next = [installed, ...prev];
        safeSave(KEYS.THEMES, next);
        return next;
      });
      logAdminAction("Novo Template Instalado", `${installed.nome_exibicao} adicionado à conta.`);
      return installed;
    },
    [logAdminAction]
  );

  const markAllTimelineRead = useCallback(() => {
    setTimeline((prev) => {
      const next = prev.map((e) => ({ ...e, lido: true }));
      safeSave(KEYS.TIMELINE, next);
      return next;
    });
  }, []);

  const upsertCustomer = useCallback(
    (cust: Omit<CustomerRecord, "id" | "created_at"> & { id?: string }) => {
      setCustomers((prev) => {
        const idx = prev.findIndex(
          (c) =>
            (cust.id && c.id === cust.id) ||
            c.documento.replace(/\D/g, "") === cust.documento.replace(/\D/g, "") ||
            c.email.toLowerCase() === cust.email.toLowerCase()
        );
        let next: CustomerRecord[];
        if (idx >= 0) {
          next = [...prev];
          next[idx] = { ...next[idx], ...cust, id: next[idx].id };
        } else {
          const created: CustomerRecord = {
            ...cust,
            id: `cust_${Date.now()}`,
            created_at: new Date().toISOString()
          };
          next = [created, ...prev];
        }
        safeSave(KEYS.CUSTOMERS, next);
        return next;
      });
    },
    []
  );

  const saveAffiliate = useCallback(
    (aff: Omit<AffiliateRecord, "id" | "created_at"> & { id?: string }) => {
      setAffiliates((prev) => {
        if (aff.id) {
          const next = prev.map((a) => (a.id === aff.id ? { ...a, ...aff, id: a.id } : a));
          safeSave(KEYS.AFFILIATES, next);
          return next;
        }
        const created: AffiliateRecord = {
          ...aff,
          id: `aff_${Date.now()}`,
          created_at: new Date().toISOString()
        };
        const next = [created, ...prev];
        safeSave(KEYS.AFFILIATES, next);
        return next;
      });
    },
    []
  );

  const deleteAffiliate = useCallback((id: string) => {
    setAffiliates((prev) => {
      const next = prev.filter((a) => a.id !== id);
      safeSave(KEYS.AFFILIATES, next);
      return next;
    });
  }, []);

  const registerOrder = useCallback(
    (order: OrderRecord) => {
      setOrders((prev) => {
        const next = [order, ...prev.filter((o) => o.codigo_pedido !== order.codigo_pedido)];
        safeSave(KEYS.ORDERS, next);
        safeSave(KEYS.LEGACY_ORDERS, next);
        safeSave(`nortemedica_order_${order.codigo_pedido}`, order);
        return next;
      });

      for (const item of order.itens) {
        const prod = allAdminProducts.find((p) => p.id === item.produto_id);
        if (prod) {
          const nextStock = Math.max(0, prod.estoque - item.quantidade);
          saveProductOverride(prod.id, { estoque: nextStock });
        }
      }

      const existingCust = customers.find(
        (c) =>
          c.documento.replace(/\D/g, "") === order.documento.replace(/\D/g, "") ||
          c.email.toLowerCase() === order.email.toLowerCase()
      );
      upsertCustomer({
        id: existingCust?.id,
        tipo: order.tipo_cliente,
        nome: order.nome_cliente,
        documento: order.documento,
        email: order.email,
        telefone: order.telefone,
        cep: order.cep,
        endereco: order.endereco,
        numero: order.numero,
        complemento: order.complemento,
        bairro: order.bairro,
        cidade: order.cidade,
        estado: order.estado,
        total_pedidos: (existingCust?.total_pedidos || 0) + 1,
        total_gasto: (existingCust?.total_gasto || 0) + order.total
      });

      setFunnelStats((prev) => {
        const next = {
          ...prev,
          cadastros: existingCust ? prev.cadastros : prev.cadastros + 1,
          pedidos: prev.pedidos + 1
        };
        safeSave(KEYS.FUNNEL, next);
        return next;
      });

      if (order.estado && order.estado.length === 2) {
        const uf = order.estado.toUpperCase();
        setStateAccessMap((prev) => {
          const next = { ...prev, [uf]: (prev[uf] || 0) + 1 };
          safeSave(KEYS.STATE_MAP, next);
          return next;
        });
      }

      if (order.cupom_codigo) {
        setCoupons((prev) => {
          const next = prev.map((c) =>
            c.codigo.toUpperCase() === order.cupom_codigo?.toUpperCase()
              ? { ...c, usos: c.usos + 1 }
              : c
          );
          safeSave(KEYS.COUPONS, next);
          return next;
        });
      }

      addTimelineEvent({
        tipo: "novo_pedido",
        titulo: `Novo Pedido #${order.codigo_pedido} recebido`,
        descricao: `${order.nome_cliente} (${order.cidade}/${order.estado}) • ${order.metodo_pagamento} • ${order.frete_tipo}`,
        referencia_id: order.codigo_pedido,
        cliente_nome: order.nome_cliente,
        valor: order.total,
        lido: false
      });
    },
    [allAdminProducts, saveProductOverride, customers, upsertCustomer, addTimelineEvent]
  );

  const updateOrder = useCallback(
    (codigoPedido: string, patch: Partial<OrderRecord>) => {
      setOrders((prev) => {
        const next = prev.map((o) =>
          o.codigo_pedido === codigoPedido
            ? { ...o, ...patch, updated_at: new Date().toISOString() }
            : o
        );
        safeSave(KEYS.ORDERS, next);
        safeSave(KEYS.LEGACY_ORDERS, next);
        const updatedSingle = next.find((o) => o.codigo_pedido === codigoPedido);
        if (updatedSingle) {
          safeSave(`nortemedica_order_${codigoPedido}`, updatedSingle);
        }
        return next;
      });

      if (patch.status_pedido || patch.codigo_rastreio) {
        logAdminAction(
          "Atualização de Pedido",
          `Pedido #${codigoPedido} -> ${patch.status_pedido || ""} ${patch.codigo_rastreio || ""}`
        );
        addTimelineEvent({
          tipo: "status_pedido",
          titulo: `Pedido #${codigoPedido} atualizado`,
          descricao: [
            patch.status_pedido ? `Status: ${patch.status_pedido}` : "",
            patch.codigo_rastreio ? `Rastreio: ${patch.codigo_rastreio}` : ""
          ]
            .filter(Boolean)
            .join(" • "),
          referencia_id: codigoPedido,
          lido: true
        });
      }
    },
    [addTimelineEvent, logAdminAction]
  );

  const sendAbandonedCartRecovery = useCallback(
    (id: string) => {
      setAbandonedCarts((prev) => {
        const next = prev.map((c) =>
          c.id === id ? { ...c, email_recuperacao_enviado: true } : c
        );
        safeSave(KEYS.ABANDONED, next);
        return next;
      });
      logAdminAction("Carrinho Abandonado", `Disparo de recuperação enviado (${id}).`);
    },
    [logAdminAction]
  );

  const submitProductQuestion = useCallback(
    (q: Omit<ProductQuestion, "id" | "status" | "created_at">): ProductQuestion => {
      const created: ProductQuestion = {
        ...q,
        id: `q_${Date.now()}`,
        status: "pendente",
        created_at: new Date().toISOString()
      };
      setQuestions((prev) => {
        const next = [created, ...prev];
        safeSave(KEYS.QUESTIONS, next);
        return next;
      });

      addTimelineEvent({
        tipo: "duvida_produto",
        titulo: `Nova dúvida enviada em ${q.produto_nome}`,
        descricao: `${q.nome_cliente} (${q.email_cliente}): "${q.pergunta}"`,
        referencia_id: created.id,
        produto_nome: q.produto_nome,
        produto_slug: q.produto_slug,
        cliente_nome: q.nome_cliente,
        lido: false
      });

      return created;
    },
    [addTimelineEvent]
  );

  const answerProductQuestion = useCallback(
    (id: string, resposta: string) => {
      setQuestions((prev) => {
        const next = prev.map((q) =>
          q.id === id ? { ...q, resposta, status: "respondida" as const } : q
        );
        safeSave(KEYS.QUESTIONS, next);
        return next;
      });
      logAdminAction("Dúvida Respondida", `Resposta técnica publicada (${id}).`);
    },
    [logAdminAction]
  );

  const recordPageVisit = useCallback((pathname: string) => {
    if (pathname.startsWith("/admin")) return;
    setFunnelStats((prev) => {
      const isProduct = pathname.startsWith("/produto/");
      const next: FunnelStats = {
        ...prev,
        pageviews: prev.pageviews + 1,
        acesso_produto: isProduct ? prev.acesso_produto + 1 : prev.acesso_produto
      };
      safeSave(KEYS.FUNNEL, next);
      return next;
    });

    setVisitors((prev) => {
      if (prev[0]?.tela_acessada === pathname && prev[0]?.identificacao.includes("Sessão Atual")) {
        return prev;
      }
      const session: VisitorSession = {
        id: `vis_${Date.now()}`,
        minutos_atras: 0,
        identificacao: "Visitante Ativo (Sessão Atual)",
        tela_acessada: pathname,
        cidade: "Porto Velho",
        uf: "RO",
        dispositivo:
          typeof window !== "undefined" && window.innerWidth < 768 ? "Mobile" : "Desktop",
        timestamp: new Date().toISOString()
      };
      const next = [session, ...prev.slice(0, 14)];
      safeSave(KEYS.VISITORS, next);
      return next;
    });
  }, []);

  const recordCartVisit = useCallback(() => {
    setFunnelStats((prev) => {
      const next = { ...prev, acesso_carrinho: prev.acesso_carrinho + 1 };
      safeSave(KEYS.FUNNEL, next);
      return next;
    });
  }, []);

  const recordSearchTerm = useCallback((termo: string) => {
    const clean = termo.trim().toLowerCase();
    if (clean.length < 2) return;
    setSearchLogs((prev) => {
      const idx = prev.findIndex((s) => s.termo.toLowerCase() === clean);
      let next: SearchTermLog[];
      if (idx >= 0) {
        next = [...prev];
        next[idx] = {
          ...next[idx],
          buscas: next[idx].buscas + 1,
          ultima_busca: new Date().toISOString()
        };
      } else {
        next = [{ termo: clean, buscas: 1, ultima_busca: new Date().toISOString() }, ...prev];
      }
      next.sort((a, b) => b.buscas - a.buscas);
      safeSave(KEYS.SEARCH_LOGS, next.slice(0, 60));
      return next.slice(0, 60);
    });
  }, []);

  const updateShippingSettings = useCallback(
    (next: ShippingSettings) => {
      setShippingSettings(next);
      safeSave(KEYS.SHIPPING, next);
      logAdminAction("Configuração de Frete", "Parâmetros de envio/transportadoras atualizados.");
    },
    [logAdminAction]
  );

  const updateStoreSettings = useCallback(
    (patch: Partial<StoreGeneralSettings>) => {
      setStoreSettings((prev) => {
        const next = { ...prev, ...patch };
        safeSave(KEYS.SETTINGS, next);
        return next;
      });
      logAdminAction(
        "Configurações Gerais",
        `Campos atualizados: ${Object.keys(patch).join(", ")}`
      );
    },
    [logAdminAction]
  );

  const saveCoupon = useCallback((coupon: CouponRecord) => {
    setCoupons((prev) => {
      const exists = prev.some((c) => c.id === coupon.id);
      const next = exists
        ? prev.map((c) => (c.id === coupon.id ? coupon : c))
        : [coupon, ...prev];
      safeSave(KEYS.COUPONS, next);
      return next;
    });
  }, []);

  const deleteCoupon = useCallback((id: string) => {
    setCoupons((prev) => {
      const next = prev.filter((c) => c.id !== id);
      safeSave(KEYS.COUPONS, next);
      return next;
    });
  }, []);

  const validateCoupon = useCallback(
    (code: string, subtotal: number) => {
      const clean = code.trim().toUpperCase();
      if (!clean) {
        return { valid: false, discount: 0, message: "Informe o código do cupom." };
      }
      const found = coupons.find((c) => c.codigo.toUpperCase() === clean && c.ativo);
      if (!found) {
        return { valid: false, discount: 0, message: "Cupom inválido ou inativo." };
      }
      if (subtotal < found.valor_minimo_pedido) {
        return {
          valid: false,
          discount: 0,
          message: `Pedido mínimo para este cupom: R$ ${found.valor_minimo_pedido.toFixed(2)}.`
        };
      }
      const discount =
        found.tipo === "percentual"
          ? Number(((subtotal * found.valor) / 100).toFixed(2))
          : Math.min(subtotal, found.valor);
      return {
        valid: true,
        discount,
        message: `Cupom ${found.codigo} aplicado com sucesso!`,
        coupon: found
      };
    },
    [coupons]
  );

  const saveWholesalePromotion = useCallback((rule: WholesalePromotionRule) => {
    setWholesalePromotions((prev) => {
      const exists = prev.some((p) => p.id === rule.id);
      const next = exists ? prev.map((p) => (p.id === rule.id ? rule : p)) : [rule, ...prev];
      safeSave(KEYS.PROMOTIONS, next);
      return next;
    });
  }, []);

  const deleteWholesalePromotion = useCallback((id: string) => {
    setWholesalePromotions((prev) => {
      const next = prev.filter((p) => p.id !== id);
      safeSave(KEYS.PROMOTIONS, next);
      return next;
    });
  }, []);

  const saveCustomPage = useCallback((page: StoreCustomPage) => {
    setCustomPages((prev) => {
      const exists = prev.some((p) => p.id === page.id);
      const next = exists ? prev.map((p) => (p.id === page.id ? page : p)) : [page, ...prev];
      safeSave(KEYS.PAGES, next);
      return next;
    });
  }, []);

  const deleteCustomPage = useCallback((id: string) => {
    setCustomPages((prev) => {
      const next = prev.filter((p) => p.id !== id);
      safeSave(KEYS.PAGES, next);
      return next;
    });
  }, []);

  const toggleAutoEmail = useCallback((codigo: string) => {
    setAutoEmails((prev) => {
      const next = prev.map((e) => (e.codigo === codigo ? { ...e, ativo: !e.ativo } : e));
      safeSave(KEYS.AUTO_EMAILS, next);
      return next;
    });
  }, []);

  const addAdminNotice = useCallback((titulo: string, descricao: string, urgente: boolean) => {
    const item: AdminTaskNotice = {
      id: `notice_${Date.now()}`,
      titulo,
      descricao,
      nivel: urgente ? "urgente" : "atencao",
      urgente,
      concluida: false,
      created_at: new Date().toISOString()
    };
    setAdminNotices((prev) => {
      const next = [item, ...prev];
      safeSave(KEYS.NOTICES, next);
      return next;
    });
  }, []);

  const toggleAdminNotice = useCallback((id: string) => {
    setAdminNotices((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, concluida: !n.concluida } : n));
      safeSave(KEYS.NOTICES, next);
      return next;
    });
  }, []);

  const deleteAdminNotice = useCallback((id: string) => {
    setAdminNotices((prev) => {
      const next = prev.filter((n) => n.id !== id);
      safeSave(KEYS.NOTICES, next);
      return next;
    });
  }, []);

  return (
    <CatalogOverridesContext.Provider
      value={{
        overrides,
        applyProductOverride,
        saveProductOverride,
        resetProductOverride,
        clearAllOverrides,
        allAdminProducts,
        publicProducts,
        getPublicProductBySlug,
        createCustomProduct,
        duplicateProduct,
        toggleProductActive,
        deleteProduct,
        categories,
        saveCategory,
        deleteCategory,
        orders,
        registerOrder,
        updateOrder,
        abandonedCarts,
        sendAbandonedCartRecovery,
        customers,
        upsertCustomer,
        affiliates,
        saveAffiliate,
        deleteAffiliate,
        questions,
        submitProductQuestion,
        answerProductQuestion,
        savedThemes,
        activeTheme,
        activateTheme,
        saveTheme,
        duplicateTheme,
        renameTheme,
        deleteTheme,
        installCatalogTemplate,
        timeline,
        addTimelineEvent,
        markAllTimelineRead,
        visitors,
        stateAccessMap,
        funnelStats,
        recordPageVisit,
        recordCartVisit,
        searchLogs,
        recordSearchTerm,
        auditLogs,
        logAdminAction,
        shippingSettings,
        updateShippingSettings,
        storeSettings,
        updateStoreSettings,
        coupons,
        saveCoupon,
        deleteCoupon,
        validateCoupon,
        wholesalePromotions,
        saveWholesalePromotion,
        deleteWholesalePromotion,
        customPages,
        saveCustomPage,
        deleteCustomPage,
        autoEmails,
        toggleAutoEmail,
        adminNotices,
        addAdminNotice,
        toggleAdminNotice,
        deleteAdminNotice
      }}
    >
      {children}
    </CatalogOverridesContext.Provider>
  );
}

export function useCatalogOverrides() {
  const ctx = useContext(CatalogOverridesContext);
  if (!ctx) {
    throw new Error("useCatalogOverrides deve ser usado dentro de CatalogOverridesProvider");
  }
  return ctx;
}

export function useStoreData() {
  const ctx = useContext(CatalogOverridesContext);
  if (!ctx) {
    throw new Error("useStoreData deve ser usado dentro de CatalogOverridesProvider");
  }
  return ctx;
}
