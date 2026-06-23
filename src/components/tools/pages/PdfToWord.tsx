"use client";

import { useState, useCallback } from "react";
import { FileOutput, Download } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";
import FileUpload from "@/components/tools/FileUpload";

export default function PdfToWord() {
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState("");

  const handleFiles = useCallback(async (files: File[]) => {
    if (files.length === 0) return;
    setProcessing(true);
    setStatus("Extracting text from PDF...");

    try {
      const [pdfjsLib, docxModule, fileSaver] = await Promise.all([
        import("pdfjs-dist"),
        import("docx"),
        import("file-saver"),
      ]);

      pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

      const { Document, Packer, Paragraph, TextRun } = docxModule;
      const { saveAs } = fileSaver;

      const file = files[0];
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const paragraphs: any[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        setStatus(`Processing page ${i} of ${pdf.numPages}...`);
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();

        let lastY = 0;
        let lineText = "";

        for (const item of textContent.items as any[]) {
          if (lastY !== 0 && Math.abs(item.transform[5] - lastY) > 5) {
            if (lineText.trim()) {
              paragraphs.push(new Paragraph({ children: [new TextRun(lineText.trim())] }));
            }
            lineText = "";
          }
          lineText += item.str + " ";
          lastY = item.transform[5];
        }
        if (lineText.trim()) {
          paragraphs.push(new Paragraph({ children: [new TextRun(lineText.trim())] }));
        }
        paragraphs.push(new Paragraph({ children: [] }));
      }

      setStatus("Creating Word document...");
      const doc = new Document({ sections: [{ children: paragraphs }] });
      const blob = await Packer.toBlob(doc);
      saveAs(blob, "converted.docx");
      setStatus("Done! File downloaded.");
    } catch (error) {
      console.error("PDF to Word Error:", error);
      setStatus("Error processing file.");
    } finally {
      setProcessing(false);
    }
  }, []);

  return (
    <ToolPageLayout
      title="PDF to Word"
      description="Convert PDF documents to editable Word files"
      icon={<FileOutput className="h-6 w-6" />}
      color="#3b82f6"
      children={
        <div className="space-y-4">
          <FileUpload accept=".pdf" onFilesSelect={handleFiles} />
          {processing && (
            <div className="rounded-xl bg-primary/5 border border-primary/20 p-4 text-center">
              <div className="animate-spin mx-auto h-6 w-6 rounded-full border-2 border-primary border-t-transparent mb-2" />
              <p className="text-sm text-primary font-medium">{status}</p>
            </div>
          )}
          {status && !processing && (
            <div className="rounded-xl bg-success/5 border border-success/20 p-4 text-center">
              <p className="text-sm text-success font-medium">{status}</p>
            </div>
          )}
        </div>
      }
    />
  );
}
