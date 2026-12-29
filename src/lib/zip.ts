import type { WorkspaceImage } from "@/lib/workspace";
import { outputName } from "@/utils/imageCompression";

const crcTable = Uint32Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit++) value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0);
  return value >>> 0;
});

const crc32 = (bytes: Uint8Array) => {
  let value = 0xffffffff;
  for (const byte of bytes) value = (value >>> 8) ^ crcTable[(value ^ byte) & 0xff];
  return (value ^ 0xffffffff) >>> 0;
};

// Images are already compressed, so store them without recompressing.
export const createImageZip = async (images: WorkspaceImage[]): Promise<Blob> => {
  if (images.length > 65535) throw new Error("Too many images for a ZIP file.");
  const encoder = new TextEncoder();
  const files: ArrayBuffer[] = [];
  const directory: ArrayBuffer[] = [];
  const usedNames = new Set<string>();
  let offset = 0;
  let directorySize = 0;

  for (const image of images) {
    const originalName = outputName(image.file.name, image.format).replace(/[\\/\x00-\x1f]/g, "_");
    let name = originalName;
    let suffix = 2;
    while (usedNames.has(name.toLowerCase())) {
      const dot = originalName.lastIndexOf(".");
      name = originalName.slice(0, dot) + "_" + suffix++ + originalName.slice(dot);
    }
    usedNames.add(name.toLowerCase());
    const nameBytes = encoder.encode(name);
    const data = await image.blob.arrayBuffer();
    if (nameBytes.length > 65535 || offset + data.byteLength + nameBytes.length + 30 > 0xffffffff) {
      throw new Error("These images are too large for a ZIP file.");
    }
    const checksum = crc32(new Uint8Array(data));
    const local = new ArrayBuffer(30 + nameBytes.length);
    const localView = new DataView(local);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(4, 20, true);
    localView.setUint16(6, 0x800, true);
    localView.setUint16(12, 33, true);
    localView.setUint32(14, checksum, true);
    localView.setUint32(18, data.byteLength, true);
    localView.setUint32(22, data.byteLength, true);
    localView.setUint16(26, nameBytes.length, true);
    new Uint8Array(local, 30).set(nameBytes);

    const central = new ArrayBuffer(46 + nameBytes.length);
    const centralView = new DataView(central);
    centralView.setUint32(0, 0x02014b50, true);
    centralView.setUint16(4, 20, true);
    centralView.setUint16(6, 20, true);
    centralView.setUint16(8, 0x800, true);
    centralView.setUint16(14, 33, true);
    centralView.setUint32(16, checksum, true);
    centralView.setUint32(20, data.byteLength, true);
    centralView.setUint32(24, data.byteLength, true);
    centralView.setUint16(28, nameBytes.length, true);
    centralView.setUint32(42, offset, true);
    new Uint8Array(central, 46).set(nameBytes);
    files.push(local, data);
    directory.push(central);
    offset += local.byteLength + data.byteLength;
    directorySize += central.byteLength;
  }

  if (offset + directorySize > 0xffffffff) throw new Error("These images are too large for a ZIP file.");
  const end = new ArrayBuffer(22);
  const endView = new DataView(end);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(8, images.length, true);
  endView.setUint16(10, images.length, true);
  endView.setUint32(12, directorySize, true);
  endView.setUint32(16, offset, true);
  return new Blob([...files, ...directory, end], { type: "application/zip" });
};
