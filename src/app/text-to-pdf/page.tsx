"use client";

import { useState } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { FileType, Download } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";

export default function TextToPdfPage() {
  const [text, setText] = useState("");
  const [processing, setProcessing] = useState(false);

  const convertToPdf = async () => {
    if (!text.trim()) return;
    setProcessing(true);

    try {
      const pdfDoc = await PDFDocument.create();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const fontSize = 12;
      const lineHeight = 16;
      const margin = 50;
      const pageWidth = 612;
      const pageHeight = 792;
      const maxWidth = pageWidth - 2 * margin;

      let page = pdfDoc.addPage([pageWidth, pageHeight]);
      let y = pageHeight - margin;

      const lines = text.split("\n");

      for (const line of lines) {
        if (y < margin) {
          page = pdfDoc.addPage([pageWidth, pageHeight]);
          y = pageHeight - margin;
        }

        const words = line.split(" ");
        let currentLine = "";

        for (const word of words) {
          const testLine = currentLine ? `${currentLine} ${word}` : word;
          const width = font.widthOfTextAtSize(testLine, fontSize);

          if (width > maxWidth && currentLine) {
            page.drawText(currentLine, { x: margin, y, size: fontSize, font, color: rgb(0, 0, 0) });
            y -= lineHeight;
            currentLine = word;
            if (y < margin) {
              page = pdfDoc.addPage([pageWidth, pageHeight]);
              y = pageHeight - margin;
            }
          } else {
            currentLine = testLine;
          }
        }

        if (currentLine) {
          page.drawText(currentLine, { x: margin, y, size: fontSize, font, color: rgb(0, 0, 0) });
          y -= lineHeight;
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "text.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Text to PDF Error:", error);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <ToolPageLayout
      title="Text to PDF"
      description="Convert plain text to PDF documents"
      icon={<FileType className="h-6 w-6" />}
      color="#a855f7"
      children={
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Enter your text</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type or paste your text here..."
              className="w-full h-48 rounded-xl border border-border bg-white p-4 text-sm resize-none focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <button
            onClick={convertToPdf}
            disabled={!text.trim() || processing}
            className="w-full flex items-center justify-center gap-2 rounded-xl tool-gradient px-4 py-3 text-sm font-medium text-white disabled:opacity-50"
          >
            {processing ? "Converting..." : "Convert to PDF"}
          </button>
        </div>
      }
    />
  );
}
