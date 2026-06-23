"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ScanText, FileText, FileOutput, Table, ImageIcon, Grid3x3,
  Languages, ScanLine, QrCode, Barcode, FileImage, FileType,
  AlignLeft, FileDown, Merge, SunMoon, Code, Globe, Layers,
  ArrowRight, Zap, Shield, Globe2, Sparkles,
} from "lucide-react";
import { tools, categories, type Tool } from "@/lib/tools-data";

const iconMap: Record<string, React.ReactNode> = {
  ScanText: <ScanText className="h-6 w-6" />,
  FileText: <FileText className="h-6 w-6" />,
  FileOutput: <FileOutput className="h-6 w-6" />,
  Table: <Table className="h-6 w-6" />,
  ImageIcon: <ImageIcon className="h-6 w-6" />,
  Grid3x3: <Grid3x3 className="h-6 w-6" />,
  Languages: <Languages className="h-6 w-6" />,
  ScanLine: <ScanLine className="h-6 w-6" />,
  QrCode: <QrCode className="h-6 w-6" />,
  Barcode: <Barcode className="h-6 w-6" />,
  FileImage: <FileImage className="h-6 w-6" />,
  FileType: <FileType className="h-6 w-6" />,
  AlignLeft: <AlignLeft className="h-6 w-6" />,
  FileDown: <FileDown className="h-6 w-6" />,
  Merge: <Merge className="h-6 w-6" />,
  SunMoon: <SunMoon className="h-6 w-6" />,
  Code: <Code className="h-6 w-6" />,
  Globe: <Globe className="h-6 w-6" />,
  Layers: <Layers className="h-6 w-6" />,
};

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("all");

  const filteredTools =
    activeCategory === "all"
      ? tools
      : tools.filter((t) => t.category === activeCategory);

  return (
    <div className="bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 tool-gradient opacity-5" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6">
              <Sparkles className="h-4 w-4" />
              Free Online AI Tools
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
              All-in-One{" "}
              <span className="tool-gradient-text">AI Tool Suite</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted">
              Extract text from images, convert PDFs, generate QR codes, scan barcodes, 
              and 15+ more tools. All free, all private, no signup required.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/#tools"
                className="inline-flex items-center gap-2 rounded-xl tool-gradient px-6 py-3 text-sm font-semibold text-white transition-all hover:opacity-90 hover:scale-[1.02]"
              >
                Explore All Tools
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/image-to-text"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-6 py-3 text-sm font-semibold text-foreground transition-all hover:bg-secondary"
              >
                Start with OCR
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Strip */}
      <section className="border-y border-border bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { icon: <Zap className="h-5 w-5 text-primary" />, text: "Lightning Fast" },
              { icon: <Shield className="h-5 w-5 text-success" />, text: "100% Private" },
              { icon: <Globe2 className="h-5 w-5 text-accent" />, text: "20+ Languages" },
              { icon: <Sparkles className="h-5 w-5 text-warning" />, text: "No Signup Needed" },
            ].map((f) => (
              <div key={f.text} className="flex items-center justify-center gap-2 text-sm font-medium text-foreground">
                {f.icon}
                {f.text}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tools Grid */}
      <section id="tools" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-foreground">All Tools</h2>
          <p className="mt-2 text-muted">Choose a tool to get started</p>
        </div>

        {/* Category Filter */}
        <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                activeCategory === cat.id
                  ? "bg-primary text-white shadow-md"
                  : "bg-white text-muted border border-border hover:bg-secondary"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Tool Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredTools.map((tool) => (
            <Link
              key={tool.id}
              href={`/${tool.slug}`}
              className="group card-shadow rounded-2xl border border-border bg-white p-5 transition-all hover:card-shadow-lg hover:border-primary/30 hover:-translate-y-0.5"
            >
              <div className="flex items-start gap-4">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white transition-transform group-hover:scale-110"
                  style={{ backgroundColor: tool.color }}
                >
                  {iconMap[tool.icon]}
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                    {tool.name}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted line-clamp-2">
                    {tool.description}
                  </p>
                </div>
              </div>
              {tool.popular && (
                <div className="mt-3 inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                  Popular
                </div>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t border-border bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground">How It Works</h2>
            <p className="mt-2 text-muted">Simple, fast, and private</p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                step: "1",
                title: "Upload",
                desc: "Drag & drop or click to upload your image, PDF, or file",
                color: "#6366f1",
              },
              {
                step: "2",
                title: "Process",
                desc: "Our AI processes your file instantly in your browser",
                color: "#06b6d4",
              },
              {
                step: "3",
                title: "Download",
                desc: "Copy the result or download it as a file",
                color: "#10b981",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div
                  className="mx-auto flex h-12 w-12 items-center justify-center rounded-full text-white text-lg font-bold"
                  style={{ backgroundColor: item.color }}
                >
                  {item.step}
                </div>
                <h3 className="mt-4 text-lg font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm text-muted">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Privacy Banner */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-2xl tool-gradient p-8 text-center text-white">
            <Shield className="mx-auto h-10 w-10 mb-4 opacity-90" />
            <h2 className="text-2xl font-bold">Your Privacy Matters</h2>
            <p className="mt-3 mx-auto max-w-xl text-sm leading-relaxed opacity-90">
              All file processing happens locally in your browser. No files are uploaded to any server. 
              Your data stays completely private and secure.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
