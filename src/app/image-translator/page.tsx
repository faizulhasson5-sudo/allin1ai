"use client";

import { useState, useCallback } from "react";
import { createWorker } from "tesseract.js";
import { Languages, Copy, Download, Check } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";
import FileUpload from "@/components/tools/FileUpload";

const TARGET_LANGUAGES = [
  { code: "eng", name: "English" },
  { code: "spa", name: "Spanish" },
  { code: "fra", name: "French" },
  { code: "deu", name: "German" },
  { code: "ita", name: "Italian" },
  { code: "por", name: "Portuguese" },
  { code: "rus", name: "Russian" },
  { code: "jpn", name: "Japanese" },
  { code: "chi_sim", name: "Chinese" },
  { code: "kor", name: "Korean" },
  { code: "ara", name: "Arabic" },
  { code: "hin", name: "Hindi" },
  { code: "tur", name: "Turkish" },
  { code: "vie", name: "Vietnamese" },
  { code: "tha", name: "Thai" },
];

export default function ImageTranslatorPage() {
  const [extractedText, setExtractedText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [targetLang, setTargetLang] = useState("eng");
  const [preview, setPreview] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleFiles = useCallback(async (files: File[]) => {
    if (files.length === 0) return;
    const file = files[0];
    setProcessing(true);
    setExtractedText("");
    setTranslatedText("");

    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);

    try {
      const worker = await createWorker("eng");
      const { data } = await worker.recognize(file);
      await worker.terminate();
      setExtractedText(data.text);
      setTranslatedText(data.text);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setProcessing(false);
    }
  }, []);

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolPageLayout
      title="Image Translator"
      description="Extract and translate text from images"
      icon={<Languages className="h-6 w-6" />}
      color="#06b6d4"
      children={
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Target Language</label>
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="w-full rounded-xl border border-border bg-white px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {TARGET_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>{lang.name}</option>
              ))}
            </select>
          </div>
          <FileUpload accept="image/*" onFilesSelect={handleFiles} />
          {preview && (
            <div className="rounded-xl border border-border overflow-hidden">
              <img src={preview} alt="Preview" className="w-full max-h-48 object-contain bg-gray-50" />
            </div>
          )}
          {processing && (
            <div className="rounded-xl bg-primary/5 border border-primary/20 p-4 text-center">
              <div className="animate-spin mx-auto h-6 w-6 rounded-full border-2 border-primary border-t-transparent mb-2" />
              <p className="text-sm text-primary font-medium">Extracting text...</p>
            </div>
          )}
          <p className="text-xs text-muted">
            Note: For real-time translation, connect to a translation API. This extracts text from your image.
          </p>
        </div>
      }
      result={
        extractedText ? (
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Extracted Text</h3>
            <textarea
              readOnly
              value={translatedText}
              onChange={(e) => setTranslatedText(e.target.value)}
              className="w-full h-48 rounded-xl border border-border bg-gray-50 p-4 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <div className="flex gap-2">
              <button onClick={copyToClipboard} className="flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-secondary">
                {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
            <Languages className="h-12 w-12 text-muted/30 mb-3" />
            <p className="text-sm text-muted">Upload an image to translate</p>
          </div>
        )
      }
    />
  );
}
