"use client";

import { useState, useCallback } from "react";
import { createWorker } from "tesseract.js";
import { Layers, FileDown, Copy, Check, X } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";
import ProgressBar from "@/components/ui/ProgressBar";

interface ProcessedFile {
  name: string;
  text: string;
  status: "pending" | "processing" | "done" | "error";
}

export default function BulkImageToTextPage() {
  const [files, setFiles] = useState<ProcessedFile[]>([]);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [copied, setCopied] = useState(false);

  const handleFiles = useCallback((fileList: FileList | null) => {
    if (!fileList) return;
    const newFiles: ProcessedFile[] = Array.from(fileList).slice(0, 1000).map((f) => ({
      name: f.name,
      text: "",
      status: "pending" as const,
    }));
    setFiles(newFiles);
  }, []);

  const processAll = async () => {
    if (files.length === 0) return;
    setProcessing(true);

    const fileInput = document.querySelector<HTMLInputElement>('input[type="file"]');
    if (!fileInput?.files) return;

    const allFiles = Array.from(fileInput.files).slice(0, 1000);
    let processed = 0;

    try {
      const worker = await createWorker("eng");

      for (let i = 0; i < allFiles.length; i++) {
        setFiles((prev) =>
          prev.map((f, idx) => (idx === i ? { ...f, status: "processing" } : f))
        );
        setStatus(`Processing ${i + 1} of ${allFiles.length}...`);
        setProgress(((i + 1) / allFiles.length) * 100);

        try {
          const { data } = await worker.recognize(allFiles[i]);
          setFiles((prev) =>
            prev.map((f, idx) =>
              idx === i ? { ...f, text: data.text, status: "done" } : f
            )
          );
          processed++;
        } catch {
          setFiles((prev) =>
            prev.map((f, idx) => (idx === i ? { ...f, status: "error" } : f))
          );
        }
      }

      await worker.terminate();
      setStatus(`Done! Processed ${processed} files.`);
    } catch (error) {
      console.error("Bulk OCR Error:", error);
    } finally {
      setProcessing(false);
    }
  };

  const allText = files
    .filter((f) => f.status === "done")
    .map((f) => `--- ${f.name} ---\n${f.text}`)
    .join("\n\n");

  const copyAll = async () => {
    await navigator.clipboard.writeText(allText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadAll = () => {
    const blob = new Blob([allText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bulk-extracted-text.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolPageLayout
      title="Batch Image to Text"
      description="Extract text from multiple images at once"
      icon={<Layers className="h-6 w-6" />}
      color="#8b5cf6"
      children={
        <div className="space-y-4">
          <div className="upload-zone rounded-2xl p-8 text-center">
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => handleFiles(e.target.files)}
              className="hidden"
              id="bulk-upload"
            />
            <label htmlFor="bulk-upload" className="cursor-pointer">
              <Layers className="mx-auto h-10 w-10 text-muted mb-3" />
              <p className="text-sm font-medium text-foreground">Select multiple images</p>
              <p className="text-xs text-muted mt-1">Up to 1000 images at once</p>
            </label>
          </div>

          {files.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">{files.length} files selected</span>
                <button
                  onClick={() => setFiles([])}
                  className="text-sm text-muted hover:text-danger"
                >
                  Clear
                </button>
              </div>

              {processing && <ProgressBar progress={progress} status={status} />}

              <div className="max-h-48 overflow-y-auto space-y-1">
                {files.map((file, i) => (
                  <div key={i} className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-1.5 text-xs">
                    <span className="truncate flex-1">{file.name}</span>
                    <span className={`font-medium ${
                      file.status === "done" ? "text-success" :
                      file.status === "processing" ? "text-primary" :
                      file.status === "error" ? "text-danger" : "text-muted"
                    }`}>
                      {file.status === "done" ? "✓" : file.status === "processing" ? "..." : file.status === "error" ? "✕" : "—"}
                    </span>
                  </div>
                ))}
              </div>

              <button
                onClick={processAll}
                disabled={processing}
                className="w-full rounded-xl tool-gradient px-4 py-3 text-sm font-medium text-white disabled:opacity-50 transition-opacity"
              >
                {processing ? "Processing..." : "Process All"}
              </button>
            </div>
          )}
        </div>
      }
      result={
        allText ? (
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Combined Result</h3>
            <textarea
              readOnly
              value={allText}
              className="w-full h-64 rounded-xl border border-border bg-gray-50 p-4 text-sm font-mono resize-none focus:outline-none"
            />
            <div className="flex gap-2">
              <button
                onClick={copyAll}
                className="flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-secondary"
              >
                {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied!" : "Copy All"}
              </button>
              <button
                onClick={downloadAll}
                className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-hover"
              >
                <FileDown className="h-4 w-4" />
                Download All
              </button>
            </div>
          </div>
        ) : (
          <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
            <Layers className="h-12 w-12 text-muted/30 mb-3" />
            <p className="text-sm text-muted">Upload images to extract text in bulk</p>
          </div>
        )
      }
    />
  );
}
