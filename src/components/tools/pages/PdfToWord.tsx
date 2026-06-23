"use client";

import { useState, useCallback } from "react";
import { FileOutput } from "lucide-react";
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
      const [{ extractTextFromPdf }, docxModule, fileSaver] = await Promise.all([
        import("@/lib/pdf-utils"),
        import("docx"),
        import("file-saver"),
      ]);

      const { Document, Packer, Paragraph, TextRun } = docxModule;
      const { saveAs } = fileSaver;

      const { text } = await extractTextFromPdf(files[0]);

      if (!text.trim()) {
        setStatus("No text found in the PDF.");
        setProcessing(false);
        return;
      }

      setStatus("Creating Word document...");
      const paragraphs = text.split("\n").filter((l) => l.trim()).map(
        (line) => new Paragraph({ children: [new TextRun(line)] })
      );

      const doc = new Document({ sections: [{ children: paragraphs }] });
      const blob = await Packer.toBlob(doc);
      saveAs(blob, "converted.docx");
      setStatus("Done! File downloaded.");
    } catch (error: any) {
      console.error("PDF to Word Error:", error);
      setStatus("Error: " + (error.message || "Failed to process file."));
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
