"use client";

import { useState, useCallback } from "react";
import { ImageIcon } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";
import FileUpload from "@/components/tools/FileUpload";
import ProgressBar from "@/components/ui/ProgressBar";

export default function JpgToWordPage() {
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFiles = useCallback(async (files: File[]) => {
    if (files.length === 0) return;
    const file = files[0];
    setProcessing(true);
    setProgress(0);
    setStatus("Reading image...");

    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);

    try {
      const { ocrImage } = await import("@/lib/ocr-utils");
      const text = await ocrImage(file, "eng", (p, s) => {
        setProgress(p);
        setStatus(s);
      });

      if (!text.trim()) {
        setStatus("No text found in the image.");
        setProcessing(false);
        return;
      }

      setStatus("Creating Word document...");
      const [{ Document, Packer, Paragraph, TextRun }, fileSaver] = await Promise.all([
        import("docx"),
        import("file-saver"),
      ]);

      const { saveAs } = fileSaver;
      const paragraphs = text.split("\n").map(
        (line) => new Paragraph({ children: [new TextRun(line || " ")] })
      );

      const doc = new Document({ sections: [{ children: paragraphs }] });
      const blob = await Packer.toBlob(doc);
      saveAs(blob, "converted.docx");
      setStatus("Done! File downloaded.");
    } catch (error: any) {
      console.error("JPG to Word Error:", error);
      setStatus("Error: " + (error.message || "Failed to process image."));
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
          {processing && <ProgressBar progress={progress} status={status} />}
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
