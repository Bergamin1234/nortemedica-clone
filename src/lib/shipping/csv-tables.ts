import type { CustomFreightRule } from "@/lib/types";

export const CSV_FREIGHT_HEADER =
  "transportadora,uf,cep_inicio,cep_fim,peso_min_kg,peso_max_kg,valor_fixo,adicional_por_kg,ad_valorem_pct,prazo_dias_uteis,ativo";

export function exportFreightRulesToCsv(rules: CustomFreightRule[]): string {
  const rows = rules.map((r) => {
    const safeName = r.transportadora.includes(",")
      ? `"${r.transportadora.replace(/"/g, '""')}"`
      : r.transportadora;
    const safeUf = r.uf.includes(",") ? `"${r.uf}"` : r.uf;
    return [
      safeName,
      safeUf,
      r.cep_inicio.replace(/\D/g, "").padStart(8, "0"),
      r.cep_fim.replace(/\D/g, "").padEnd(8, "9"),
      r.peso_min_kg,
      r.peso_max_kg,
      r.valor_fixo.toFixed(2),
      r.adicional_por_kg.toFixed(2),
      r.ad_valorem_pct.toFixed(2),
      r.prazo_dias_uteis,
      r.ativo ? "1" : "0"
    ].join(",");
  });

  return [CSV_FREIGHT_HEADER, ...rows].join("\n");
}

function splitCsvLine(line: string): string[] {
  const cols: string[] = [];
  let current = "";
  let inQuotes = false;

  // Support both comma and semicolon (Brazilian Excel default!)
  const delimiter = !line.includes(",") && line.includes(";") ? ";" : ",";

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cols.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cols.push(current.trim());
  return cols;
}

export function parseFreightRulesFromCsv(csvContent: string): {
  rules: CustomFreightRule[];
  errors: string[];
} {
  const lines = csvContent
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) {
    return { rules: [], errors: ["O arquivo CSV está vazio."] };
  }

  const rules: CustomFreightRule[] = [];
  const errors: string[] = [];

  const startIndex = lines[0].toLowerCase().includes("transportadora") ? 1 : 0;

  for (let i = startIndex; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    if (cols.length < 10) {
      errors.push(`Linha ${i + 1}: número insuficiente de colunas (${cols.length}/10).`);
      continue;
    }

    const [
      transportadora,
      uf,
      cepInicio,
      cepFim,
      pesoMinStr,
      pesoMaxStr,
      valorFixoStr,
      adicionalKgStr,
      adValoremStr,
      prazoStr,
      ativoStr
    ] = cols;

    const parseNum = (s: string, fallback = 0) => {
      const n = parseFloat(String(s || "").replace(",", "."));
      return Number.isFinite(n) ? n : fallback;
    };

    if (!transportadora) {
      errors.push(`Linha ${i + 1}: nome da transportadora obrigatório.`);
      continue;
    }

    rules.push({
      id: `csv_${Date.now()}_${i}`,
      transportadora,
      uf: (uf || "TODOS").toUpperCase(),
      cep_inicio: (cepInicio || "00000000").replace(/\D/g, "").padStart(8, "0").slice(0, 8),
      cep_fim: (cepFim || "99999999").replace(/\D/g, "").padEnd(8, "9").slice(0, 8),
      peso_min_kg: Math.max(0, parseNum(pesoMinStr, 0)),
      peso_max_kg: Math.max(0.1, parseNum(pesoMaxStr, 1000)),
      valor_fixo: Math.max(0, parseNum(valorFixoStr, 50)),
      adicional_por_kg: Math.max(0, parseNum(adicionalKgStr, 0)),
      ad_valorem_pct: Math.max(0, parseNum(adValoremStr, 0)),
      prazo_dias_uteis: Math.max(1, Math.round(parseNum(prazoStr, 5))),
      fator_cubagem: 6000,
      ativo: ativoStr === undefined || ativoStr === "" ? true : ativoStr !== "0" && ativoStr.toLowerCase() !== "false"
    });
  }

  return { rules, errors };
}

export function getSampleFreightCsvTemplate(): string {
  return [
    CSV_FREIGHT_HEADER,
    "TransNorte Carga Médica,RO,76800000,76999999,0,500,45.00,1.50,0.30,2,1",
    '"Expresso Hospitalar Brasil","SP,RJ,MG,PR",01000000,87999999,15,800,145.00,3.10,0.50,6,1',
    "Carga Pesada UTI Nacional,TODOS,01000000,99999999,30.01,1500,175.00,3.50,0.60,8,1"
  ].join("\n");
}
