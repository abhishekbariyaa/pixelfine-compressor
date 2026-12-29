import { useState } from "react";
import { WorkspaceActions } from "@/components/CompressorHeader";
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
  onBrowse: () => void;
  onClear: () => void;
  busy: boolean;
}

const ImageEditor = ({ image, onSettingsChange, onRemove, onBrowse, onClear, busy }: {
  image: WorkspaceImage;
  onSettingsChange: WorkspaceProps["onSettingsChange"];
  onRemove: WorkspaceProps["onRemove"];
  onBrowse: () => void;
  onClear: () => void;
  busy: boolean;
}) => {
  const [original, setOriginal] = useState(false);
  const [magnifier, setMagnifier] = useState(false);
  const [quality, setQuality] = useState(image.quality);
  const savings = (1 - image.blob.size / image.file.size) * 100;

  const commitQuality = async (value: number) => {
    if (busy || value === image.quality || image.format === "image/png") return;
    const updated = await onSettingsChange(image.id, image.format, value, image.maxDimension);
    if (!updated) setQuality(image.quality);
  };

  return (
    <div className="image-editor">
      <div className="preview-column">
        <div className="preview-toolbar">
          <div className="compare-control" role="group" aria-label="Preview version">
            <button type="button" aria-pressed={!original} onClick={() => setOriginal(false)}>
              Compressed <span>{formatFileSize(image.blob.size)}</span>
            </button>
            <button type="button" aria-pressed={original} onClick={() => setOriginal(true)}>
              Original <span>{formatFileSize(image.file.size)}</span>
            </button>
          </div>
          <button className="magnifier-button" type="button" aria-label="Magnifier"
            title={magnifier ? "Turn off magnifier" : "Turn on magnifier"} aria-pressed={magnifier}
            onClick={() => setMagnifier(value => !value)}>
            <Icon name="magnify" size={18} />
          </button>
        </div>
        <div className="preview-frame">
          <PreviewImage image={image} original={original} magnifier={magnifier} />
        </div>
        <div className="file-caption">
          <span title={image.file.name}>{image.file.name}</span>
          <button className="remove-button" type="button" onClick={() => onRemove(image.id)} disabled={busy}
            aria-label={"Remove " + image.file.name}><Icon name="trash" size={15} /> Remove</button>
        </div>
      </div>
      <div className="sidebar-column">
      <aside className="compression-sidebar" aria-label="Compression settings">
        <h2 className="sidebar-title">Compression settings</h2>
        <section className="sidebar-section">
          <div className="card-title"><h3>Quality</h3>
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
        <section className="sidebar-section">
          <h3 id="format-label">Export format</h3>
          <div className="format-options" role="group" aria-labelledby="format-label">
            {formats.map(option => (
              <button key={option.value} type="button" aria-pressed={image.format === option.value} disabled={busy}
                onClick={() => { if (image.format !== option.value) void onSettingsChange(image.id, option.value, quality, image.maxDimension); }}>
                {option.label}
              </button>
            ))}
          </div>
        </section>
        <section className="sidebar-section result-summary" aria-label="Compression result" aria-live="polite">
          <div className="savings"><strong>{Math.abs(savings).toFixed(1)}% {savings >= 0 ? "smaller" : "larger"}</strong></div>
          <div className="result-row"><span>Original</span><strong>{formatFileSize(image.file.size)}</strong></div>
          <div className="result-row"><span>Compressed</span><strong>{formatFileSize(image.blob.size)}</strong></div>
        </section>
        <div className="sidebar-section sidebar-action">
          <button className="primary-button download-button" type="button" disabled={busy}
            onClick={() => downloadFile(image.blob, outputName(image.file.name, image.format))}>
            <Icon name="download" size={17} /> Download {formats.find(option => option.value === image.format)?.label}
          </button>
        </div>
      </aside>
      <div className="sidebar-workspace-actions">
        <WorkspaceActions onBrowse={onBrowse} onClear={onClear} busy={busy} />
      </div>
      </div>
    </div>
  );
};

const ImageCompression = ({ images, selectedId, onSelect, onSettingsChange, onRemove, onDownloadAll, onBrowse, onClear, busy }: WorkspaceProps) => {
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
      <ImageEditor key={image.id} image={image} onSettingsChange={onSettingsChange} onRemove={onRemove} onBrowse={onBrowse} onClear={onClear} busy={busy} />
    </section>
  );
};

export default ImageCompression;
