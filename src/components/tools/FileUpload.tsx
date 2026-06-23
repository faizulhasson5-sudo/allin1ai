"use client";

import { useCallback, useState, useRef } from "react";
import { Upload, File, X, CloudUpload } from "lucide-react";
import { cn } from "@/lib/cn";

interface FileUploadProps {
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  maxSize?: number;
  onFilesSelect: (files: File[]) => void;
  className?: string;
}

export default function FileUpload({
  accept = "image/*,.pdf",
  multiple = false,
  maxFiles = 10,
  maxSize = 50 * 1024 * 1024,
  onFilesSelect,
  className,
}: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (fileList: FileList | null) => {
      if (!fileList) return;
      const files = Array.from(fileList).slice(0, maxFiles);
      const validFiles = files.filter((f) => f.size <= maxSize);
      setSelectedFiles(validFiles);
      onFilesSelect(validFiles);
    },
    [maxFiles, maxSize, onFilesSelect]
  );

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const removeFile = (index: number) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(newFiles);
    onFilesSelect(newFiles);
  };

  return (
    <div className={cn("w-full", className)}>
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "upload-zone relative flex flex-col items-center justify-center rounded-2xl p-8 cursor-pointer transition-all",
          dragActive ? "drag-active border-primary bg-primary/5" : "border-border hover:border-primary/50"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
        <CloudUpload className={cn("h-12 w-12 mb-4 transition-colors", dragActive ? "text-primary" : "text-muted")} />
        <p className="text-sm font-medium text-foreground">Drop files here or click to browse</p>
        <p className="mt-1 text-xs text-muted">
          Supported formats: {accept.replace("image/*", "JPG, PNG, GIF, BMP, WebP").replace(".pdf", "PDF")}
        </p>
        <p className="mt-1 text-xs text-muted">
          Max file size: {(maxSize / (1024 * 1024)).toFixed(0)}MB
          {multiple && ` • Up to ${maxFiles} files`}
        </p>
      </div>

      {selectedFiles.length > 0 && (
        <div className="mt-4 space-y-2">
          {selectedFiles.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="flex items-center gap-3 rounded-xl border border-border bg-white p-3 animate-fade-in"
            >
              <File className="h-5 w-5 shrink-0 text-primary" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
                <p className="text-xs text-muted">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeFile(index);
                }}
                className="rounded-lg p-1 text-muted hover:bg-danger/10 hover:text-danger transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
