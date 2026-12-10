import { formatBRL } from "@/lib/constants";
import type { Product, ShippingOption, ShippingSettings } from "@/lib/types";
import { DEFAULT_SHIPPING_SETTINGS } from "./carriers-default";

export interface ShippingPackageInput {
  cepDestino: string;
  subtotal: number;
  pesoKg?: number;
  alturaCm?: number;
  larguraCm?: number;
  comprimentoCm?: number;
  quantidadeVolumes?: number;
  settings?: ShippingSettings;
}

interface CepRegionInfo {
  uf: string;
  regiao: "NORTE" | "NORDESTE" | "CENTRO-OESTE" | "SUDESTE" | "SUL";
  isCapitalLocal: boolean;
  distanciaFator: number;
}

export function inferUfAndRegionFromCep(rawCep: string): CepRegionInfo {
  const cep = rawCep.replace(/\D/g, "").padEnd(8, "0");
  const p2 = Number(cep.slice(0, 2));
  const p3 = Number(cep.slice(0, 3));

  // Rondônia (Origem da Norte Médica: Porto Velho 76800-76849)
  if (p3 >= 768 && p3 <= 769) {
    const isPvh = cep.startsWith("768");
    return {
      uf: "RO",
      regiao: "NORTE",
      isCapitalLocal: isPvh,
      distanciaFator: isPvh ? 0.55 : 0.8
    };
  }
  if (p3 === 699) return { uf: "AC", regiao: "NORTE", isCapitalLocal: false, distanciaFator: 0.95 };
  if (p3 >= 690 && p3 <= 692) return { uf: "AM", regiao: "NORTE", isCapitalLocal: false, distanciaFator: 1.15 };
  if (p3 === 693) return { uf: "RR", regiao: "NORTE", isCapitalLocal: false, distanciaFator: 1.35 };
  if (p2 >= 66 && p2 <= 68) return { uf: p3 === 689 ? "AP" : "PA", regiao: "NORTE", isCapitalLocal: false, distanciaFator: 1.3 };
  if (p2 === 77) return { uf: "TO", regiao: "NORTE", isCapitalLocal: false, distanciaFator: 1.25 };

  // Centro-Oeste
  if (p2 === 78) return { uf: "MT", regiao: "CENTRO-OESTE", isCapitalLocal: false, distanciaFator: 1.0 };
  if (p2 === 79) return { uf: "MS", regiao: "CENTRO-OESTE", isCapitalLocal: false, distanciaFator: 1.2 };
  if (p2 >= 70 && p2 <= 73) return { uf: "DF", regiao: "CENTRO-OESTE", isCapitalLocal: false, distanciaFator: 1.3 };
  if (p2 >= 74 && p2 <= 76) return { uf: "GO", regiao: "CENTRO-OESTE", isCapitalLocal: false, distanciaFator: 1.25 };

  // Sudeste
  if (p2 >= 1 && p2 <= 19) return { uf: "SP", regiao: "SUDESTE", isCapitalLocal: false, distanciaFator: 1.35 };
  if (p2 >= 20 && p2 <= 28) return { uf: "RJ", regiao: "SUDESTE", isCapitalLocal: false, distanciaFator: 1.45 };
  if (p2 === 29) return { uf: "ES", regiao: "SUDESTE", isCapitalLocal: false, distanciaFator: 1.5 };
  if (p2 >= 30 && p2 <= 39) return { uf: "MG", regiao: "SUDESTE", isCapitalLocal: false, distanciaFator: 1.4 };

  // Sul
  if (p2 >= 80 && p2 <= 87) return { uf: "PR", regiao: "SUL", isCapitalLocal: false, distanciaFator: 1.4 };
  if (p2 >= 88 && p2 <= 89) return { uf: "SC", regiao: "SUL", isCapitalLocal: false, distanciaFator: 1.5 };
  if (p2 >= 90 && p2 <= 99) return { uf: "RS", regiao: "SUL", isCapitalLocal: false, distanciaFator: 1.6 };

  // Nordeste (40 a 65)
  if (p2 >= 40 && p2 <= 48) return { uf: "BA", regiao: "NORDESTE", isCapitalLocal: false, distanciaFator: 1.55 };
  if (p2 === 49) return { uf: "SE", regiao: "NORDESTE", isCapitalLocal: false, distanciaFator: 1.6 };
  if (p2 >= 50 && p2 <= 56) return { uf: "PE", regiao: "NORDESTE", isCapitalLocal: false, distanciaFator: 1.65 };
  if (p2 === 57) return { uf: "AL", regiao: "NORDESTE", isCapitalLocal: false, distanciaFator: 1.65 };
  if (p2 === 58) return { uf: "PB", regiao: "NORDESTE", isCapitalLocal: false, distanciaFator: 1.7 };
  if (p2 === 59) return { uf: "RN", regiao: "NORDESTE", isCapitalLocal: false, distanciaFator: 1.7 };
  if (p2 >= 60 && p2 <= 63) return { uf: "CE", regiao: "NORDESTE", isCapitalLocal: false, distanciaFator: 1.65 };
  if (p2 === 64) return { uf: "PI", regiao: "NORDESTE", isCapitalLocal: false, distanciaFator: 1.6 };
  return { uf: "MA", regiao: "NORDESTE", isCapitalLocal: false, distanciaFator: 1.55 };
}

