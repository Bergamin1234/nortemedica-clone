import { NextRequest, NextResponse } from "next/server";
import { calculateNationalShipping } from "@/lib/shipping/calculator";
import type { ShippingSettings } from "@/lib/types";

export async function GET(request: NextRequest) {
  const cep = (request.nextUrl.searchParams.get("cep") || "").replace(/\D/g, "");
  const subtotal = parseFloat(request.nextUrl.searchParams.get("subtotal") || "0") || 0;
  const pesoKg = parseFloat(request.nextUrl.searchParams.get("peso") || "1") || 1;
  const alturaCm = parseFloat(request.nextUrl.searchParams.get("altura") || "16") || 16;
  const larguraCm = parseFloat(request.nextUrl.searchParams.get("largura") || "22") || 22;
  const comprimentoCm = parseFloat(request.nextUrl.searchParams.get("comprimento") || "28") || 28;

  if (cep.length !== 8) {
    return NextResponse.json(
      { success: false, message: "CEP inválido. Digite os 8 números do CEP." },
      { status: 400 }
    );
  }

  const calc = calculateNationalShipping({
    cepDestino: cep,
    subtotal,
    pesoKg,
    alturaCm,
    larguraCm,
    comprimentoCm
  });

  return NextResponse.json({
    success: true,
    cep,
    ...calc
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const cep = String(body.cep || "").replace(/\D/g, "");

    if (cep.length !== 8) {
      return NextResponse.json(
        { success: false, message: "CEP inválido. Digite os 8 números do CEP." },
        { status: 400 }
      );
    }

    const subtotal = Number(body.subtotal) || 0;
    const pesoKg = Number(body.pesoKg) || 1;
    const alturaCm = Number(body.alturaCm) || 16;
    const larguraCm = Number(body.larguraCm) || 22;
    const comprimentoCm = Number(body.comprimentoCm) || 28;
    const settings = body.settings as ShippingSettings | undefined;

    const calc = calculateNationalShipping({
      cepDestino: cep,
      subtotal,
      pesoKg,
      alturaCm,
      larguraCm,
      comprimentoCm,
      settings
    });

    return NextResponse.json({
      success: true,
      cep,
      ...calc
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Erro ao calcular opções de envio." },
      { status: 500 }
    );
  }
}
