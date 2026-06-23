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
      const [pdfjsLib, XLSX] = await Promise.all([
        import("pdfjs-dist"),
        import("xlsx"),
      ]);

      pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

      const file = files[0];
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const allData: string[][] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        setStatus(`Processing page ${i} of ${pdf.numPages}...`);
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();

        let lastY = 0;
        const rows: string[] = [];

        for (const item of textContent.items as any[]) {
          if (lastY !== 0 && Math.abs(item.transform[5] - lastY) > 5) {
            if (rows.length > 0) allData.push([...rows]);
            rows.length = 0;
          }
          rows.push(item.str);
          lastY = item.transform[5];
        }
        if (rows.length > 0) allData.push([...rows]);
      }

      setStatus("Creating Excel file...");
      const ws = XLSX.utils.aoa_to_sheet(allData.length > 0 ? allData : [["No tables found"]]);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Extracted Data");
      XLSX.writeFile(wb, "extracted-tables.xlsx");
      setStatus("Done! File downloaded.");
    } catch (error) {
      console.error("PDF to Excel Error:", error);
      setStatus("Error processing file.");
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
            <div className="rounded-xl bg-success/5 border border-success/20 p-4 text-center">
              <p className="text-sm text-success font-medium">{status}</p>
            </div>
          )}
        </div>
      }
    />
  );
}
