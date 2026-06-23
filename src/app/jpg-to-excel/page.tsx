"use client";

import { useState, useCallback } from "react";
import { createWorker } from "tesseract.js";
import * as XLSX from "xlsx";
import { Grid3x3, Download } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";
import FileUpload from "@/components/tools/FileUpload";

export default function JpgToExcelPage() {
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState("");
  const [preview, setPreview] = useState<string | null>(null);

  const handleFiles = useCallback(async (files: File[]) => {
    if (files.length === 0) return;
    const file = files[0];
    setProcessing(true);
    setStatus("Reading image...");

    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);

    try {
      setStatus("Extracting text from image...");
      const worker = await createWorker("eng");
      const { data } = await worker.recognize(file);
      await worker.terminate();

      setStatus("Creating Excel file...");
      const lines = data.text.split("\n").filter((l) => l.trim());
      const rows = lines.map((line) => {
        const cells = line.split(/\s{2,}|\t/).filter((c) => c.trim());
        return cells.length > 0 ? cells : [line];
      });

      const ws = XLSX.utils.aoa_to_sheet(rows.length > 0 ? rows : [["No data extracted"]]);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Extracted Data");
      XLSX.writeFile(wb, "extracted-data.xlsx");
      setStatus("Done! File downloaded.");
    } catch (error) {
      console.error("JPG to Excel Error:", error);
      setStatus("Error processing image.");
    } finally {
      setProcessing(false);
    }
  }, []);

  return (
    <ToolPageLayout
      title="JPG to Excel"
      description="Extract data from images to Excel spreadsheets"
      icon={<Grid3x3 className="h-6 w-6" />}
      color="#22c55e"
      children={
        <div className="space-y-4">
          <FileUpload accept="image/*" onFilesSelect={handleFiles} />
          {preview && (
            <div className="rounded-xl border border-border overflow-hidden">
              <img src={preview} alt="Preview" className="w-full max-h-48 object-contain bg-gray-50" />
            </div>
          )}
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
