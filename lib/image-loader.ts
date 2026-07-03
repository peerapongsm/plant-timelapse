export interface LoadedImage {
  image: HTMLImageElement;
  width: number;
  height: number;
  objectUrl: string;
}

/**
 * Decode a File in the browser (ObjectURL + <img> decode). Nothing is
 * uploaded anywhere — this stays entirely on-device.
 */
export function loadImageFromFile(file: File): Promise<LoadedImage> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ image: img, width: img.naturalWidth, height: img.naturalHeight, objectUrl });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`โหลดรูป "${file.name}" ไม่สำเร็จ (ไฟล์อาจเสียหายหรือเบราว์เซอร์ไม่รองรับชนิดไฟล์นี้)`));
    };
    img.src = objectUrl;
  });
}
