export type ProcessedPhoto = {
  blob: Blob;
  thumbnailBlob: Blob;
  width: number;
  height: number;
  thumbnailWidth: number;
  thumbnailHeight: number;
};

async function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

function drawResized(img: HTMLImageElement, maxWidth: number): HTMLCanvasElement {
  const ratio = Math.min(1, maxWidth / img.width);
  const width = Math.max(1, Math.round(img.width * ratio));
  const height = Math.max(1, Math.round(img.height * ratio));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas non disponible");
  ctx.drawImage(img, 0, 0, width, height);
  return canvas;
}

function canvasToJpeg(canvas: HTMLCanvasElement, quality = 0.7): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Compression image échouée"));
          return;
        }
        resolve(blob);
      },
      "image/jpeg",
      quality,
    );
  });
}

export async function processPhoto(file: File): Promise<ProcessedPhoto> {
  const image = await loadImage(file);
  const fullCanvas = drawResized(image, 1280);
  const thumbCanvas = drawResized(image, 320);
  const blob = await canvasToJpeg(fullCanvas, 0.7);
  const thumbnailBlob = await canvasToJpeg(thumbCanvas, 0.7);
  return {
    blob,
    thumbnailBlob,
    width: fullCanvas.width,
    height: fullCanvas.height,
    thumbnailWidth: thumbCanvas.width,
    thumbnailHeight: thumbCanvas.height,
  };
}
