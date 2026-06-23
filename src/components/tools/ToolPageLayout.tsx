"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/cn";

interface ToolPageLayoutProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  children: React.ReactNode;
  result?: React.ReactNode;
}

export default function ToolPageLayout({
  title,
  description,
  icon,
  color,
  children,
  result,
}: ToolPageLayoutProps) {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/#tools"
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          All Tools
        </Link>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-2xl text-white"
              style={{ backgroundColor: color }}
            >
              {icon}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">{title}</h1>
              <p className="text-sm text-muted">{description}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card-shadow rounded-2xl border border-border bg-white p-6">
            {children}
          </div>
          {result && (
            <div className="card-shadow rounded-2xl border border-border bg-white p-6">
              {result}
            </div>
          )}
        </div>

        <div className="mt-8 rounded-2xl border border-border bg-white p-6 card-shadow">
          <h2 className="text-lg font-semibold text-foreground mb-3">How to use {title}</h2>
          <ol className="space-y-2 text-sm text-muted list-decimal list-inside">
            <li>Upload your file by dragging and dropping or clicking the upload area</li>
            <li>Wait for the processing to complete</li>
            <li>Download or copy your converted result</li>
          </ol>
          <p className="mt-4 text-xs text-muted">
            Your files are processed locally in your browser and are never uploaded to any server. 
            Your privacy is fully protected.
          </p>
        </div>
      </div>
    </div>
  );
}
