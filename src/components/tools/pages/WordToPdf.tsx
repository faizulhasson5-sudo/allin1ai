"use client";

import { useState, useCallback } from "react";
import { FileDown } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";
import FileUpload from "@/components/tools/FileUpload";

export default function WordToPdf() {
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState("");

  const handleFiles = useCallback(async (files: File[]) => {
    if (files.length === 0) return;
    const file = files[0];
    setProcessing(true);
    setStatus("Reading Word document...");

    try {
      const [mammoth, pdfLib] = await Promise.all([
        import("mammoth"),
        import("pdf-lib"),
      ]);

      const { PDFDocument, StandardFonts, rgb } = pdfLib;

      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      const text = result.value;

      if (!text.trim()) {
        setStatus("No text found in the document.");
        setProcessing(false);
        return;
      }

      setStatus("Creating PDF...");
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
      a.download = "converted.pdf";
      a.click();
      URL.revokeObjectURL(url);
      setStatus("Done! File downloaded.");
    } catch (error: any) {
      console.error("Word to PDF Error:", error);
      setStatus("Error: " + (error.message || "Failed to process file."));
    } finally {
      setProcessing(false);
    }
  }, []);

  return (
    <ToolPageLayout
      title="Word to PDF"
      description="Convert Word documents to PDF format"
      icon={<FileDown className="h-6 w-6" />}
      color="#0ea5e9"
      children={
        <div className="space-y-4">
          <FileUpload accept=".doc,.docx" onFilesSelect={handleFiles} />
          {processing && (
            <div className="rounded-xl bg-primary/5 border border-primary/20 p-4 text-center">
              <div className="animate-spin mx-auto h-6 w-6 rounded-full border-2 border-primary border-t-transparent mb-2" />
              <p className="text-sm text-primary font-medium">{status}</p>
            </div>
          )}
          {status && !processing && (
            <div className={`rounded-xl p-4 text-center ${
              status.startsWith("Done") ? "bg-success/5 border border-success/20" : 
              status.startsWith("Error") ? "bg-danger/5 border border-danger/20" : 
              "bg-primary/5 border border-primary/20"
            }`}>
              <p className={`text-sm font-medium ${
                status.startsWith("Done") ? "text-success" : 
                status.startsWith("Error") ? "text-danger" : "text-primary"
              }`}>{status}</p>
            </div>
          )}
        </div>
      }
    />
  );
}
