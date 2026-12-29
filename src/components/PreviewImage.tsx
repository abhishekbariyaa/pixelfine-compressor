import { useState, type KeyboardEvent, type PointerEvent } from "react";
import type { WorkspaceImage } from "@/lib/workspace";

type Lens = { x: number; y: number; width: number; height: number };

const PreviewImage = ({ image, original, magnifier }: {
  image: WorkspaceImage; original: boolean; magnifier: boolean;
}) => {
  const [lens, setLens] = useState<Lens | null>(null);
  const source = original ? image.originalUrl : image.resultUrl;

  const positionLens = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    setLens({
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
      width: rect.width, height: rect.height
    });
  };

  const moveWithKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!magnifier) return;
    const directions: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]
    };
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    const step = event.shiftKey ? 0.1 : 0.02;
    setLens(previous => ({
      x: Math.max(0, Math.min(1, (previous?.x ?? 0.5) + direction[0] * step)),
      y: Math.max(0, Math.min(1, (previous?.y ?? 0.5) + direction[1] * step)),
      width: rect.width, height: rect.height
    }));
  };

  const diameter = lens ? Math.min(160, lens.width, lens.height) : 0;
  const radius = diameter / 2;
  const zoom = 2.5;

  return (
    <div className={"preview-stage" + (magnifier ? " magnifier-active" : "")}
      style={{
        width: "min(100%, calc(50vh * " + image.width / image.height + "), calc(420px * " + image.width / image.height + "))",
        aspectRatio: image.width + " / " + image.height
      }}
      tabIndex={magnifier ? 0 : undefined}
      role={magnifier ? "group" : undefined}
      aria-label={magnifier ? "Magnified preview. Use arrow keys to move the lens." : undefined}
      onPointerEnter={event => { if (magnifier && event.pointerType === "mouse") positionLens(event); }}
      onPointerMove={event => { if (magnifier && (event.pointerType === "mouse" || event.buttons > 0)) positionLens(event); }}
      onPointerDown={event => {
        if (!magnifier) return;
        if (event.pointerType !== "mouse") event.currentTarget.setPointerCapture(event.pointerId);
        positionLens(event);
      }}
      onPointerLeave={() => setLens(null)}
      onPointerCancel={() => setLens(null)}
      onFocus={event => {
        if (!magnifier) return;
        const rect = event.currentTarget.getBoundingClientRect();
        setLens({ x: 0.5, y: 0.5, width: rect.width, height: rect.height });
      }}
      onBlur={() => setLens(null)}
      onKeyDown={moveWithKeyboard}>
      <img src={source} draggable={false}
        alt={(original ? "Original" : "Compressed") + " preview of " + image.file.name} />
      {magnifier && lens && diameter > 0 && (
        <div className="magnifier-lens" aria-hidden="true" style={{
          width: diameter, height: diameter,
          left: Math.max(radius, Math.min(lens.width - radius, lens.x * lens.width)) - radius,
          top: Math.max(radius, Math.min(lens.height - radius, lens.y * lens.height)) - radius,
          backgroundImage: "url(\"" + source + "\")",
          backgroundSize: (lens.width * zoom) + "px " + (lens.height * zoom) + "px",
          backgroundPosition: (radius - lens.x * lens.width * zoom) + "px " + (radius - lens.y * lens.height * zoom) + "px"
        }} />
      )}
    </div>
  );
};

export default PreviewImage;
