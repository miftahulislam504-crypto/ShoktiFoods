export interface ImageInfo {
  width: number;
  height: number;
  mime: "image/png" | "image/jpeg";
}

/** Reads width and height from a PNG or JPEG buffer without any dependency. */
export function readImageInfo(buf: Buffer): ImageInfo {
  if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), mime: "image/png" };
  }
  if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buf.length) {
      if (buf[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      const marker = buf[offset + 1];
      const isFrame =
        marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (isFrame) {
        return { height: buf.readUInt16BE(offset + 5), width: buf.readUInt16BE(offset + 7), mime: "image/jpeg" };
      }
      offset += 2 + buf.readUInt16BE(offset + 2);
    }
  }
  throw new Error("Unsupported image: only PNG and JPEG are read");
}
