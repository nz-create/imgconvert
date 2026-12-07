// EXPORTS: packImagesToZip, downloadZip, downloadBlob

import JSZip from 'jszip';
import type { IImageItem } from '@/types/image';

export async function packImagesToZip(items: IImageItem[]): Promise<Blob> {
  const zip = new JSZip();
  const successItems = items.filter((i) => i.status === 'success' && i.outputBlob);

  const nameCount = new Map<string, number>();

  for (const item of successItems) {
    if (!item.outputBlob || !item.outputFormat) continue;

    const baseName = item.name.replace(/\.[^.]+$/, '');
    const ext = item.outputFormat;
    let fileName = `${baseName}.${ext}`;

    const count = nameCount.get(fileName) || 0;
    if (count > 0) {
      fileName = `${baseName}_${count + 1}.${ext}`;
    }
    nameCount.set(fileName, count + 1);

    zip.file(fileName, item.outputBlob);
  }

  return zip.generateAsync({
    type: 'blob',
    compression: 'STORE',
    compressionOptions: { level: 0 },
  });
}

export function downloadZip(blob: Blob, filename: string = 'converted_images.zip'): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
