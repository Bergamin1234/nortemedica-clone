# 🏥 Norte Médica — Plataforma E-Commerce Médico-Hospitalar Nacional (v3.0)

Sistema completo de E-Commerce B2B/B2C para venda de equipamentos, insumos e suprimentos médicos, hospitalares e laboratoriais para **todo o Brasil** (`www.nortemedica.com.br`), desenvolvido em **Next.js 16.4 (App Router) + React 19 + TypeScript + Tailwind CSS**.

## ✨ Principais Evoluções Implementadas

### 1. Vitrine Pública de Alta Conversão (Inspiração Hospicenter)
- **Catálogo Principal Acima da Dobra:** Remoção total do banner antigo, priorizando busca, categorias médicas, ordenação rápida e visualização imediata dos equipamentos.
- **Busca Inteligente:** Pesquisa em tempo real por nome, código SKU, fabricante ou departamento com indicação de estoque.
- **Cards Otimizados & Quick View:** Exibição limpa de estoque, selo configurável de urgência **"Está Acabando!"**, desconto no PIX, parcelamento e modal de *Visualização Rápida*.
- **Página de Produto Médica:** Galeria multi-fotos com **lupa/zoom**, ficha técnica clínica estruturada, simulador nacional de frete por CEP e formulário de **Dúvidas Técnicas** integrado à Linha do Tempo do Admin.
- **Rastreio de Pedidos (`/rastreio`):** Consulta rápida de status e código de rastreamento pelo cliente.

### 2. Motor Completo de Logística, Frete Nacional e Cubagem
- **Modalidades Ativas no Contrato:** `Correios SEDEX`, `Correios PAC` e `Retirada na Loja`.
- **Transportadoras & Gateways Ativáveis no Painel:** Correios (`Carta Registrada`, `Carta Simples`, `SEDEX Hoje`, `SEDEX 12`, `PAC Mini Envios`), `JadLog`, `Melhor Envio`, `Jamef` e `Kangu`.
- **Tabelas Personalizadas & Planilhas CSV:** Cálculo por faixa de CEP, UF, peso real vs. peso cubado ($C \times L \times A / 6000$) e Ad Valorem, com **Importação e Exportação CSV** e **Simulador Administrativo de Frete**.

### 3. Segurança & Novo Painel Administrativo (`/admin`)
- **Bloqueio Real de Rotas (`src/proxy.ts`):** Sessão autenticada via cookie `HttpOnly` assinado com HMAC-SHA256 protegendo `/admin` e `/api/admin/*`.
- **Dashboard Completo (Padrão LojaVirtual):** Seletor global de período, Alertas de Conversão, Gráfico de Movimentações, Linha do Tempo em tempo real, 8 KPIs Informativos, Funil de Vendas, Últimos Visitantes + **Mapa Interativo do Brasil (27 UFs)** com zoom e escala de calor, Status da Loja/SSL, Lista de Tarefas (*Todos | Urgente*) e **Assistente de Marketing Integrado**.
- **Gestão Completa:** CRUD de Produtos (criar, editar, duplicar, ativar/desativar, excluir, múltiplas fotos, peso/dimensões e SEO), Pedidos (7 status + código de rastreio), Clientes PF/PJ, Dúvidas, Cupons, Pagamentos e Modo Manutenção.

## 💻 Executando Localmente no VS Code
```bash
npm install
npm run dev
```
- **Vitrine Pública:** `http://localhost:3000`
- **Painel Administrativo:** `http://localhost:3000/admin`
- **Build de Produção (Vercel):** `npm run build`
