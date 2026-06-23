"use client";

import { useState, useCallback } from "react";
import { Languages, Copy, Check, ArrowRight } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";
import FileUpload from "@/components/tools/FileUpload";
import ProgressBar from "@/components/ui/ProgressBar";

const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "it", name: "Italian" },
  { code: "pt", name: "Portuguese" },
  { code: "ru", name: "Russian" },
  { code: "ja", name: "Japanese" },
  { code: "zh", name: "Chinese" },
  { code: "ko", name: "Korean" },
  { code: "ar", name: "Arabic" },
  { code: "hi", name: "Hindi" },
  { code: "tr", name: "Turkish" },
  { code: "vi", name: "Vietnamese" },
  { code: "th", name: "Thai" },
  { code: "nl", name: "Dutch" },
  { code: "pl", name: "Polish" },
  { code: "sv", name: "Swedish" },
];

async function translateText(text: string, targetLang: string): Promise<string> {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${targetLang}`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.responseStatus === 200 && data.responseData?.translatedText) {
    return data.responseData.translatedText;
  }
  throw new Error(data.responseDetails || "Translation failed");
}

export default function ImageTranslatorPage() {
  const [originalText, setOriginalText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [targetLang, setTargetLang] = useState("es");
  const [preview, setPreview] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFiles = useCallback(async (files: File[]) => {
    if (files.length === 0) return;
    const file = files[0];
    setProcessing(true);
    setOriginalText("");
    setTranslatedText("");
    setProgress(0);

    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);

    try {
      const { ocrImage } = await import("@/lib/ocr-utils");
      const text = await ocrImage(file, "eng", (p) => setProgress(p));
      setOriginalText(text);

      if (text.trim()) {
        setTranslating(true);
        try {
          const translated = await translateText(text, targetLang);
          setTranslatedText(translated);
        } catch {
          setTranslatedText(text + "\n\n[Translation failed - showing original text]");
        }
        setTranslating(false);
      }
    } catch (error: any) {
      console.error("Error:", error);
    } finally {
      setProcessing(false);
    }
  }, [targetLang]);

  const handleTranslate = async () => {
    if (!originalText.trim()) return;
    setTranslating(true);
    try {
      const translated = await translateText(originalText, targetLang);
      setTranslatedText(translated);
    } catch {
      setTranslatedText(originalText + "\n\n[Translation failed]");
    }
    setTranslating(false);
  };

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(translatedText || originalText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolPageLayout
      title="Image Translator"
      description="Extract text from images and translate to any language"
      icon={<Languages className="h-6 w-6" />}
      color="#06b6d4"
      children={
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Translate to</label>
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="w-full rounded-xl border border-border bg-white px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {LANGUAGES.map((lang) => (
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
          {processing && <ProgressBar progress={progress} status="Extracting text from image..." />}
          {translating && (
            <div className="rounded-xl bg-accent/5 border border-accent/20 p-4 text-center">
              <div className="animate-spin mx-auto h-6 w-6 rounded-full border-2 border-accent border-t-transparent mb-2" />
              <p className="text-sm text-accent font-medium">Translating...</p>
            </div>
          )}
          {!processing && originalText && !translating && (
            <button
              onClick={handleTranslate}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-medium text-white hover:opacity-90"
            >
              Re-translate with different language
            </button>
          )}
        </div>
      }
      result={
        originalText ? (
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                Original Text
                <span className="text-xs font-normal text-muted">({originalText.length} chars)</span>
              </h3>
              <textarea
                readOnly
                value={originalText}
                className="w-full h-32 rounded-xl border border-border bg-gray-50 p-4 text-sm font-mono resize-none focus:outline-none"
              />
            </div>
            {translatedText && (
              <div>
                <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                  <ArrowRight className="h-4 w-4 text-accent" />
                  Translated Text
                </h3>
                <textarea
                  readOnly
                  value={translatedText}
                  className="w-full h-32 rounded-xl border border-accent/30 bg-accent/5 p-4 text-sm font-mono resize-none focus:outline-none"
                />
              </div>
            )}
            <button
              onClick={copyToClipboard}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-secondary"
            >
              {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied!" : "Copy Result"}
            </button>
          </div>
        ) : (
          <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
            <Languages className="h-12 w-12 text-muted/30 mb-3" />
            <p className="text-sm text-muted">Upload an image to extract and translate text</p>
          </div>
        )
      }
    />
  );
}
