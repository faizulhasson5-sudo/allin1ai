"use client";

import dynamic from "next/dynamic";

const PdfToExcelContent = dynamic(() => import("@/components/tools/pages/PdfToExcel"), { ssr: false, loading: () => <LoadingState /> });

function LoadingState() {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin mx-auto h-8 w-8 rounded-full border-2 border-primary border-t-transparent mb-3" />
        <p className="text-sm text-muted">Loading tool...</p>
      </div>
    </div>
  );
}

export default function PdfToExcelPage() {
  return <PdfToExcelContent />;
}
