const maxDimension = 1600;
const webpQuality = 0.82;

export type PreparedImage = { body: Blob; contentType: string; extension: string };

const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

// Images are served straight from Supabase without Vercel's optimizer, so they are
// shrunk in the browser before upload to keep pages light on phones.
export async function prepareImageForUpload(file: File): Promise<PreparedImage> {
  const original = { body: file, contentType: file.type, extension: extensions[file.type] ?? "jpg" };
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    if (!context) return original;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", webpQuality));
    // Some browsers fall back to PNG when WebP encoding is unsupported; keep the original then.
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return original;
    return { body: blob, contentType: "image/webp", extension: "webp" };
  } catch {
    return original;
  }
}
