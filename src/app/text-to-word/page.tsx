"use client";

import { useState } from "react";
import { Document, Packer, Paragraph, TextRun } from "docx";
import { saveAs } from "file-saver";
import { AlignLeft } from "lucide-react";
import ToolPageLayout from "@/components/tools/ToolPageLayout";

export default function TextToWordPage() {
  const [text, setText] = useState("");
  const [processing, setProcessing] = useState(false);

  const convertToWord = async () => {
    if (!text.trim()) return;
    setProcessing(true);

    try {
      const paragraphs = text.split("\n").map(
        (line) => new Paragraph({ children: [new TextRun(line || " ")] })
      );

      const doc = new Document({ sections: [{ children: paragraphs }] });
      const blob = await Packer.toBlob(doc);
      saveAs(blob, "document.docx");
    } catch (error) {
      console.error("Text to Word Error:", error);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <ToolPageLayout
      title="Text to Word"
      description="Convert plain text to Word documents"
      icon={<AlignLeft className="h-6 w-6" />}
      color="#3b82f6"
      children={
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Enter your text</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type or paste your text here..."
              className="w-full h-48 rounded-xl border border-border bg-white p-4 text-sm resize-none focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <button
            onClick={convertToWord}
            disabled={!text.trim() || processing}
            className="w-full flex items-center justify-center gap-2 rounded-xl tool-gradient px-4 py-3 text-sm font-medium text-white disabled:opacity-50"
          >
            {processing ? "Converting..." : "Convert to Word"}
          </button>
        </div>
      }
    />
  );
}
