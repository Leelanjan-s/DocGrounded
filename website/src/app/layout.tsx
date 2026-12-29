import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata: Metadata = {
  title:
    "DocGrounded — AI Document Intelligence | Turn documents into trusted business data",
  description:
    "Open-source Document Operations Platform. Transform invoices, receipts, purchase orders, contracts, and resumes into verified, source-grounded JSON with FastAPI, LangGraph, PostgreSQL pgvector, Redis, and Next.js.",
  icons: {
    icon: `${BASE_PATH}/logo.png`,
    apple: `${BASE_PATH}/logo.png`,
  },
  keywords: [
    "AI Document Intelligence",
    "DocGrounded",
    "open-source invoice OCR",
    "PDF to JSON",
    "LangGraph",
    "pgvector",
    "document extraction",
    "human-in-the-loop review",
  ],
  openGraph: {
    title: "DocGrounded — Turn documents into trusted business data.",
    description:
      "Self-hosted, Apache-2.0 Document Operations Platform with OCR, pgvector evidence retrieval, source-quote validation, deterministic confidence routing, and human review.",
    type: "website",
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('docgrounded-theme');document.documentElement.setAttribute('data-theme',t==='dark'?'dark':'light');}catch(e){document.documentElement.setAttribute('data-theme','light');}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="font-sans antialiased selection:bg-[#2563EB]/20">
        {children}
      </body>
    </html>
  );
}