export function estimateProductDimensions(product: Partial<Product>): {
  peso_kg: number;
  altura_cm: number;
  largura_cm: number;
  comprimento_cm: number;
} {
  if (
    product.peso_kg &&
    product.peso_kg > 0 &&
    product.altura_cm &&
    product.largura_cm &&
    product.comprimento_cm
  ) {
    return {
      peso_kg: product.peso_kg,
      altura_cm: product.altura_cm,
      largura_cm: product.largura_cm,
      comprimento_cm: product.comprimento_cm
    };
  }

  // Extract weight from medical description if present (e.g., "PESO: 11,3 KG")
  const text = `${product.nome || ""} ${product.descricao_longa || ""} ${product.especificacoes || ""}`;
  const weightMatch = text.match(/PESO[^0-9]{0,18}(\d+(?:[.,]\d+)?)\s*(KG|G)\b/i);
  let extractedWeight = 0;
  if (weightMatch) {
    const val = parseFloat(weightMatch[1].replace(",", "."));
    if (Number.isFinite(val) && val > 0) {
      extractedWeight = weightMatch[2].toUpperCase() === "G" ? val / 1000 : val;
    }
  }

  const nameUpper = (product.nome || "").toUpperCase();
  const isHeavyEquipment =
    /AUTOCLAVE|INCUBADORA|BERÇO|BERCO|CAMA|MACA|MESA CIR|CADEIRA|LAVADORA ULTRASS|OSMOSE|CARRO DE EMERG|FOCOS? CIR/.test(
      nameUpper
    );
  const isMediumEquipment =
    /MONITOR|DESFIBRILADOR|CARDIOVERSOR|ELETROCARDIOGRAFO|BISTURI|ASPIRADOR|SELADORA|VENTILADOR|BOMBA DE INFUS|ANALISADOR|CENTRIFUGA/.test(
      nameUpper
    );

  if (isHeavyEquipment) {
    return {
      peso_kg: product.peso_kg || extractedWeight || 38,
      altura_cm: product.altura_cm || 65,
      largura_cm: product.largura_cm || 55,
      comprimento_cm: product.comprimento_cm || 75
    };
  }

  if (isMediumEquipment) {
    return {
      peso_kg: product.peso_kg || extractedWeight || 6.5,
      altura_cm: product.altura_cm || 28,
      largura_cm: product.largura_cm || 32,
      comprimento_cm: product.comprimento_cm || 38
    };
  }

  return {
    peso_kg: product.peso_kg || extractedWeight || 0.85,
    altura_cm: product.altura_cm || 14,
    largura_cm: product.largura_cm || 20,
    comprimento_cm: product.comprimento_cm || 26
  };
}

