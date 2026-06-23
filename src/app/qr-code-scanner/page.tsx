"use client";

import { useState, useCallback, useRef } from "react";
import QrScanner from "qr-scanner";
import { ScanLine, Camera, Clipboard } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";

export default function QrCodeScannerPage() {
  const [result, setResult] = useState("");
  const [scanning, setScanning] = useState(false);
  const [copied, setCopied] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<QrScanner | null>(null);

  const startCamera = useCallback(async () => {
    setScanning(true);
    try {
      if (videoRef.current) {
        scannerRef.current = new QrScanner(
          videoRef.current,
          (result) => {
            setResult(result.data);
            stopCamera();
          },
          { highlightScanRegion: true }
        );
        await scannerRef.current.start();
      }
    } catch (error) {
      console.error("Camera Error:", error);
      setScanning(false);
    }
  }, []);

  const stopCamera = () => {
    scannerRef.current?.stop();
    scannerRef.current?.destroy();
    setScanning(false);
  };

  const handleFileUpload = useCallback(async (files: File[]) => {
    if (files.length === 0) return;
    try {
      const result = await QrScanner.scanImage(files[0]);
      setResult(result);
    } catch {
      setResult("No QR code found in the image.");
    }
  }, []);

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolPageLayout
      title="QR Code Scanner"
      description="Scan QR codes from images or camera"
      icon={<ScanLine className="h-6 w-6" />}
      color="#8b5cf6"
      children={
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={scanning ? stopCamera : startCamera}
              className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                scanning
                  ? "bg-danger text-white"
                  : "tool-gradient text-white"
              }`}
            >
              <Camera className="h-4 w-4" />
              {scanning ? "Stop Camera" : "Use Camera"}
            </button>
            <label className="flex items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-3 text-sm font-medium text-foreground cursor-pointer hover:bg-secondary">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileUpload(e.target.files)}
              />
              Upload Image
            </label>
          </div>

          {scanning && (
            <div className="rounded-xl border border-border overflow-hidden">
              <video ref={videoRef} className="w-full" />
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
                <Clipboard className="h-4 w-4" />
                {copied ? "Copied!" : "Copy Result"}
              </button>
            </div>
          )}
        </div>
      }
    />
  );
}
