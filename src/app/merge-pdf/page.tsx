"use client";

import { useState, useCallback, useRef } from "react";
import { PDFDocument } from "pdf-lib";
import { Merge, Download, Plus, X, GripVertical } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";

export default function MergePdfPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [processing, setProcessing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback((fileList: FileList | null) => {
    if (!fileList) return;
    const pdfFiles = Array.from(fileList).filter((f) => f.type === "application/pdf");
    setFiles((prev) => [...prev, ...pdfFiles]);
  }, []);

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const mergePDFs = async () => {
    if (files.length < 2) return;
    setProcessing(true);

    try {
      const mergedPdf = await PDFDocument.create();

      for (const file of files) {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        pages.forEach((page) => mergedPdf.addPage(page));
      }

      const mergedBytes = await mergedPdf.save();
      const blob = new Blob([mergedBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "merged.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Merge Error:", error);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <ToolPageLayout
      title="Merge PDF"
      description="Combine multiple PDF files into one document"
      icon={<Merge className="h-6 w-6" />}
      color="#d946ef"
      children={
        <div className="space-y-4">
          <div className="upload-zone rounded-2xl p-6 text-center">
            <input
              ref={inputRef}
              type="file"
              accept=".pdf"
              multiple
              onChange={(e) => handleFiles(e.target.files)}
              className="hidden"
            />
            <button onClick={() => inputRef.current?.click()} className="w-full">
              <Plus className="mx-auto h-8 w-8 text-muted mb-2" />
              <p className="text-sm font-medium text-foreground">Add PDF files</p>
              <p className="text-xs text-muted mt-1">Select 2 or more PDFs to merge</p>
            </button>
          </div>

          {files.length > 0 && (
            <div className="space-y-2">
              {files.map((file, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl border border-border bg-white p-3 animate-fade-in">
                  <GripVertical className="h-4 w-4 text-muted/50" />
                  <span className="text-sm font-medium text-foreground truncate flex-1">{file.name}</span>
                  <span className="text-xs text-muted">{(file.size / 1024).toFixed(0)} KB</span>
                  <button onClick={() => removeFile(i)} className="p-1 text-muted hover:text-danger">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}

              <button
                onClick={mergePDFs}
                disabled={files.length < 2 || processing}
                className="w-full rounded-xl tool-gradient px-4 py-3 text-sm font-medium text-white disabled:opacity-50 transition-opacity"
              >
                {processing ? "Merging..." : `Merge ${files.length} PDFs`}
              </button>
            </div>
          )}
        </div>
      }
    />
  );
}
