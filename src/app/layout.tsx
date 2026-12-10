import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { CatalogOverridesProvider } from "@/context/CatalogOverridesContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LayoutShell } from "@/components/LayoutShell";
import { SITE_CONFIG } from "@/lib/constants";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: {
    default: `${SITE_CONFIG.nome} | Equipamentos Médicos, Hospitalares e Laboratoriais`,
    template: `%s | ${SITE_CONFIG.nomeCurto}`
  },
  description: `${SITE_CONFIG.slogan} — Vendas e entrega rápida para clínicas, hospitais e laboratórios em todo o Brasil.`,
  keywords: [
    "equipamentos médicos",
    "equipamentos hospitalares",
    "autoclave hospitalar",
    "desfibrilador DEA",
    "incubadora neonatal",
    "suprimentos laboratoriais",
    "Norte Médica",
    "nortemedica"
  ],
  icons: {
    icon: "/images/favicon.png",
    apple: "/images/icon.png"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body
        className={`${inter.className} bg-slate-50 min-h-screen flex flex-col justify-between text-slate-800 antialiased`}
      >
        {/* Google tag (gtag.js) */}
        <Script
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtag/js?id=G-NMQ5ZSDTFH"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'G-NMQ5ZSDTFH');
          `}
        </Script>

        <CatalogOverridesProvider>
          <CartProvider>
            <LayoutShell header={<Header />} footer={<Footer />}>
              {children}
            </LayoutShell>
          </CartProvider>
        </CatalogOverridesProvider>
        <Analytics />
      </body>
    </html>
  );
}
