import { createWorker, OEM } from "tesseract.js";

export async function ocrImage(
  file: File,
  language = "eng",
  onProgress?: (progress: number, status: string) => void
): Promise<string> {
  const worker = await createWorker(language, OEM.LSTM_ONLY, {
    logger: (m: any) => {
      if (m.status === "recognizing text") {
        onProgress?.((m.progress || 0) * 100, "Recognizing text...");
      } else if (m.status === "loading language traineddata") {
        onProgress?.((m.progress || 0) * 50, "Loading language data...");
      } else if (m.status === "initializing api") {
        onProgress?.(55, "Initializing OCR...");
      }
    },
  });

  const { data } = await worker.recognize(file);
  await worker.terminate();
  return data.text;
}