export function calculateNationalShipping(input: ShippingPackageInput): {
  uf_destino: string;
  regiao_destino: string;
  peso_real_kg: number;
  peso_cubado_kg: number;
  peso_taxavel_kg: number;
  opcoes: ShippingOption[];
} {
  const settings = input.settings || DEFAULT_SHIPPING_SETTINGS;
  const cleanCep = input.cepDestino.replace(/\D/g, "").padEnd(8, "0").slice(0, 8);
  const region = inferUfAndRegionFromCep(cleanCep);

  const pesoReal = Math.max(0.15, Number(input.pesoKg) || 1.0);
  const alt = Math.max(4, Number(input.alturaCm) || 16);
  const larg = Math.max(11, Number(input.larguraCm) || 22);
  const comp = Math.max(16, Number(input.comprimentoCm) || 28);

  // Peso cubado padrão aéreo/Correios (C x L x A / 6000)
  const pesoCubado = Number(((comp * larg * alt) / 6000).toFixed(2));
  const pesoTaxavel = Math.max(pesoReal, pesoCubado > 5 ? pesoCubado : pesoReal);

  const subtotal = Math.max(0, Number(input.subtotal) || 0);
  const manuseio = Math.max(0, Number(settings.prazo_manuseio_dias) || 0);

  const qualifiesFreeShipping =
    settings.frete_gratis_ativo &&
    subtotal >= settings.frete_gratis_valor_minimo &&
    (settings.frete_gratis_ufs.includes("TODOS") ||
      settings.frete_gratis_ufs.length === 0 ||
      settings.frete_gratis_ufs.includes(region.uf));

  const results: ShippingOption[] = [];

  // 1. Evaluate Active Standard & Integrable Carriers
  for (const carrier of settings.carriers) {
    if (!carrier.ativo) continue;

    if (carrier.id === "retirada_loja") {
      results.push({
        id: carrier.id,
        transportadora: "Norte Médica",
        nome: carrier.nome,
        prazo:
          manuseio <= 1
            ? "Disponível em até 1 dia útil"
            : `Disponível em até ${manuseio} dias úteis`,
        prazo_dias: Math.max(1, manuseio),
        valor: 0,
        valor_formatado: "GRÁTIS",
        gratis: true,
        modalidade_tipo: "retirada",
        detalhe:
          carrier.credenciais.endereco_retirada ||
          "Av. Guanabara, 1275 - Porto Velho/RO"
      });
      continue;
    }

    // Weight ceiling check (e.g., Correios 30kg limit, PAC Mini 300g, Carta 500g)
    if (pesoTaxavel > carrier.peso_max_kg) {
      continue;
    }

    // SEDEX Hoje only valid for origin metropolitan area (Porto Velho)
    if (carrier.id === "correios_sedex_hoje" && !region.isCapitalLocal) {
      continue;
    }

    const baseRate = 24.5 * region.distanciaFator;
    const perKgRate = 4.35 * region.distanciaFator * Math.max(0, pesoTaxavel - 0.5);
    const adValorem = subtotal * 0.008; // Seguro carga médica 0.8%

    let rawPrice =
      (baseRate + perKgRate + adValorem) * carrier.fator_preco +
      (carrier.taxa_fixa_adicional || 0);
    rawPrice = Math.max(14.9, Number(rawPrice.toFixed(2)));

    const isEconomicEligibleForFree =
      qualifiesFreeShipping &&
      (carrier.id === "correios_pac" ||
        carrier.id === "correios_pac_mini" ||
        carrier.id === "kangu" ||
        carrier.id === "melhor_envio");

    const finalValue = isEconomicEligibleForFree ? 0 : rawPrice;

    const [minBase, maxBase] =
      region.uf === "RO" ? carrier.prazo_base_ro : carrier.prazo_base_nacional;
    const extraDistDays =
      region.uf === "RO"
        ? 0
        : region.distanciaFator >= 1.55
          ? 2
          : region.distanciaFator >= 1.35
            ? 1
            : 0;
    const dMin = Math.max(1, minBase + manuseio + (carrier.prazo_adicional_dias || 0) + extraDistDays);
    const dMax = Math.max(dMin, maxBase + manuseio + (carrier.prazo_adicional_dias || 0) + extraDistDays);

    results.push({
      id: carrier.id,
      transportadora: carrier.grupo.startsWith("correios") || carrier.id.startsWith("correios")
        ? "Correios"
        : carrier.nome,
      nome: carrier.nome,
      prazo: dMin === dMax ? `${dMin} dia(s) útil(eis)` : `${dMin} a ${dMax} dias úteis`,
      prazo_dias: dMax,
      valor: finalValue,
      valor_formatado: finalValue === 0 ? "GRÁTIS" : formatBRL(finalValue),
      gratis: finalValue === 0,
      modalidade_tipo: carrier.id.startsWith("correios") ? "correios" : "transportadora"
    });
  }

  // 2. Evaluate Custom Freight Rules (Tabelas de Transportadoras p/ Equipamentos Médicos e Cubagem)
  const cepNum = Number(cleanCep);
  for (const rule of settings.custom_rules) {
    if (!rule.ativo) continue;

    const ruleUfs = rule.uf
      .toUpperCase()
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const ufMatches =
      ruleUfs.includes("TODOS") || ruleUfs.includes("BR") || ruleUfs.includes(region.uf);
    if (!ufMatches) continue;

    const startNum = Number(rule.cep_inicio.replace(/\D/g, "").padEnd(8, "0"));
    const endNum = Number(rule.cep_fim.replace(/\D/g, "").padEnd(8, "9"));
    if (Number.isFinite(startNum) && Number.isFinite(endNum)) {
      if (cepNum < startNum || cepNum > endNum) continue;
    }

    const divisor = rule.fator_cubagem && rule.fator_cubagem > 0 ? rule.fator_cubagem : 6000;
    const ruleCubedWeight = Number(((comp * larg * alt) / divisor).toFixed(2));
    const ruleWeight = Math.max(pesoReal, ruleCubedWeight);

    if (ruleWeight < rule.peso_min_kg || ruleWeight > rule.peso_max_kg) continue;

    const excessKg = Math.max(0, ruleWeight - rule.peso_min_kg);
    const adValorem = (subtotal * Math.max(0, rule.ad_valorem_pct)) / 100;
    const rawCustomVal = Number(
      (rule.valor_fixo + excessKg * rule.adicional_por_kg + adValorem).toFixed(2)
    );
    const isFree = qualifiesFreeShipping && rawCustomVal <= 150;
    const finalCustomVal = isFree ? 0 : rawCustomVal;
    const prazoTotal = Math.max(1, rule.prazo_dias_uteis + manuseio);

    results.push({
      id: `custom_${rule.id}`,
      transportadora: rule.transportadora,
      nome: rule.transportadora,
      prazo: `${prazoTotal} a ${prazoTotal + 2} dias úteis`,
      prazo_dias: prazoTotal + 2,
      valor: finalCustomVal,
      valor_formatado: finalCustomVal === 0 ? "GRÁTIS" : formatBRL(finalCustomVal),
      gratis: finalCustomVal === 0,
      modalidade_tipo: "personalizada",
      detalhe: `Cálculo técnico (${ruleWeight.toFixed(1)} kg taxável)`
    });
  }

  // Sort: paid/standard carriers by price ascending, placing Retirada na Loja right after or cleanly ordered
  results.sort((a, b) => {
    if (a.modalidade_tipo === "retirada" && b.modalidade_tipo !== "retirada") return 1;
    if (b.modalidade_tipo === "retirada" && a.modalidade_tipo !== "retirada") return -1;
    return a.valor - b.valor;
  });

  return {
    uf_destino: region.uf,
    regiao_destino: region.regiao,
    peso_real_kg: Number(pesoReal.toFixed(2)),
    peso_cubado_kg: pesoCubado,
    peso_taxavel_kg: Number(pesoTaxavel.toFixed(2)),
    opcoes: results
  };
}
