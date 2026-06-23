"use client";

import { useState, useCallback } from "react";
import { Globe, Copy, Download, Check } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";
import FileUpload from "@/components/tools/FileUpload";

export default function PdfToHtml() {
  const [result, setResult] = useState("");
  const [processing, setProcessing] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleFiles = useCallback(async (files: File[]) => {
    if (files.length === 0) return;
    setProcessing(true);

    try {
      const { extractTextFromPdf } = await import("@/lib/pdf-utils");
      const { pages } = await extractTextFromPdf(files[0]);

      let html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Converted PDF</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; line-height: 1.6; color: #333; }
  .page { margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #eee; }
  .page:last-child { border-bottom: none; }
  h2 { color: #6366f1; font-size: 18px; margin-bottom: 10px; }
  p { margin: 8px 0; }
</style>
</head>
<body>
`;

      pages.forEach((pageText, i) => {
        html += `<div class="page">\n<h2>Page ${i + 1}</h2>\n`;
        const paragraphs = pageText.split("\n").filter((l) => l.trim());
        for (const para of paragraphs) {
          html += `<p>${para.trim()}</p>\n`;
        }
        html += `</div>\n`;
      });

      html += `</body>\n</html>`;
      setResult(html);
    } catch (error: any) {
      console.error("PDF to HTML Error:", error);
      setResult("Error: " + (error.message || "Failed to convert PDF."));
    } finally {
      setProcessing(false);
    }
  }, []);

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadHtml = () => {
    const blob = new Blob([result], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "converted.html";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolPageLayout
      title="PDF to HTML"
      description="Convert PDF documents to HTML format"
      icon={<Globe className="h-6 w-6" />}
      color="#059669"
      children={
        <div className="space-y-4">
          <FileUpload accept=".pdf" onFilesSelect={handleFiles} />
          {processing && (
            <div className="rounded-xl bg-primary/5 border border-primary/20 p-4 text-center">
              <div className="animate-spin mx-auto h-6 w-6 rounded-full border-2 border-primary border-t-transparent mb-2" />
              <p className="text-sm text-primary font-medium">Converting...</p>
            </div>
          )}
        </div>
      }
      result={
        result ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-foreground">HTML Output</h3>
              <span className="text-xs text-muted">{result.length} chars</span>
            </div>
            <textarea
              readOnly
              value={result}
              className="w-full h-64 rounded-xl border border-border bg-gray-50 p-4 text-xs font-mono resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <div className="flex gap-2">
              <button onClick={copyToClipboard} className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-secondary">
                {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied!" : "Copy HTML"}
              </button>
              <button onClick={downloadHtml} className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-hover">
                <Download className="h-4 w-4" />
                Download HTML
              </button>
            </div>
          </div>
        ) : (
          <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
            <Globe className="h-12 w-12 text-muted/30 mb-3" />
            <p className="text-sm text-muted">Upload a PDF to convert to HTML</p>
          </div>
        )
      }
    />
  );
}
