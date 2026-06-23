"use client";

import { cn } from "@/lib/cn";

interface ProgressBarProps {
  progress: number;
  status?: string;
  className?: string;
}

export default function ProgressBar({ progress, status, className }: ProgressBarProps) {
  return (
    <div className={cn("w-full", className)}>
      {status && (
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm text-muted">{status}</span>
          <span className="text-sm font-medium text-foreground">{Math.round(progress)}%</span>
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className="progress-bar h-full rounded-full tool-gradient"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
    </div>
  );
}
