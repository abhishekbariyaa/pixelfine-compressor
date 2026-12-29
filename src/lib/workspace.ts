import type { ImageFormat } from "@/utils/imageCompression";

export interface WorkspaceImage {
  id: string;
  file: File;
  originalUrl: string;
  resultUrl: string;
  blob: Blob;
  format: ImageFormat;
  quality: number;
  maxDimension: number | null;
  width: number;
  height: number;
}

export const formats: { value: ImageFormat; label: string }[] = [
  { value: "image/png", label: "PNG" },
  { value: "image/jpeg", label: "JPEG" },
  { value: "image/webp", label: "WebP" }
];
