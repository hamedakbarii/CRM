import pako from "pako";

const detectMime = (bytes: Uint8Array): string => {
  if (bytes[0] === 0x89 && bytes[1] === 0x50) return "image/png";
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return "image/jpeg";
  if (bytes[0] === 0x47 && bytes[1] === 0x49) return "image/gif";
  if (bytes[0] === 0x52 && bytes[1] === 0x49) return "image/webp";
  if (bytes[0] === 0x42 && bytes[1] === 0x4d) return "image/bmp";
  return "image/png";
};

const decodeServerPicture = (
  raw: string,
): { cleanBase64: string; mime: string } | null => {
  try {
    if (raw.startsWith("data:")) {
      const [meta, base64] = raw.split(",");
      const mime = meta.match(/data:([^;]+)/)?.[1] ?? "image/png";
      return { cleanBase64: base64, mime };
    }

    const bytes = Uint8Array.from(atob(raw), (c) => c.charCodeAt(0));
    const isGzip = bytes[0] === 0x1f && bytes[1] === 0x8b;
    const actual = isGzip ? pako.inflate(bytes) : bytes;

    let binary = "";
    actual.forEach((b) => (binary += String.fromCharCode(b)));
    const cleanBase64 = btoa(binary);

    return { cleanBase64, mime: detectMime(actual) };
  } catch (e) {
    console.error("PICTURE_DECODE_ERROR", e);
    return null;
  }
};

export const pictureToDataUrl = (raw?: string | null): string | null => {
  if (!raw) return null;
  const decoded = decodeServerPicture(raw);
  if (!decoded) return null;
  return `data:${decoded.mime};base64,${decoded.cleanBase64}`;
};

export const pictureToFile = (raw?: string | null): any | null => {
  if (!raw) return null;
  const decoded = decodeServerPicture(raw);
  if (!decoded) return null;
  const ext = decoded.mime.split("/")[1];
  const name = `picture.${ext}`;
  return {
    name,
    type: decoded.mime,
    base64: decoded.cleanBase64,
    path: name,
  };
};
