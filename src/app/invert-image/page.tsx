"use client";

import { useState, useCallback } from "react";
import { SunMoon, Download } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";
import FileUpload from "@/components/tools/FileUpload";

export default function InvertImagePage() {
  const [original, setOriginal] = useState<string | null>(null);
  const [inverted, setInverted] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleFiles = useCallback(async (files: File[]) => {
    if (files.length === 0) return;
    const file = files[0];
    setProcessing(true);

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        setOriginal(e.target?.result as string);
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
          data[i] = 255 - data[i];
          data[i + 1] = 255 - data[i + 1];
          data[i + 2] = 255 - data[i + 2];
        }

        ctx.putImageData(imageData, 0, 0);
        setInverted(canvas.toDataURL());
        setProcessing(false);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }, []);

  const downloadImage = () => {
    if (!inverted) return;
    const a = document.createElement("a");
    a.href = inverted;
    a.download = "inverted-image.png";
    a.click();
  };

  return (
    <ToolPageLayout
      title="Invert Image"
      description="Invert colors of any image instantly"
      icon={<SunMoon className="h-6 w-6" />}
      color="#f97316"
      children={
        <div className="space-y-4">
          <FileUpload accept="image/*" onFilesSelect={handleFiles} />
          {processing && (
            <div className="rounded-xl bg-primary/5 border border-primary/20 p-4 text-center">
              <div className="animate-spin mx-auto h-6 w-6 rounded-full border-2 border-primary border-t-transparent mb-2" />
              <p className="text-sm text-primary font-medium">Processing...</p>
            </div>
          )}
        </div>
      }
      result={
        original && inverted ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-muted mb-2 text-center">Original</p>
                <img src={original} alt="Original" className="w-full rounded-xl border border-border" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted mb-2 text-center">Inverted</p>
                <img src={inverted} alt="Inverted" className="w-full rounded-xl border border-border" />
              </div>
            </div>
            <button
              onClick={downloadImage}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-white hover:bg-primary-hover"
            >
              <Download className="h-4 w-4" />
              Download Inverted Image
            </button>
          </div>
        ) : (
          <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
            <SunMoon className="h-12 w-12 text-muted/30 mb-3" />
            <p className="text-sm text-muted">Upload an image to invert colors</p>
          </div>
        )
      }
    />
  );
}
