import { useState } from "react";
import PreviewImage from "@/components/PreviewImage";
import { Icon } from "@/components/Icons";
import { formats, type WorkspaceImage } from "@/lib/workspace";
import { downloadFile, formatFileSize, outputName, type ImageFormat } from "@/utils/imageCompression";

interface WorkspaceProps {
  images: WorkspaceImage[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onSettingsChange: (id: string, format: ImageFormat, quality: number, maxDimension: number | null) => Promise<boolean>;
  onRemove: (id: string) => void;
  onDownloadAll: () => void;
  busy: boolean;
}

const ImageEditor = ({ image, onSettingsChange, onRemove, busy }: {
  image: WorkspaceImage;
  onSettingsChange: WorkspaceProps["onSettingsChange"];
  onRemove: WorkspaceProps["onRemove"];
  busy: boolean;
}) => {
  const [original, setOriginal] = useState(false);
  const [magnifier, setMagnifier] = useState(false);
  const [quality, setQuality] = useState(image.quality);
  const savings = (1 - image.blob.size / image.file.size) * 100;
  const savedBytes = image.file.size - image.blob.size;

  const commitQuality = async (value: number) => {
    if (busy || value === image.quality || image.format === "image/png") return;
    const updated = await onSettingsChange(image.id, image.format, value, image.maxDimension);
    if (!updated) setQuality(image.quality);
  };

  return (
    <div className="image-editor">
      <div className="preview-toolbar">
        <button className="primary-button download-button" type="button" disabled={busy}
          onClick={() => downloadFile(image.blob, outputName(image.file.name, image.format))}>
          <Icon name="download" size={17} /> Download {formats.find(option => option.value === image.format)?.label}
        </button>
        <button className="quiet-button magnifier-button" type="button" aria-pressed={magnifier}
          onClick={() => setMagnifier(value => !value)}>
          <Icon name="magnify" size={17} /> Magnifier
        </button>
        <div className="savings" aria-live="polite">
          <strong>{Math.abs(savings).toFixed(1)}%</strong>
          <span>{savings >= 0 ? "smaller" : "larger"} · {formatFileSize(Math.abs(savedBytes))} {savings >= 0 ? "saved" : "added"}</span>
        </div>
        <div className="compare-control" role="group" aria-label="Preview version">
          <button type="button" aria-pressed={!original} onClick={() => setOriginal(false)}>
            Compressed <span>{formatFileSize(image.blob.size)}</span>
          </button>
          <button type="button" aria-pressed={original} onClick={() => setOriginal(true)}>
            Original <span>{formatFileSize(image.file.size)}</span>
          </button>
        </div>
      </div>
      <PreviewImage image={image} original={original} magnifier={magnifier} />
      <div className="file-caption">
        <span title={image.file.name}>{image.file.name}</span>
        <button className="remove-button" type="button" onClick={() => onRemove(image.id)} disabled={busy}
          aria-label={"Remove " + image.file.name}><Icon name="trash" size={15} /> Remove</button>
      </div>
      <div className="settings-grid">
        <section className="settings-card">
          <div className="card-title"><Icon name="sliders" size={17} /><h2>Compression quality</h2>
            <span className="quality-value">{image.format === "image/png" ? "Lossless" : Math.round(quality * 100) + "%"}</span>
          </div>
          <label className="sr-only" htmlFor="quality">Compression quality</label>
          <input id="quality" className="quality-range" type="range" min="0.1" max="1" step="0.01"
            value={quality} style={{
              "--quality-progress": ((quality - 0.1) / 0.9 * 100) + "%",
              "--quality-color": "hsl(" + ((quality - 0.1) / 0.9 * 125) + " 65% 58%)"
            } as React.CSSProperties} disabled={busy || image.format === "image/png"}
            onChange={event => setQuality(Number(event.target.value))}
            onPointerUp={event => void commitQuality(Number(event.currentTarget.value))}
            onKeyUp={event => { if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"].includes(event.key)) void commitQuality(Number(event.currentTarget.value)); }}
            onBlur={event => void commitQuality(Number(event.currentTarget.value))} />
          {image.format === "image/png" ? <p className="export-note">PNG uses lossless encoding.</p> : (
            <div className="range-labels"><span>Low quality</span><span>High quality</span></div>
          )}
        </section>
        <section className="settings-card">
          <div className="card-title"><Icon name="save" size={17} /><h2>Export settings</h2></div>
          <div className="field-label" id="format-label">Format</div>
          <div className="format-options" role="group" aria-labelledby="format-label">
            {formats.map(option => (
              <button key={option.value} type="button" aria-pressed={image.format === option.value} disabled={busy}
                onClick={() => { if (image.format !== option.value) void onSettingsChange(image.id, option.value, quality, image.maxDimension); }}>
                {option.label}
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

const ImageCompression = ({ images, selectedId, onSelect, onSettingsChange, onRemove, onDownloadAll, busy }: WorkspaceProps) => {
  const image = images.find(item => item.id === selectedId) ?? images[0];
  if (!image) return null;

  return (
    <section className="workspace" aria-label="Image workspace">
      {images.length > 1 && (
        <div className="batch-bar">
          <div className="image-list" role="group" aria-label="Select an image">
            {images.map(item => (
              <button type="button" key={item.id} className="image-chip" aria-pressed={item.id === image.id}
                onClick={() => onSelect(item.id)} disabled={busy}>
                <img src={item.originalUrl} alt="" /><span title={item.file.name}>{item.file.name}</span>
              </button>
            ))}
          </div>
          <button className="quiet-button" type="button" onClick={onDownloadAll} disabled={busy}>
            <Icon name="download" size={16} /> Download ZIP
          </button>
        </div>
      )}
      <ImageEditor key={image.id} image={image} onSettingsChange={onSettingsChange} onRemove={onRemove} busy={busy} />
    </section>
  );
};

export default ImageCompression;
