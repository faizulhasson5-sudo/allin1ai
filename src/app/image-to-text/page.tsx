"use client";

import { useState, useCallback } from "react";
import { createWorker, OEM } from "tesseract.js";
import { ScanText, Copy, Download, Check } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";
import FileUpload from "@/components/tools/FileUpload";
import ProgressBar from "@/components/ui/ProgressBar";

const LANGUAGES = [
  { code: "eng", name: "English" },
  { code: "spa", name: "Spanish" },
  { code: "fra", name: "French" },
  { code: "deu", name: "German" },
  { code: "ita", name: "Italian" },
  { code: "por", name: "Portuguese" },
  { code: "rus", name: "Russian" },
  { code: "jpn", name: "Japanese" },
  { code: "chi_sim", name: "Chinese (Simplified)" },
  { code: "chi_tra", name: "Chinese (Traditional)" },
  { code: "kor", name: "Korean" },
  { code: "ara", name: "Arabic" },
  { code: "hin", name: "Hindi" },
  { code: "nld", name: "Dutch" },
  { code: "swe", name: "Swedish" },
  { code: "pol", name: "Polish" },
  { code: "tur", name: "Turkish" },
  { code: "tha", name: "Thai" },
  { code: "vie", name: "Vietnamese" },
  { code: "ind", name: "Indonesian" },
];

export default function ImageToTextPage() {
  const [result, setResult] = useState("");
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [processing, setProcessing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [language, setLanguage] = useState("eng");
  const [preview, setPreview] = useState<string | null>(null);

  const handleFiles = useCallback(async (files: File[]) => {
    if (files.length === 0) return;
    const file = files[0];

    setProcessing(true);
    setProgress(0);
    setStatus("Initializing OCR engine...");
    setResult("");

    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);

    try {
      const worker = await createWorker(language, OEM.LSTM_ONLY, {
        logger: (m: any) => {
          if (m.status === "recognizing text") {
            setProgress((m.progress || 0) * 100);
            setStatus("Recognizing text...");
          } else if (m.status === "loading language traineddata") {
            setProgress((m.progress || 0) * 50);
            setStatus("Loading language data...");
          } else if (m.status === "initializing api") {
            setProgress(55);
            setStatus("Initializing OCR API...");
          }
        },
      });

      const { data } = await worker.recognize(file);
      setResult(data.text);
      setProgress(100);
      setStatus("Done!");
      await worker.terminate();
    } catch (error: any) {
      console.error("OCR Error:", error);
      setStatus("Error processing image. " + (error.message || "Please try again."));
    } finally {
      setProcessing(false);
    }
  }, [language]);

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadText = () => {
    const blob = new Blob([result], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "extracted-text.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolPageLayout
      title="Image to Text"
      description="Extract text from images using AI-powered OCR"
      icon={<ScanText className="h-6 w-6" />}
      color="#6366f1"
      children={
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full rounded-xl border border-border bg-white px-4 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>

          <FileUpload
            accept="image/*"
            onFilesSelect={handleFiles}
          />

          {preview && (
            <div className="rounded-xl border border-border overflow-hidden">
              <img src={preview} alt="Preview" className="w-full max-h-60 object-contain bg-gray-50" />
            </div>
          )}

          {processing && <ProgressBar progress={progress} status={status} />}
        </div>
      }
      result={
        result ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-foreground">Extracted Text</h3>
              <span className="text-xs text-muted">{result.length} characters</span>
            </div>
            <textarea
              readOnly
              value={result}
              className="w-full h-64 rounded-xl border border-border bg-gray-50 p-4 text-sm text-foreground font-mono resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <div className="flex gap-2">
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
              >
                {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied!" : "Copy"}
              </button>
              <button
                onClick={downloadText}
                className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
              >
                <Download className="h-4 w-4" />
                Download
              </button>
            </div>
          </div>
        ) : (
          <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
            <ScanText className="h-12 w-12 text-muted/30 mb-3" />
            <p className="text-sm text-muted">Upload an image to extract text</p>
            <p className="text-xs text-muted/70 mt-1">Supports JPG, PNG, GIF, BMP, WebP</p>
          </div>
        )
      }
    />
  );
}
