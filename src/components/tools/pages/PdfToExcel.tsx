"use client";

import { useState, useCallback } from "react";
import { Table } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";
import FileUpload from "@/components/tools/FileUpload";

export default function PdfToExcel() {
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState("");

  const handleFiles = useCallback(async (files: File[]) => {
    if (files.length === 0) return;
    setProcessing(true);
    setStatus("Extracting tables from PDF...");

    try {
      const [{ extractTextFromPdf }, XLSX] = await Promise.all([
        import("@/lib/pdf-utils"),
        import("xlsx"),
      ]);

      const { pages } = await extractTextFromPdf(files[0]);

      setStatus("Creating Excel file...");
      const allData: string[][] = [];
      for (const pageText of pages) {
        const lines = pageText.split("\n").filter((l) => l.trim());
        for (const line of lines) {
          const cells = line.split(/\s{2,}|\t/).filter((c) => c.trim());
          allData.push(cells.length > 0 ? cells : [line]);
        }
        allData.push([]);
      }

      const ws = XLSX.utils.aoa_to_sheet(allData.length > 0 ? allData : [["No tables found"]]);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Extracted Data");
      XLSX.writeFile(wb, "extracted-tables.xlsx");
      setStatus("Done! File downloaded.");
    } catch (error: any) {
      console.error("PDF to Excel Error:", error);
      setStatus("Error: " + (error.message || "Failed to process file."));
    } finally {
      setProcessing(false);
    }
  }, []);

  return (
    <ToolPageLayout
      title="PDF to Excel"
      description="Extract tables from PDF to Excel spreadsheets"
      icon={<Table className="h-6 w-6" />}
      color="#10b981"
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
