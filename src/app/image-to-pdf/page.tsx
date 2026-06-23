"use client";

import { useState, useCallback } from "react";
import { FileImage } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";

export default function ImageToPdfPage() {
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState("");
  const [previews, setPreviews] = useState<string[]>([]);

  const handleFiles = useCallback(async (files: File[]) => {
    if (files.length === 0) return;
    setProcessing(true);
    setStatus("Converting images to PDF...");

    try {
      const { PDFDocument } = await import("pdf-lib");
      const pdfDoc = await PDFDocument.create();
      const urls: string[] = [];

      for (const file of files) {
        const arrayBuffer = await file.arrayBuffer();
        let image;

        if (file.type === "image/png") {
          image = await pdfDoc.embedPng(arrayBuffer);
        } else if (file.type === "image/jpeg" || file.type === "image/jpg") {
          image = await pdfDoc.embedJpg(arrayBuffer);
        } else {
          const jpegBytes = await convertToJpeg(arrayBuffer);
          image = await pdfDoc.embedJpg(jpegBytes);
        }

        const page = pdfDoc.addPage([image.width, image.height]);
        page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });

        const reader = new FileReader();
        const url = await new Promise<string>((resolve) => {
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(file);
        });
        urls.push(url);
      }

      setPreviews(urls);

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "images.pdf";
      a.click();
      URL.revokeObjectURL(url);
      setStatus("Done! PDF downloaded.");
    } catch (error: any) {
      console.error("Image to PDF Error:", error);
      setStatus("Error: " + (error.message || "Failed to convert images."));
    } finally {
      setProcessing(false);
    }
  }, []);

  return (
    <ToolPageLayout
      title="Image to PDF"
      description="Convert images (JPG, PNG, WebP, BMP, GIF) to PDF documents"
      icon={<FileImage className="h-6 w-6" />}
      color="#f43f5e"
      children={
        <div className="space-y-4">
          <div className="upload-zone rounded-2xl p-8 text-center">
            <input type="file" accept="image/*" multiple className="hidden" id="img2pdf" onChange={(e) => handleFiles(e.target.files)} />
            <label htmlFor="img2pdf" className="cursor-pointer">
              <FileImage className="mx-auto h-10 w-10 text-muted mb-3" />
              <p className="text-sm font-medium text-foreground">Select images</p>
              <p className="text-xs text-muted mt-1">Supports JPG, PNG, WebP, BMP, GIF and more</p>
            </label>
          </div>
          {processing && (
            <div className="rounded-xl bg-primary/5 border border-primary/20 p-4 text-center">
              <div className="animate-spin mx-auto h-6 w-6 rounded-full border-2 border-primary border-t-transparent mb-2" />
              <p className="text-sm text-primary font-medium">{status || "Creating PDF..."}</p>
            </div>
          )}
          {status && !processing && (
            <div className="rounded-xl bg-success/5 border border-success/20 p-4 text-center">
              <p className="text-sm text-success font-medium">{status}</p>
            </div>
          )}
          {previews.length > 0 && (
            <div>
              <p className="text-sm font-medium text-foreground mb-2">Processed images:</p>
              <div className="grid grid-cols-2 gap-2">
                {previews.map((url, i) => (
                  <img key={i} src={url} alt="" className="w-full rounded-lg border border-border object-cover h-32" />
                ))}
              </div>
            </div>
          )}
        </div>
      }
    />
  );
}

async function convertToJpeg(arrayBuffer: ArrayBuffer): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([arrayBuffer]);
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) { reject(new Error("Canvas not supported")); return; }
      ctx.drawImage(img, 0, 0);
      canvas.toBlob((blob) => {
        if (blob) {
          blob.arrayBuffer().then(resolve).catch(reject);
        } else {
          reject(new Error("Failed to convert image"));
        }
      }, "image/jpeg", 0.95);
      URL.revokeObjectURL(url);
    };
    img.onerror = () => { reject(new Error("Failed to load image")); URL.revokeObjectURL(url); };
    img.src = url;
  });
}
