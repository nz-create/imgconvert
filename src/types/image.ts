// EXPORTS: ImageItemStatus, IImageItem, OutputFormat, IEstimatedSize

export type ImageItemStatus = 'pending' | 'converting' | 'success' | 'error';

export interface IEstimatedSize {
  min: number;
  max: number;
  avg: number;
}

export type OutputFormat =
  | 'jpg'
  | 'png'
  | 'webp'
  | 'bmp'
  | 'gif'
  | 'ico'
  | 'avif';

export interface IImageItem {
  id: string;
  file: File;
  name: string;
  originalFormat: string;
  originalWidth?: number;
  originalHeight?: number;
  originalSize: number;
  status: ImageItemStatus;
  errorMessage?: string;
  outputFormat?: OutputFormat;
  outputWidth?: number;
  outputHeight?: number;
  outputSize?: number;
  outputBlob?: Blob;
  outputUrl?: string;
  previewUrl?: string;
  estimatedSize?: IEstimatedSize | null;
}
