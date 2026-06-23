let pdfjsLoaded = false;

export async function getPdfjs() {
  const pdfjsLib = await import("pdfjs-dist");

  if (!pdfjsLoaded) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs`;
    pdfjsLoaded = true;
  }

  return pdfjsLib;
}

export async function extractTextFromPdf(file: File): Promise<{ text: string; pages: string[] }> {
  const pdfjsLib = await getPdfjs();
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pages: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item: any) => item.str).join(" ");
    pages.push(pageText);
  }

  return { text: pages.join("\n\n"), pages };
}

export async function extractTextFromPdfWithProgress(
  file: File,
  onProgress?: (page: number, total: number) => void
): Promise<{ text: string; pages: string[] }> {
  const pdfjsLib = await getPdfjs();
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pages: string[] = [];
  const totalPages = pdf.numPages;

  for (let i = 1; i <= totalPages; i++) {
    onProgress?.(i, totalPages);
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item: any) => item.str).join(" ");
    pages.push(pageText);
  }

  return { text: pages.map((t, i) => `--- Page ${i + 1} ---\n${t}`).join("\n\n"), pages };
}
