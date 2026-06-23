"use client";

import { useState, useCallback } from "react";
import { FileText, Copy, Download, Check } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";
import FileUpload from "@/components/tools/FileUpload";

export default function PdfToText() {
  const [result, setResult] = useState("");
  const [processing, setProcessing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFiles = useCallback(async (files: File[]) => {
    if (files.length === 0) return;
    setProcessing(true);
    setResult("");
    setProgress(0);

    try {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

      const file = files[0];
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const totalPages = pdf.numPages;
      let fullText = "";

      for (let i = 1; i <= totalPages; i++) {
        setProgress((i / totalPages) * 100);
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item: any) => item.str).join(" ");
        fullText += `--- Page ${i} ---\n${pageText}\n\n`;
      }

      setResult(fullText);
    } catch (error) {
      console.error("PDF Error:", error);
      setResult("Error processing PDF. Please ensure the file is valid.");
    } finally {
      setProcessing(false);
    }
  }, []);

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadText = () => {
    const blob = new Blob([result], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pdf-text.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolPageLayout
      title="PDF to Text"
      description="Extract text content from PDF documents"
      icon={<FileText className="h-6 w-6" />}
      color="#ef4444"
      children={
        <div className="space-y-4">
          <FileUpload accept=".pdf" onFilesSelect={handleFiles} />
          {processing && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted">Extracting text...</span>
                <span className="text-foreground font-medium">{Math.round(progress)}%</span>
              </div>
              <div className="h-2 rounded-full bg-secondary overflow-hidden">
                <div className="h-full rounded-full tool-gradient progress-bar" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
        </div>
      }
      result={
        result ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-foreground">Extracted Text</h3>
              <span className="text-xs text-muted">{result.length} chars</span>
            </div>
            <textarea
              readOnly
              value={result}
              className="w-full h-64 rounded-xl border border-border bg-gray-50 p-4 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <div className="flex gap-2">
              <button onClick={copyToClipboard} className="flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-secondary">
                {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied!" : "Copy"}
              </button>
              <button onClick={downloadText} className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-hover">
                <Download className="h-4 w-4" />
                Download
              </button>
            </div>
          </div>
        ) : (
          <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
            <FileText className="h-12 w-12 text-muted/30 mb-3" />
            <p className="text-sm text-muted">Upload a PDF to extract text</p>
          </div>
        )
      }
    />
  );
}
