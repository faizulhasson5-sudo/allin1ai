"use client";

import { Copy, Download, Check } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";

interface ResultActionsProps {
  text?: string;
  filename?: string;
  className?: string;
  onDownload?: () => void;
}

export default function ResultActions({ text, filename = "result", className, onDownload }: ResultActionsProps) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadText = () => {
    if (!text) return;
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={cn("flex gap-2", className)}>
      <button
        onClick={copyToClipboard}
        className="flex items-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
      >
        {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
        {copied ? "Copied!" : "Copy"}
      </button>
      {onDownload ? (
        <button
          onClick={onDownload}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
        >
          <Download className="h-4 w-4" />
          Download
        </button>
      ) : (
        <button
          onClick={downloadText}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
        >
          <Download className="h-4 w-4" />
          Download
        </button>
      )}
    </div>
  );
}
