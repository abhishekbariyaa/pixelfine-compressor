import { useRef, useState } from "react";
import { Icon } from "@/components/Icons";

const UploadZone = ({ onBrowse, onFilesSelect, busy }: {
  onBrowse: () => void; onFilesSelect: (files: File[]) => void; busy: boolean;
}) => {
  const [dragging, setDragging] = useState(false);
  const depth = useRef(0);
  return (
    <section className="empty-workspace">
      <h1>Image compressor</h1>
      <p className="intro">Reduce image file sizes and convert formats locally.</p>
      <div className={"drop-zone" + (dragging ? " dragging" : "")}
        onDragEnter={event => {
          event.preventDefault();
          if (event.dataTransfer.types.includes("Files")) { depth.current++; setDragging(true); }
        }}
        onDragOver={event => { event.preventDefault(); event.dataTransfer.dropEffect = "copy"; }}
        onDragLeave={event => {
          event.preventDefault();
          if (--depth.current <= 0) { depth.current = 0; setDragging(false); }
        }}
        onDrop={event => {
          event.preventDefault(); depth.current = 0; setDragging(false);
          if (!busy) onFilesSelect(Array.from(event.dataTransfer.files));
        }}>
        <div className="drop-icon"><Icon name="image" size={26} /></div>
        <h2>{dragging ? "Drop your images" : "Drop images here"}</h2>
        <p>or select files from your device</p>
        <button className="primary-button" type="button" onClick={onBrowse} disabled={busy}>
          <Icon name="upload" size={17} /> Choose images
        </button>
        <span className="supported-formats">JPEG, PNG, WebP</span>
      </div>
    </section>
  );
};

export default UploadZone;
