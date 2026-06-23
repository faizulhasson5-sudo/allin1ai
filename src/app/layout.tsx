import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AllInOneAI - Free Online AI Tools | Image to Text, PDF, QR Code",
  description:
    "Free online AI-powered tools: extract text from images (OCR), convert PDF to Word/Excel, generate QR codes, scan barcodes, and more. No registration required. Your files stay private.",
  keywords: [
    "image to text",
    "OCR",
    "PDF converter",
    "QR code generator",
    "text extractor",
    "JPG to Word",
    "PDF to Excel",
    "barcode scanner",
    "free online tools",
  ],
  openGraph: {
    title: "AllInOneAI - Free Online AI Tools",
    description:
      "Extract text from images, convert PDFs, generate QR codes, and more. All tools are free and process files locally.",
    type: "website",
    siteName: "AllInOneAI",
  },
  twitter: {
    card: "summary_large_image",
    title: "AllInOneAI - Free Online AI Tools",
    description:
      "Extract text from images, convert PDFs, generate QR codes, and more. All tools are free and process files locally.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
