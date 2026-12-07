// EXPORTS: estimateOutputSize, formatBytes, EstimatedSize

import { isLossyFormat } from './format';
import type { OutputFormat } from '@/types/image';

export interface EstimatedSize {
  min: number;
  max: number;
  avg: number;
}

/**
 * 估算转换后图片文件大小（字节）
 * 有损格式：基于像素数 × 质量参数 × 每像素位估算
 * 无损/位图：基于像素数 × 固定 bpp 给出区间
 */
export function estimateOutputSize(
  width: number | undefined,
  height: number | undefined,
  originalSize: number,
  originalFormat: string,
  targetFormat: OutputFormat,
  quality: number,
): EstimatedSize | null {
  const pixels = (width || 0) * (height || 0);
  if (pixels <= 0) {
    // 没有尺寸信息时，基于原文件大小做粗略估算
    return estimateByOriginal(originalSize, originalFormat, targetFormat, quality);
  }

  // 有损格式：JPG / WebP / AVIF
  if (isLossyFormat(targetFormat)) {
    // JPG 质量 0.8 时大约 0.5-1.5 bits/pixel
    // WebP 比 JPG 小 25-35%
    // AVIF 比 WebP 小 20-30%
    let baseBppMin = 0.3;
    let baseBppMax = 1.2;

    if (targetFormat === 'webp') {
      baseBppMin *= 0.7;
      baseBppMax *= 0.65;
    }
    if (targetFormat === 'avif') {
      baseBppMin *= 0.5;
      baseBppMax *= 0.45;
    }

    // 质量因子：质量 0.1 → 约 0.15x，质量 1.0 → 约 2.5x（非线性）
    const qFactor = qualityPowerFactor(quality);
    const bppMin = baseBppMin * qFactor;
    const bppMax = baseBppMax * qFactor;
    const bppAvg = (bppMin + bppMax) / 2;

    return {
      min: Math.round((pixels * bppMin) / 8),
      max: Math.round((pixels * bppMax) / 8),
      avg: Math.round((pixels * bppAvg) / 8),
    };
  }

  // PNG：无损，压缩率取决于内容复杂度
  if (targetFormat === 'png') {
    const bppMin = 1.0;
    const bppMax = 5.0;
    const bppAvg = 2.5;
    return {
      min: Math.round((pixels * bppMin) / 8),
      max: Math.round((pixels * bppMax) / 8),
      avg: Math.round((pixels * bppAvg) / 8),
    };
  }

  // GIF：256 色，LZW 压缩
  if (targetFormat === 'gif') {
    const bppMin = 0.5;
    const bppMax = 4.0;
    const bppAvg = 1.5;
    return {
      min: Math.round((pixels * bppMin) / 8),
      max: Math.round((pixels * bppMax) / 8),
      avg: Math.round((pixels * bppAvg) / 8),
    };
  }

  // BMP：24 位真彩色，无压缩
  if (targetFormat === 'bmp') {
    const bpp = 24;
    const rowSize = Math.ceil((width! * 3) / 4) * 4;
    const pixelSize = rowSize * height!;
    const total = 54 + pixelSize;
    return { min: total, max: total, avg: total };
  }

  // ICO：多尺寸打包，取最大尺寸并加上小头
  if (targetFormat === 'ico') {
    const sizes = [16, 32, 48, 64, 128, 256].filter((s) => s <= (width || 0) && s <= (height || 0));
    if (sizes.length === 0) sizes.push(32);
    let total = 0;
    for (const s of sizes) {
      total += 40 + s * s * 4 + Math.ceil(s / 32) * 4 * s; // 头 + 32bit XOR + AND mask
    }
    total += 6 + sizes.length * 16; // ICO 头 + 目录项
    return { min: total, max: total, avg: total };
  }

  return null;
}

/**
 * 质量因子：非线性映射
 * quality 0.1 → ~0.1
 * quality 0.5 → ~0.6
 * quality 0.8 → ~1.0（基准）
 * quality 1.0 → ~2.5
 */
function qualityPowerFactor(quality: number): number {
  return Math.pow(quality / 0.8, 2.2);
}

function estimateByOriginal(
  originalSize: number,
  originalFormat: string,
  targetFormat: OutputFormat,
  quality: number,
): EstimatedSize | null {
  if (!originalSize) return null;

  const fmt = originalFormat.toLowerCase();

  // 同格式转换：取决于质量
  if (
    (fmt === 'jpg' || fmt === 'jpeg') && targetFormat === 'jpg'
  ) {
    const factor = qualityPowerFactor(quality);
    return {
      min: Math.round(originalSize * factor * 0.8),
      max: Math.round(originalSize * factor * 1.2),
      avg: Math.round(originalSize * factor),
    };
  }

  if (fmt === 'png' && targetFormat === 'png') {
    return {
      min: Math.round(originalSize * 0.9),
      max: Math.round(originalSize * 1.1),
      avg: originalSize,
    };
  }

  // 跨格式粗略比例
  let ratioMin = 0.3;
  let ratioMax = 1.5;
  let ratioAvg = 0.8;

  if (targetFormat === 'jpg' || targetFormat === 'webp' || targetFormat === 'avif') {
    const qFactor = qualityPowerFactor(quality);
    ratioMin *= qFactor;
    ratioMax *= qFactor;
    ratioAvg *= qFactor;
    if (targetFormat === 'webp') {
      ratioMin *= 0.7;
      ratioMax *= 0.7;
      ratioAvg *= 0.7;
    }
    if (targetFormat === 'avif') {
      ratioMin *= 0.5;
      ratioMax *= 0.5;
      ratioAvg *= 0.5;
    }
  } else if (targetFormat === 'bmp') {
    ratioMin = 2;
    ratioMax = 10;
    ratioAvg = 5;
  } else if (targetFormat === 'png') {
    ratioMin = 0.5;
    ratioMax = 3;
    ratioAvg = 1.2;
  } else if (targetFormat === 'gif') {
    ratioMin = 0.3;
    ratioMax = 2;
    ratioAvg = 0.8;
  } else if (targetFormat === 'ico') {
    ratioMin = 0.5;
    ratioMax = 3;
    ratioAvg = 1.0;
  }

  return {
    min: Math.round(originalSize * ratioMin),
    max: Math.round(originalSize * ratioMax),
    avg: Math.round(originalSize * ratioAvg),
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
