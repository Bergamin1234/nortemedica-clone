import { NextRequest, NextResponse } from "next/server";
import { SITE_CONFIG } from "@/lib/constants";
import type { OrderRecord } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.nome_cliente || !body.documento || !body.email || !body.itens?.length) {
      return NextResponse.json(
        { success: false, message: "Preencha todos os campos obrigatórios e adicione itens." },
        { status: 400 }
      );
    }

    const subtotal = body.itens.reduce(
      (sum: number, item: { preco_unitario: number; quantidade: number }) =>
        sum + Number(item.preco_unitario) * Number(item.quantidade),
      0
    );

    const metodo = (body.metodo_pagamento || "PIX") as
      | "PIX"
      | "CARTAO"
      | "BOLETO"
      | "DEPOSITO";
    const pixDiscount =
      metodo === "PIX"
        ? body.desconto_pix_total !== undefined
          ? Math.max(0, Number(body.desconto_pix_total))
          : (subtotal * SITE_CONFIG.descontoPixPercentual) / 100
        : 0;
    const cupomDesconto = Math.max(0, Number(body.desconto_cupom || 0));
    const descontoTotal = Number((pixDiscount + cupomDesconto).toFixed(2));
    const freteValor = Math.max(0, Number(body.frete_valor || 0));
    const taxas = Math.max(0, Number(body.taxas || 0));
    const total = Math.max(0, Number((subtotal - descontoTotal + freteValor + taxas).toFixed(2)));

    const now = new Date();
    const dateStamp = now.toISOString().slice(0, 10).replace(/-/g, "");
    const randomCode = Math.random().toString(36).substring(2, 6).toUpperCase();
    const codigoPedido = `NM-${dateStamp}-${randomCode}`;

    const chavePix = body.chave_pix || "financeiro@nortemedica.com";
    const dadosPagamento: OrderRecord["dados_pagamento"] = {};

    if (metodo === "PIX") {
      dadosPagamento.chave_pix = chavePix;
      const lenChave = String(chavePix.length).padStart(2, "0");
      dadosPagamento.copia_e_cola = `00020126${22 + chavePix.length}0014BR.GOV.BCB.PIX01${lenChave}${chavePix}52040000530398654${total.toFixed(2)}5802BR5925NORTEMEDICA COM E REP LTDA6011PORTO VELHO62070503***6304${randomCode}`;
    } else if (metodo === "DEPOSITO") {
      dadosPagamento.dados_bancarios =
        body.dados_bancarios ||
        "Banco do Brasil (001) | Agência: 0102-3 | Conta Corrente: 112802-7 | Titular: NORTEMEDICA COM E REPR LTDA (CNPJ: 06.253.085/0001-04)";
    } else if (metodo === "CARTAO") {
      const parcelas = Math.max(1, Math.min(24, Number(body.cartao_parcelas || 1)));
      dadosPagamento.parcelas = parcelas;
      dadosPagamento.valor_parcela = Number((total / parcelas).toFixed(2));
    } else if (metodo === "BOLETO") {
      const prazoDias = Math.max(1, Number(body.boleto_prazo_dias || 3));
      const venc = new Date(now.getTime() + prazoDias * 24 * 60 * 60 * 1000);
      dadosPagamento.vencimento = venc.toLocaleDateString("pt-BR");
      const cents = String(Math.round(total * 100)).padStart(10, "0");
      dadosPagamento.linha_digitavel = `00190.00009 01023.112802 70000.000178 7 ${dateStamp}${cents}`;
    }

    const order: OrderRecord = {
      codigo_pedido: codigoPedido,
      tipo_cliente: body.tipo_cliente === "PJ" ? "PJ" : "PF",
      nome_cliente: body.nome_cliente,
      documento: body.documento,
      email: body.email,
      telefone: body.telefone,
      cep: body.cep,
      endereco: body.endereco,
      numero: body.numero,
      complemento: body.complemento || "",
      bairro: body.bairro,
      cidade: body.cidade,
      estado: body.estado,
      subtotal,
      frete_tipo: body.frete_tipo || "Correios PAC",
      frete_valor: freteValor,
      desconto: descontoTotal,
      taxas,
      cupom_codigo: body.cupom_codigo || undefined,
      total,
      metodo_pagamento: metodo,
      status_pagamento: metodo === "CARTAO" ? "Pago" : "Aguardando pagamento",
      status_pedido: metodo === "CARTAO" ? "Aguardando envio" : "Aguardando pagamento",
      prazo_estimado: body.prazo_estimado || undefined,
      observacoes: body.observacoes || "",
      origem_pedido: body.origem_pedido || "loja_online",
      created_at: now.toISOString(),
      dados_pagamento: dadosPagamento,
      itens: body.itens
    };

    return NextResponse.json({ success: true, order });
  } catch {
    return NextResponse.json(
      { success: false, message: "Erro ao processar o pedido." },
      { status: 500 }
    );
  }
}
