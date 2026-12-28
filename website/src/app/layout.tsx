import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DocGrounded — AI Document Intelligence | Turn documents into trusted business data",
  description:
    "Open-source Document Operations Platform. Transform invoices, receipts, purchase orders, contracts, and resumes into verified, source-grounded JSON with FastAPI, LangGraph, PostgreSQL pgvector, Redis, and Next.js.",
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} scroll-smooth`}>
      <body className="bg-[#FAF4EC] text-[#0B132B] font-sans antialiased selection:bg-[#2563EB]/20 selection:text-[#0B132B]">
        {children}
      </body>
    </html>
  );
}
