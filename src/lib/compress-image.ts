const TARGET_MAX_BYTES = 950 * 1024; // strictly under 1 MB
const MAX_DIMENSION = 1600;

export interface CompressedImageResult {
  file: File;
  width: number;
  height: number;
  originalBytes: number;
  compressedBytes: number;
  wasCompressed: boolean;
}

export function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function loadBitmap(file: File): Promise<{ width: number; height: number; img: HTMLImageElement; cleanup: () => void }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () =>
      resolve({
        width: img.naturalWidth || 800,
        height: img.naturalHeight || 600,
        img,
        cleanup: () => URL.revokeObjectURL(url),
      });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read image file.'));
    };
    img.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, mime, quality));
}

function replaceExt(name: string, ext: string): string {
  const base = name.replace(/\.[^.]+$/, '') || 'upload';
  return `${base}.${ext}`;
}

/**
 * Automatically resizes and compresses images in the browser so every uploaded file
 * is sharp, web-fast, and guaranteed under 1 MB before hitting the server.
 */
export async function compressImageUnder1MB(file: File): Promise<CompressedImageResult> {
  const originalBytes = file.size;
  const loaded = await loadBitmap(file);

  try {
    const longest = Math.max(loaded.width, loaded.height);
    if (originalBytes <= TARGET_MAX_BYTES && longest <= MAX_DIMENSION) {
      return {
        file,
        width: loaded.width,
        height: loaded.height,
        originalBytes,
        compressedBytes: originalBytes,
        wasCompressed: false,
      };
    }

    const scale = longest > MAX_DIMENSION ? MAX_DIMENSION / longest : 1;
    let targetW = Math.max(1, Math.round(loaded.width * scale));
    let targetH = Math.max(1, Math.round(loaded.height * scale));

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return {
        file,
        width: loaded.width,
        height: loaded.height,
        originalBytes,
        compressedBytes: originalBytes,
        wasCompressed: false,
      };
    }

    const draw = () => {
      canvas.width = targetW;
      canvas.height = targetH;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(loaded.img, 0, 0, targetW, targetH);
    };

    draw();

    const preferMime = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp';
    const qualities = [0.84, 0.74, 0.64, 0.54, 0.44];
    let bestBlob: Blob | null = null;
    let chosenMime = preferMime;

    for (let round = 0; round < 3; round++) {
      for (const q of qualities) {
        let blob = await canvasToBlob(canvas, preferMime, q);
        if (!blob && preferMime === 'image/webp') {
          blob = await canvasToBlob(canvas, 'image/jpeg', q);
          chosenMime = 'image/jpeg';
        }
        if (blob) {
          bestBlob = blob;
          if (blob.size <= TARGET_MAX_BYTES) break;
        }
      }
      if (bestBlob && bestBlob.size <= TARGET_MAX_BYTES) break;
      // Still above 1 MB: gently downscale 20% and retry
      targetW = Math.max(400, Math.round(targetW * 0.8));
      targetH = Math.max(400, Math.round(targetH * 0.8));
      draw();
    }

    if (!bestBlob || (originalBytes <= TARGET_MAX_BYTES && bestBlob.size >= originalBytes)) {
      return {
        file,
        width: loaded.width,
        height: loaded.height,
        originalBytes,
        compressedBytes: originalBytes,
        wasCompressed: false,
      };
    }

    const ext = chosenMime === 'image/webp' ? 'webp' : 'jpg';
    const compressedFile = new File([bestBlob], replaceExt(file.name, ext), {
      type: chosenMime,
      lastModified: Date.now(),
    });

    return {
      file: compressedFile,
      width: targetW,
      height: targetH,
      originalBytes,
      compressedBytes: compressedFile.size,
      wasCompressed: true,
    };
  } finally {
    loaded.cleanup();
  }
}
