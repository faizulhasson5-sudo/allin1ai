"use client";

import { useState, useCallback } from "react";
import { createWorker } from "tesseract.js";
import { Document, Packer, Paragraph, TextRun } from "docx";
import { saveAs } from "file-saver";
import { ImageIcon, Download } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";
import FileUpload from "@/components/tools/FileUpload";

export default function JpgToWordPage() {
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

      if (!data.text.trim()) {
        setStatus("No text found in the image.");
        setProcessing(false);
        return;
      }

      setStatus("Creating Word document...");
      const paragraphs = data.text.split("\n").map(
        (line) => new Paragraph({ children: [new TextRun(line)] })
      );

      const doc = new Document({ sections: [{ children: paragraphs }] });
      const blob = await Packer.toBlob(doc);
      saveAs(blob, "converted.docx");
      setStatus("Done! File downloaded.");
    } catch (error) {
      console.error("JPG to Word Error:", error);
      setStatus("Error processing image.");
    } finally {
      setProcessing(false);
    }
  }, []);

  return (
    <ToolPageLayout
      title="JPG to Word"
      description="Convert JPG images to editable Word documents"
      icon={<ImageIcon className="h-6 w-6" />}
      color="#f59e0b"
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
