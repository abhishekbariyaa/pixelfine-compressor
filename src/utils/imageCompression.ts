export type ImageFormat = "image/jpeg" | "image/png" | "image/webp";

export type CompressionOptions = {
  maxWidth?: number;
  maxHeight?: number;
  quality: number;
  format: ImageFormat;
};

export const compressImage = async (file: File, options: CompressionOptions) => {
  const sourceUrl = URL.createObjectURL(file);

  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("This image could not be opened."));
      element.src = sourceUrl;
    });

    if (!image.naturalWidth || !image.naturalHeight) {
      throw new Error("This image has invalid dimensions.");
    }

    const scale = Math.min(
      1,
      (options.maxWidth ?? image.naturalWidth) / image.naturalWidth,
      (options.maxHeight ?? image.naturalHeight) / image.naturalHeight
    );
    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image processing is unavailable in this browser.");

    // JPEG has no transparency. Use a predictable white background.
    if (options.format === "image/jpeg") {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, width, height);
    }
    context.drawImage(image, 0, 0, width, height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(result => {
        if (!result || result.type !== options.format) {
          reject(new Error("This browser could not export the selected format."));
          return;
        }
        resolve(result);
      }, options.format, options.quality);
    });

    return {
      blob,
      url: URL.createObjectURL(blob),
      originalSize: file.size,
      compressedSize: blob.size,
      compressionRatio: file.size ? (1 - blob.size / file.size) * 100 : 0,
      width,
      height
    };
  } finally {
    URL.revokeObjectURL(sourceUrl);
  }
};

export const formatFileSize = (bytes: number): string => {
  if (bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return (bytes / Math.pow(1024, index)).toFixed(index === 0 ? 0 : 1).replace(/\.0$/, "") + " " + units[index];
};

export const getFileExtension = (format: ImageFormat): string => {
  if (format === "image/png") return ".png";
  if (format === "image/webp") return ".webp";
  return ".jpg";
};

export const downloadFile = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Give the browser time to start reading the download.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

export const outputName = (name: string, format: ImageFormat): string => {
  const dot = name.lastIndexOf(".");
  const base = dot > 0 ? name.slice(0, dot) : name;
  return base + "_compressed" + getFileExtension(format);
};
