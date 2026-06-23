"use client";

import { useState } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Code, Download } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";

export default function HtmlToPdfPage() {
  const [html, setHtml] = useState("");
  const [processing, setProcessing] = useState(false);

  const convertToPdf = async () => {
    if (!html.trim()) return;
    setProcessing(true);

    try {
      const pdfDoc = await PDFDocument.create();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const fontSize = 10;
      const lineHeight = 14;
      const margin = 40;
      const pageWidth = 612;
      const pageHeight = 792;
      const maxWidth = pageWidth - 2 * margin;

      let page = pdfDoc.addPage([pageWidth, pageHeight]);
      let y = pageHeight - margin;

      const text = html
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();

      const words = text.split(" ");
      let currentLine = "";

      for (const word of words) {
        if (y < margin) {
          page = pdfDoc.addPage([pageWidth, pageHeight]);
          y = pageHeight - margin;
        }

        const testLine = currentLine ? `${currentLine} ${word}` : word;
        const width = font.widthOfTextAtSize(testLine, fontSize);

        if (width > maxWidth && currentLine) {
          page.drawText(currentLine, { x: margin, y, size: fontSize, font, color: rgb(0, 0, 0) });
          y -= lineHeight;
          currentLine = word;
        } else {
          currentLine = testLine;
        }
      }

      if (currentLine) {
        page.drawText(currentLine, { x: margin, y, size: fontSize, font, color: rgb(0, 0, 0) });
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "html.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("HTML to PDF Error:", error);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <ToolPageLayout
      title="HTML to PDF"
      description="Convert HTML code to PDF documents"
      icon={<Code className="h-6 w-6" />}
      color="#6366f1"
      children={
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Paste HTML code</label>
            <textarea
              value={html}
              onChange={(e) => setHtml(e.target.value)}
              placeholder="<h1>Hello World</h1><p>This is a paragraph.</p>"
              className="w-full h-48 rounded-xl border border-border bg-gray-50 p-4 text-sm font-mono resize-none focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <button
            onClick={convertToPdf}
            disabled={!html.trim() || processing}
            className="w-full flex items-center justify-center gap-2 rounded-xl tool-gradient px-4 py-3 text-sm font-medium text-white disabled:opacity-50"
          >
            {processing ? "Converting..." : "Convert to PDF"}
          </button>
        </div>
      }
    />
  );
}
