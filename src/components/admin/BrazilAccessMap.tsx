"use client";

import React, { useMemo, useState } from "react";
import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";

interface StateNode {
  uf: string;
  nome: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

// Accurate geographic tile-map layout of Brazil's 27 Federative Units
const BRAZIL_STATES: StateNode[] = [
  // Norte
  { uf: "RR", nome: "Roraima", x: 135, y: 18, w: 46, h: 42 },
  { uf: "AP", nome: "Amapá", x: 245, y: 28, w: 44, h: 42 },
  { uf: "AM", nome: "Amazonas", x: 65, y: 64, w: 105, h: 72 },
  { uf: "PA", nome: "Pará", x: 175, y: 68, w: 105, h: 74 },
  { uf: "AC", nome: "Acre", x: 22, y: 126, w: 52, h: 36 },
  { uf: "RO", nome: "Rondônia", x: 80, y: 140, w: 58, h: 46 },
  { uf: "TO", nome: "Tocantins", x: 228, y: 146, w: 48, h: 62 },

  // Nordeste
  { uf: "MA", nome: "Maranhão", x: 284, y: 84, w: 50, h: 58 },
  { uf: "PI", nome: "Piauí", x: 318, y: 115, w: 44, h: 62 },
  { uf: "CE", nome: "Ceará", x: 364, y: 92, w: 46, h: 44 },
  { uf: "RN", nome: "Rio Grande do Norte", x: 412, y: 102, w: 40, h: 28 },
  { uf: "PB", nome: "Paraíba", x: 410, y: 132, w: 42, h: 26 },
  { uf: "PE", nome: "Pernambuco", x: 372, y: 158, w: 76, h: 26 },
  { uf: "AL", nome: "Alagoas", x: 414, y: 186, w: 36, h: 22 },
  { uf: "SE", nome: "Sergipe", x: 396, y: 208, w: 34, h: 24 },
  { uf: "BA", nome: "Bahia", x: 306, y: 182, w: 86, h: 78 },

  // Centro-Oeste
  { uf: "MT", nome: "Mato Grosso", x: 142, y: 152, w: 82, h: 76 },
  { uf: "GO", nome: "Goiás", x: 228, y: 214, w: 68, h: 58 },
  { uf: "DF", nome: "Distrito Federal", x: 268, y: 226, w: 26, h: 20 },
  { uf: "MS", nome: "Mato Grosso do Sul", x: 162, y: 234, w: 68, h: 68 },

  // Sudeste
  { uf: "MG", nome: "Minas Gerais", x: 280, y: 254, w: 84, h: 64 },
  { uf: "ES", nome: "Espírito Santo", x: 366, y: 274, w: 34, h: 36 },
  { uf: "RJ", nome: "Rio de Janeiro", x: 336, y: 318, w: 46, h: 28 },
  { uf: "SP", nome: "São Paulo", x: 234, y: 292, w: 82, h: 54 },

  // Sul
  { uf: "PR", nome: "Paraná", x: 206, y: 336, w: 68, h: 42 },
  { uf: "SC", nome: "Santa Catarina", x: 218, y: 380, w: 60, h: 32 },
  { uf: "RS", nome: "Rio Grande do Sul", x: 196, y: 414, w: 72, h: 52 }
];

function getHeatColor(value: number, max: number): { fill: string; text: string } {
  if (value <= 0 || max <= 0) return { fill: "#e2e8f0", text: "#64748b" };
  const ratio = value / max;
  if (ratio >= 0.7) return { fill: "#0b2545", text: "#ffffff" };
  if (ratio >= 0.4) return { fill: "#1d4ed8", text: "#ffffff" };
  if (ratio >= 0.2) return { fill: "#3b82f6", text: "#ffffff" };
  if (ratio >= 0.08) return { fill: "#93c5fd", text: "#0f172a" };
  return { fill: "#dbeafe", text: "#1e3a8a" };
}

export function BrazilAccessMap({ stateData }: { stateData: Record<string, number> }) {
  const [zoom, setZoom] = useState(1);
  const [selectedUf, setSelectedUf] = useState<string>("RO");

  const { maxVal, totalVal } = useMemo(() => {
    const vals = Object.values(stateData);
    return {
      maxVal: Math.max(1, ...vals),
      totalVal: vals.reduce((a, b) => a + b, 0)
    };
  }, [stateData]);

  const activeState = BRAZIL_STATES.find((s) => s.uf === selectedUf) || BRAZIL_STATES[5];
  const activeCount = stateData[activeState.uf] || 0;
  const activePct = totalVal > 0 ? ((activeCount / totalVal) * 100).toFixed(1) : "0.0";

  return (
    <div className="flex flex-col justify-between h-full space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-xs">
          <span className="text-slate-400 font-semibold">Estado selecionado: </span>
          <strong className="text-blue-950">
            {activeState.nome} ({activeState.uf})
          </strong>
          <span className="ml-2 bg-blue-50 text-blue-900 font-extrabold px-2 py-0.5 rounded-full text-[11px]">
            {activeCount} acessos ({activePct}%)
          </span>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
            aria-label="Reduzir zoom do mapa"
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Restaurar zoom"
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
            aria-label="Aumentar zoom do mapa"
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive SVG Map Viewport */}
      <div className="relative bg-slate-50 border border-slate-200 rounded-2xl overflow-auto h-80 flex items-center justify-center p-2">
        <svg
          viewBox="0 0 475 485"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: "center center",
            transition: "transform 0.2s ease"
          }}
          className="w-full h-full max-w-[380px] select-none"
          role="img"
          aria-label="Mapa de acessos por estado do Brasil"
        >
          {BRAZIL_STATES.map((st) => {
            const count = stateData[st.uf] || 0;
            const { fill, text } = getHeatColor(count, maxVal);
            const isSelected = st.uf === selectedUf;

            return (
              <g
                key={st.uf}
                onClick={() => setSelectedUf(st.uf)}
                onMouseEnter={() => setSelectedUf(st.uf)}
                className="cursor-pointer transition-opacity hover:opacity-90"
              >
                <rect
                  x={st.x}
                  y={st.y}
                  width={st.w}
                  height={st.h}
                  rx={8}
                  fill={fill}
                  stroke={isSelected ? "#10b981" : "#ffffff"}
                  strokeWidth={isSelected ? 3 : 1.5}
                />
                <text
                  x={st.x + st.w / 2}
                  y={st.y + st.h / 2 - (st.h >= 34 ? 3 : -3)}
                  textAnchor="middle"
                  fill={text}
                  fontSize="10"
                  fontWeight="800"
                >
                  {st.uf}
                </text>
                {st.h >= 34 && (
                  <text
                    x={st.x + st.w / 2}
                    y={st.y + st.h / 2 + 10}
                    textAnchor="middle"
                    fill={text}
                    fontSize="8.5"
                    fontWeight="600"
                    opacity={0.9}
                  >
                    {count}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Heatmap Scale Legend */}
      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
        <span>Nenhum acesso</span>
        <div className="flex items-center gap-1">
          <span className="w-5 h-2.5 rounded-xs bg-[#e2e8f0] inline-block" />
          <span className="w-5 h-2.5 rounded-xs bg-[#dbeafe] inline-block" />
          <span className="w-5 h-2.5 rounded-xs bg-[#93c5fd] inline-block" />
          <span className="w-5 h-2.5 rounded-xs bg-[#3b82f6] inline-block" />
          <span className="w-5 h-2.5 rounded-xs bg-[#1d4ed8] inline-block" />
          <span className="w-5 h-2.5 rounded-xs bg-[#0b2545] inline-block" />
        </div>
        <span className="font-bold text-blue-950">Mais acessos ({maxVal})</span>
      </div>
    </div>
  );
}
