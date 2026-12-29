import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import CompressorHeader from "@/components/CompressorHeader";
import UploadZone from "@/components/UploadZone";
import ImageCompression from "@/components/ImageCompression";
import type { WorkspaceImage } from "@/lib/workspace";
import { createImageZip } from "@/lib/zip";
import { compressImage, downloadFile, outputName, type ImageFormat } from "@/utils/imageCompression";

const limits = { maxWidth: 2000, maxHeight: 2000 };
const supportedTypes = ["image/jpeg", "image/png", "image/webp"];

const Index = () => {
  const [images, setImages] = useState<WorkspaceImage[]>([]);
  const imagesRef = useRef<WorkspaceImage[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activity, setActivity] = useState("");
  const busy = useRef(false);
  const mounted = useRef(true);
  const input = useRef<HTMLInputElement>(null);

  const updateImages = (next: WorkspaceImage[]) => {
    imagesRef.current = next;
    setImages(next);
  };

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      imagesRef.current.forEach(image => {
        URL.revokeObjectURL(image.originalUrl);
        URL.revokeObjectURL(image.resultUrl);
      });
    };
  }, []);

  const start = (message: string) => {
    if (busy.current) return false;
    busy.current = true;
    setActivity(message);
    return true;
  };

  const finish = () => {
    busy.current = false;
    if (mounted.current) setActivity("");
  };

  const addFiles = async (files: File[]) => {
    if (!files.length || !start("Preparing images…")) return;
    const valid = files.filter(file => file.size > 0 && (
      supportedTypes.includes(file.type) || (!file.type && /\.(jpe?g|png|webp)$/i.test(file.name))
    ));
    if (valid.length !== files.length) {
      toast.error("Some files were skipped", { description: "Choose nonempty JPEG, PNG or WebP images." });
    }
    const added: WorkspaceImage[] = [];
    let failures = 0;
    try {
      for (const [index, file] of valid.entries()) {
        if (!mounted.current) break;
        setActivity("Processing image " + (index + 1) + " of " + valid.length + "…");
        try {
          let format: ImageFormat = "image/webp";
          let result;
          try {
            result = await compressImage(file, { ...limits, quality: 0.8, format });
          } catch (error) {
            if (!(error instanceof Error) || !error.message.includes("selected format")) throw error;
            format = "image/png";
            result = await compressImage(file, { ...limits, quality: 0.8, format });
          }
          if (!mounted.current) {
            URL.revokeObjectURL(result.url);
            break;
          }
          added.push({
            id: crypto.randomUUID(), file, originalUrl: URL.createObjectURL(file),
            resultUrl: result.url, blob: result.blob, format, quality: 0.8, maxDimension: 2000,
            width: result.width, height: result.height
          });
        } catch {
          failures++;
          toast.error("Could not open " + file.name, { description: "Check that the file is a valid image and try again." });
        }
      }
      if (mounted.current && added.length) {
        updateImages([...imagesRef.current, ...added]);
        setSelectedId(added[0].id);
        if (failures) toast.info(added.length + " images were added.");
      } else if (!mounted.current) {
        added.forEach(image => {
          URL.revokeObjectURL(image.originalUrl);
          URL.revokeObjectURL(image.resultUrl);
        });
      }
    } finally {
      finish();
    }
  };

  const changeSettings = async (id: string, format: ImageFormat, quality: number, maxDimension: number | null): Promise<boolean> => {
    const image = imagesRef.current.find(item => item.id === id);
    if (!image || !start("Updating image…")) return false;
    try {
      const result = await compressImage(image.file, {
        ...(maxDimension ? { maxWidth: maxDimension, maxHeight: maxDimension } : {}), format, quality
      });
      if (!mounted.current) {
        URL.revokeObjectURL(result.url);
        return false;
      }
      updateImages(imagesRef.current.map(item => item.id === id ? {
        ...item, resultUrl: result.url, blob: result.blob, format, quality, maxDimension,
        width: result.width, height: result.height
      } : item));
      URL.revokeObjectURL(image.resultUrl);
      return true;
    } catch (error) {
      toast.error("Could not update image", { description: error instanceof Error ? error.message : "Please try again." });
      return false;
    } finally {
      finish();
    }
  };

  const removeImage = (id: string) => {
    if (busy.current) return;
    const image = imagesRef.current.find(item => item.id === id);
    if (!image) return;
    const next = imagesRef.current.filter(item => item.id !== id);
    updateImages(next);
    URL.revokeObjectURL(image.originalUrl);
    URL.revokeObjectURL(image.resultUrl);
    if (selectedId === id) setSelectedId(next[0]?.id ?? null);
  };

  const clearImages = () => {
    if (busy.current) return;
    imagesRef.current.forEach(image => {
      URL.revokeObjectURL(image.originalUrl);
      URL.revokeObjectURL(image.resultUrl);
    });
    updateImages([]);
    setSelectedId(null);
  };

  const downloadAll = async () => {
    if (!start("Preparing ZIP…")) return;
    try {
      const zip = await createImageZip(imagesRef.current);
      downloadFile(zip, "smallphoto-images.zip");
      toast.success("ZIP download started");
    } catch (error) {
      toast.error("Could not create ZIP", { description: error instanceof Error ? error.message : "Please try again." });
    } finally {
      finish();
    }
  };

  return (
    <div className="app">
      <CompressorHeader count={images.length} onBrowse={() => input.current?.click()}
        onClear={clearImages} busy={Boolean(activity)} />
      <main className="shell main-content">
        <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          className="visually-hidden" tabIndex={-1} aria-hidden="true"
          onChange={event => {
            const files = Array.from(event.currentTarget.files ?? []);
            event.currentTarget.value = "";
            void addFiles(files);
          }} />
        {images.length === 0 ? (
          <UploadZone onBrowse={() => input.current?.click()} onFilesSelect={files => void addFiles(files)} busy={Boolean(activity)} />
        ) : (
          <ImageCompression images={images} selectedId={selectedId} onSelect={setSelectedId}
            onSettingsChange={changeSettings} onRemove={removeImage} onDownloadAll={() => void downloadAll()}
            onBrowse={() => input.current?.click()} onClear={clearImages}
            busy={Boolean(activity)} />
        )}
        {activity && <div className="activity-status" role="status"><span className="spinner" />{activity}</div>}
      </main>
    </div>
  );
};

export default Index;
