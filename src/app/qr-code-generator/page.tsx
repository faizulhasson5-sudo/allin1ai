"use client";

import { useState, useRef, useEffect } from "react";
import QRCode from "qrcode";
import { QrCode, Download, Copy, Check } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";

export default function QrCodeGeneratorPage() {
  const [text, setText] = useState("");
  const [qrImage, setQrImage] = useState("");
  const [size, setSize] = useState(300);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (text.trim()) {
      QRCode.toDataURL(text, { width: size, margin: 2 }, (err, url) => {
        if (!err) setQrImage(url);
      });
    } else {
      setQrImage("");
    }
  }, [text, size]);

  const downloadQR = () => {
    if (!qrImage) return;
    const a = document.createElement("a");
    a.href = qrImage;
    a.download = "qrcode.png";
    a.click();
  };

  const copyToClipboard = async () => {
    if (!qrImage) return;
    const res = await fetch(qrImage);
    const blob = await res.blob();
    await navigator.clipboard.write([
      new ClipboardItem({ "image/png": blob }),
    ]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolPageLayout
      title="QR Code Generator"
      description="Generate QR codes from text, URLs, or data"
      icon={<QrCode className="h-6 w-6" />}
      color="#ec4899"
      children={
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Enter text or URL</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="https://example.com or any text..."
              className="w-full h-28 rounded-xl border border-border bg-white p-4 text-sm resize-none focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Size: {size}px</label>
            <input
              type="range"
              min={100}
              max={600}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>
        </div>
      }
      result={
        qrImage ? (
          <div className="space-y-4">
            <div className="flex justify-center">
              <img src={qrImage} alt="QR Code" className="rounded-xl border border-border" style={{ width: size, height: size }} />
            </div>
            <div className="flex gap-2">
              <button onClick={copyToClipboard} className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-secondary">
                {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied!" : "Copy"}
              </button>
              <button onClick={downloadQR} className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-hover">
                <Download className="h-4 w-4" />
                Download
              </button>
            </div>
          </div>
        ) : (
          <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
            <QrCode className="h-12 w-12 text-muted/30 mb-3" />
            <p className="text-sm text-muted">Enter text to generate a QR code</p>
          </div>
        )
      }
    />
  );
}
