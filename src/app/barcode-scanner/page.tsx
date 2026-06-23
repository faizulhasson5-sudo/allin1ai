"use client";

import { useState, useCallback, useRef } from "react";
import { Barcode, Camera } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";

export default function BarcodeScannerPage() {
  const [result, setResult] = useState("");
  const [processing, setProcessing] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleFileUpload = useCallback(async (files: File[]) => {
    if (files.length === 0) return;
    setProcessing(true);
    try {
      const jsQR = (await import("jsqr")).default;
      const file = files[0];
      const reader = new FileReader();
      reader.onload = async (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d");
          if (!ctx) return;
          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height);
          if (code) {
            setResult(code.data);
          } else {
            setResult("No barcode or QR code found in the image.");
          }
          setProcessing(false);
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Barcode Error:", error);
      setProcessing(false);
      setResult("Error scanning barcode.");
    }
  }, []);

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolPageLayout
      title="Barcode Scanner"
      description="Scan and decode barcodes from images"
      icon={<Barcode className="h-6 w-6" />}
      color="#14b8a6"
      children={
        <div className="space-y-4">
          <div className="upload-zone rounded-2xl p-8 text-center">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              id="barcode-upload"
              onChange={(e) => handleFileUpload(e.target.files)}
            />
            <label htmlFor="barcode-upload" className="cursor-pointer">
              <Barcode className="mx-auto h-10 w-10 text-muted mb-3" />
              <p className="text-sm font-medium text-foreground">Upload barcode image</p>
              <p className="text-xs text-muted mt-1">Supports QR codes and common barcodes</p>
            </label>
          </div>

          {processing && (
            <div className="rounded-xl bg-primary/5 border border-primary/20 p-4 text-center">
              <div className="animate-spin mx-auto h-6 w-6 rounded-full border-2 border-primary border-t-transparent mb-2" />
              <p className="text-sm text-primary font-medium">Scanning...</p>
            </div>
          )}

          {result && (
            <div className="space-y-3">
              <div className="rounded-xl border border-border bg-gray-50 p-4">
                <p className="text-sm font-medium text-foreground break-all">{result}</p>
              </div>
              <button
                onClick={copyToClipboard}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-secondary"
              >
                {copied ? "Copied!" : "Copy Result"}
              </button>
            </div>
          )}
        </div>
      }
    />
  );
}
