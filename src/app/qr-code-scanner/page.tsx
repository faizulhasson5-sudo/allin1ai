"use client";

import { useState, useCallback, useRef } from "react";
import { ScanLine, Camera, Upload, Copy, Check, X } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";

export default function QrCodeScannerPage() {
  const [result, setResult] = useState("");
  const [scanning, setScanning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number>(0);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }
    setScanning(false);
  };

  const scanFrame = useCallback(async () => {
    if (!videoRef.current || videoRef.current.paused || videoRef.current.ended) return;

    try {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(videoRef.current, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const jsQR = (await import("jsqr")).default;
      const code = jsQR(imageData.data, imageData.width, imageData.height);

      if (code) {
        setResult(code.data);
        stopCamera();
        return;
      }
    } catch (e) {
      console.error("Scan error:", e);
    }

    animFrameRef.current = requestAnimationFrame(scanFrame);
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setScanning(true);
        scanFrame();
      }
    } catch (error: any) {
      console.error("Camera Error:", error);
      setCameraError("Camera access denied. Please upload an image instead.");
      setScanning(false);
    }
  }, [scanFrame]);

  const handleFileUpload = useCallback(async (files: File[]) => {
    if (files.length === 0) return;
    const file = files[0];

    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
      const img = new Image();
      img.onload = async () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d");
          if (!ctx) return;
          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const jsQR = (await import("jsqr")).default;
          const code = jsQR(imageData.data, imageData.width, imageData.height);
          setResult(code ? code.data : "No QR code found in the image.");
        } catch {
          setResult("Error scanning image.");
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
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
              {scanning ? <X className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
              {scanning ? "Stop Camera" : "Use Camera"}
            </button>
            <label className="flex items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-3 text-sm font-medium text-foreground cursor-pointer hover:bg-secondary transition-colors">
              <Upload className="h-4 w-4" />
              Upload Image
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileUpload(e.target.files)}
              />
            </label>
          </div>

          {cameraError && (
            <div className="rounded-xl bg-warning/10 border border-warning/30 p-3 text-center">
              <p className="text-sm text-warning">{cameraError}</p>
            </div>
          )}

          {scanning && (
            <div className="rounded-xl border-2 border-primary overflow-hidden relative">
              <video ref={videoRef} className="w-full" playsInline muted />
              <div className="absolute inset-0 border-2 border-primary/30 rounded-xl m-8 pointer-events-none">
                <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-primary rounded-tl-lg" />
                <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-primary rounded-tr-lg" />
                <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-primary rounded-bl-lg" />
                <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-primary rounded-br-lg" />
              </div>
            </div>
          )}

          {!scanning && preview && !result && (
            <div className="rounded-xl border border-border overflow-hidden">
              <img src={preview} alt="Uploaded" className="w-full max-h-48 object-contain bg-gray-50" />
            </div>
          )}

          {result && (
            <div className="space-y-3 animate-fade-in">
              <div className="rounded-xl border border-border bg-gray-50 p-4">
                <p className="text-xs text-muted mb-1">Result:</p>
                <p className="text-sm font-medium text-foreground break-all">{result}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={copyToClipboard}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-secondary"
                >
                  {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
                  {copied ? "Copied!" : "Copy"}
                </button>
                <button
                  onClick={() => { setResult(""); setPreview(null); }}
                  className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-hover"
                >
                  Scan Again
                </button>
              </div>
            </div>
          )}
        </div>
      }
    />
  );
}
