export interface PDFBlobOptions {
  margin?: number | [number, number, number, number];
  filename?: string;
  pagebreak?: unknown;
  windowWidth?: number;
  scale?: number;
}

export const generatePDFBlob = async (_elementId: string, _filename: string, _options?: PDFBlobOptions): Promise<Blob> =>
  new Blob();
