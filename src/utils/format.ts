// EXPORTS: INPUT_FORMATS, OUTPUT_FORMATS, OUTPUT_FORMAT_LABELS, OUTPUT_FORMAT_DESCRIPTIONS, MIME_TO_EXT, EXT_TO_MIME, isLossyFormat, isOutputSupported, getExtFromMime, getMimeFromExt, getExtFromFileName, getInputFormatInfo

import type { OutputFormat } from '@/types/image';

export interface InputFormatInfo {
  ext: string;
  label: string;
  mime: string;
  /** 浏览器原生支持解码 */
  nativeSupport: boolean;
  /** 解码说明（若不支持原生，说明依赖的库或方案） */
  note?: string;
}

export const INPUT_FORMATS: InputFormatInfo[] = [
  { ext: 'jpg', label: 'JPEG', mime: 'image/jpeg', nativeSupport: true },
  { ext: 'jpeg', label: 'JPEG', mime: 'image/jpeg', nativeSupport: true },
  { ext: 'png', label: 'PNG', mime: 'image/png', nativeSupport: true },
  { ext: 'webp', label: 'WebP', mime: 'image/webp', nativeSupport: true },
  { ext: 'gif', label: 'GIF', mime: 'image/gif', nativeSupport: true },
  { ext: 'bmp', label: 'BMP', mime: 'image/bmp', nativeSupport: true },
  { ext: 'tiff', label: 'TIFF', mime: 'image/tiff', nativeSupport: false, note: '使用 UTIF.js 前端解码' },
  { ext: 'tif', label: 'TIFF', mime: 'image/tiff', nativeSupport: false, note: '使用 UTIF.js 前端解码' },
  { ext: 'ico', label: 'ICO', mime: 'image/x-icon', nativeSupport: true },
  { ext: 'svg', label: 'SVG', mime: 'image/svg+xml', nativeSupport: true, note: '矢量图，转位图时按画布栅格化' },
  { ext: 'avif', label: 'AVIF', mime: 'image/avif', nativeSupport: false, note: '依赖浏览器原生 AVIF 解码支持（现代浏览器支持）' },
  { ext: 'heic', label: 'HEIC', mime: 'image/heic', nativeSupport: false, note: 'iOS 照片常用格式，使用 heic2any 前端解码' },
  { ext: 'heif', label: 'HEIF', mime: 'image/heif', nativeSupport: false, note: '与 HEIC 同属 HEIF 容器格式' },
];

export const OUTPUT_FORMATS: OutputFormat[] = [
  'jpg',
  'png',
  'webp',
  'avif',
  'gif',
  'bmp',
  'ico',
];

export const OUTPUT_FORMAT_LABELS: Record<OutputFormat, string> = {
  jpg: 'JPEG',
  png: 'PNG',
  webp: 'WebP',
  avif: 'AVIF',
  gif: 'GIF',
  bmp: 'BMP',
  ico: 'ICO',
};

export const OUTPUT_FORMAT_DESCRIPTIONS: Record<OutputFormat, string> = {
  jpg: '有损压缩，兼容性最好，适合照片',
  png: '无损压缩，支持透明，适合图标和截图',
  webp: '体积小、质量好，适合网页和移动端',
  avif: '新一代格式，压缩率最高，现代浏览器支持',
  gif: '支持动画（仅取首帧），适合简单图形',
  bmp: '无损无压缩，体积大，适合老系统兼容',
  ico: 'Windows 图标格式，多尺寸打包',
};

/** 格式分类 */
export const OUTPUT_FORMAT_CATEGORY: Record<OutputFormat, 'lossy' | 'lossless' | 'special'> = {
  jpg: 'lossy',
  webp: 'lossy',
  avif: 'lossy',
  png: 'lossless',
  bmp: 'lossless',
  gif: 'lossless',
  ico: 'special',
};

export const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/bmp': 'bmp',
  'image/tiff': 'tiff',
  'image/x-icon': 'ico',
  'image/vnd.microsoft.icon': 'ico',
  'image/svg+xml': 'svg',
  'image/heic': 'heic',
  'image/heif': 'heif',
};

export const EXT_TO_MIME: Record<string, string> = {};
for (const f of INPUT_FORMATS) {
  EXT_TO_MIME[f.ext] = f.mime;
}

export function isLossyFormat(format: OutputFormat): boolean {
  return OUTPUT_FORMAT_CATEGORY[format] === 'lossy';
}

/**
 * 检测当前浏览器是否支持输出指定格式
 * 基于 canvas.toBlob 的实际支持情况动态判断
 */
let supportCache: Record<string, boolean | null> | null = null;

function detectFormatSupport(): Record<string, boolean> {
  if (typeof document === 'undefined') return {};
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;

  const mimes = [
    ['jpg', 'image/jpeg'],
    ['png', 'image/png'],
    ['webp', 'image/webp'],
    ['avif', 'image/avif'],
    ['gif', 'image/gif'],
    ['bmp', 'image/bmp'],
  ] as const;

  const result: Record<string, boolean> = {};
  for (const [fmt, mime] of mimes) {
    try {
      const dataUrl = canvas.toDataURL(mime);
      result[fmt] = dataUrl.startsWith(`data:${mime}`);
    } catch {
      result[fmt] = false;
    }
  }
  // ICO 用纯 JS 编码，始终支持
  result.ico = true;
  // BMP 用纯 JS 编码，始终支持（即使 canvas 不原生支持）
  result.bmp = true;
  // GIF 用纯 JS 编码，始终支持（导出静态 GIF）
  result.gif = true;

  return result;
}

export function isOutputSupported(format: OutputFormat): boolean {
  if (!supportCache) {
    supportCache = detectFormatSupport();
  }
  return supportCache[format] ?? false;
}

export function getExtFromMime(mime: string): string {
  return MIME_TO_EXT[mime] || mime.split('/')[1] || 'unknown';
}

export function getMimeFromExt(ext: string): string {
  return EXT_TO_MIME[ext.toLowerCase()] || `image/${ext}`;
}

export function getExtFromFileName(name: string): string {
  const parts = name.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
}

export function getInputFormatInfo(ext: string): InputFormatInfo | undefined {
  return INPUT_FORMATS.find((f) => f.ext === ext.toLowerCase());
}
