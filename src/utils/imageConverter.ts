// EXPORTS: loadImageFile, convertImage, createObjectURLSafe, revokeObjectURLSafe

import UTIF from 'utif2';
import heic2any from 'heic2any';
import {
  getExtFromFileName,
  getMimeFromExt,
  getExtFromMime,
  isOutputSupported,
} from './format';
import type { OutputFormat } from '@/types/image';

/**
 * 加载图片文件为 Image 对象，支持 TIFF / HEIC / SVG 等浏览器原生不支持的格式
 */
export async function loadImageFile(file: File): Promise<{
  image: HTMLImageElement | null;
  width: number;
  height: number;
  format: string;
}> {
  const ext = getExtFromFileName(file.name);
  const fileFormat = ext || getExtFromMime(file.type);

  // TIFF 格式：使用 UTIF 解码
  if (fileFormat === 'tiff' || fileFormat === 'tif') {
    const buffer = await file.arrayBuffer();
    const ifds = UTIF.decode(buffer);
    if (!ifds || ifds.length === 0) {
      throw new Error('无法解析 TIFF 文件');
    }
    const first = ifds[0];
    UTIF.decodeImage(buffer, first);
    const rgba = UTIF.toRGBA8(first);
    const width = first.width;
    const height = first.height;

    const imageData = new ImageData(new Uint8ClampedArray(rgba), width, height);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('无法创建 Canvas 上下文');
    ctx.putImageData(imageData, 0, 0);

    const dataUrl = canvas.toDataURL('image/png');
    const img = await loadImageFromSrc(dataUrl);
    return { image: img, width, height, format: 'tiff' };
  }

  // HEIC / HEIF 格式：使用 heic2any 前端解码
  if (fileFormat === 'heic' || fileFormat === 'heif') {
    try {
      const result = await heic2any({
        blob: file,
        toType: 'image/png',
      });
      // heic2any 返回 Blob 或 Blob[]（多图时取第一张）
      const pngBlob = Array.isArray(result) ? result[0] : result;
      const url = URL.createObjectURL(pngBlob);
      try {
        const img = await loadImageFromSrc(url);
        return { image: img, width: img.naturalWidth, height: img.naturalHeight, format: 'heic' };
      } finally {
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      throw new Error('HEIC/HEIF 解码失败，文件可能已损坏');
    }
  }

  // SVG 特殊处理
  if (fileFormat === 'svg') {
    const text = await file.text();
    const blob = new Blob([text], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    try {
      const img = await loadImageFromSrc(url);
      return { image: img, width: img.naturalWidth, height: img.naturalHeight, format: 'svg' };
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // 其他浏览器原生支持的格式
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImageFromSrc(url);
    return {
      image: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      format: fileFormat || getExtFromMime(file.type),
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function loadImageFromSrc(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('图片加载失败，文件可能已损坏或格式不支持'));
    img.src = src;
  });
}

/**
 * 将图片转换为指定格式
 */
export async function convertImage(
  file: File,
  targetFormat: OutputFormat,
  quality: number = 0.8,
): Promise<{ blob: Blob; width: number; height: number }> {
  const { image, width, height } = await loadImageFile(file);

  if (!image) {
    throw new Error('图片加载失败');
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法创建 Canvas 上下文');

  // JPG/BMP/ICO/GIF 不支持透明，填充白色背景
  if (
    targetFormat === 'jpg' ||
    targetFormat === 'bmp' ||
    targetFormat === 'ico' ||
    targetFormat === 'gif'
  ) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }

  ctx.drawImage(image, 0, 0, width, height);

  // BMP：手动编码
  if (targetFormat === 'bmp') {
    const imageData = ctx.getImageData(0, 0, width, height);
    const blob = encodeBMP(imageData);
    return { blob, width, height };
  }

  // GIF：手动编码静态 GIF
  if (targetFormat === 'gif') {
    const imageData = ctx.getImageData(0, 0, width, height);
    const blob = encodeGIF(imageData);
    return { blob, width, height };
  }

  // ICO：生成多尺寸 ICO
  if (targetFormat === 'ico') {
    const blob = encodeICO(canvas, ctx, width, height);
    return { blob, width, height };
  }

  // JPG / PNG / WebP / AVIF：使用 Canvas 原生 toBlob
  const mime = getMimeFromExt(targetFormat);
  const supportsNative = isOutputSupported(targetFormat);

  // 如果原生不支持，降级为 PNG
  if (!supportsNative && targetFormat === 'avif') {
    // AVIF 原生不支持时，降级到 WebP，再降级到 PNG
    if (isOutputSupported('webp')) {
      const webpBlob = await canvasToBlob(canvas, 'image/webp', quality);
      return { blob: webpBlob, width, height };
    }
    const pngBlob = await canvasToBlob(canvas, 'image/png', 1);
    return { blob: pngBlob, width, height };
  }

  const blob = await canvasToBlob(canvas, mime, quality);
  return { blob, width, height };
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          if (mime !== 'image/png') {
            canvas.toBlob(
              (pngBlob) => {
                if (pngBlob) resolve(pngBlob);
                else reject(new Error('图片转换失败：浏览器不支持该格式导出'));
              },
              'image/png',
            );
          } else {
            reject(new Error('图片转换失败'));
          }
        }
      },
      mime,
      quality,
    );
  });
}

/**
 * 极简 BMP 编码器（24 位真彩色，自底向上扫描）
 */
function encodeBMP(imageData: ImageData): Blob {
  const { width, height, data } = imageData;
  const rowSize = Math.ceil((width * 3) / 4) * 4;
  const pixelDataSize = rowSize * height;
  const fileSize = 54 + pixelDataSize;

  const buffer = new ArrayBuffer(fileSize);
  const view = new DataView(buffer);

  // BMP 文件头 (14 字节)
  view.setUint8(0, 0x42);
  view.setUint8(1, 0x4d);
  view.setUint32(2, fileSize, true);
  view.setUint16(6, 0, true);
  view.setUint16(8, 0, true);
  view.setUint32(10, 54, true);

  // DIB 信息头 (40 字节 BITMAPINFOHEADER)
  view.setUint32(14, 40, true);
  view.setInt32(18, width, true);
  view.setInt32(22, height, true);
  view.setUint16(26, 1, true);
  view.setUint16(28, 24, true);
  view.setUint32(30, 0, true);
  view.setUint32(34, pixelDataSize, true);
  view.setInt32(38, 2835, true);
  view.setInt32(42, 2835, true);
  view.setUint32(46, 0, true);
  view.setUint32(50, 0, true);

  // 像素数据（BGR 顺序，自底向上，每行 4 字节对齐）
  let offset = 54;
  for (let y = height - 1; y >= 0; y--) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      view.setUint8(offset++, data[idx + 2]);
      view.setUint8(offset++, data[idx + 1]);
      view.setUint8(offset++, data[idx]);
    }
    const padding = rowSize - width * 3;
    for (let p = 0; p < padding; p++) {
      view.setUint8(offset++, 0);
    }
  }

  return new Blob([buffer], { type: 'image/bmp' });
}

/**
 * 极简静态 GIF 编码器（256 色调色板，LZW 压缩）
 * 算法：量化到全局 216 色 Web 安全色 + 256 色调色板
 */
function encodeGIF(imageData: ImageData): Blob {
  const { width, height, data } = imageData;

  // 构建全局调色板：使用 216 色 Web 安全色 (6x6x6 立方体)
  const paletteSize = 256;
  const colorCount = 216;
  const palette: number[] = [];
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        palette.push(Math.round((r / 5) * 255));
        palette.push(Math.round((g / 5) * 255));
        palette.push(Math.round((b / 5) * 255));
      }
    }
  }
  // 填充剩余 40 色为灰色梯度
  for (let i = 0; i < 40; i++) {
    const v = Math.round((i / 39) * 255);
    palette.push(v, v, v);
  }

  // 量化像素
  const indices = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];

    // 找到最近调色板颜色
    let minDist = Infinity;
    let minIdx = 0;
    for (let p = 0; p < colorCount; p++) {
      const pr = palette[p * 3];
      const pg = palette[p * 3 + 1];
      const pb = palette[p * 3 + 2];
      const dr = r - pr;
      const dg = g - pg;
      const db = b - pb;
      const dist = dr * dr + dg * dg + db * db;
      if (dist < minDist) {
        minDist = dist;
        minIdx = p;
      }
    }
    indices[i] = minIdx;
  }

  // LZW 压缩
  const lzwData = lzwEncode(indices, colorCount);

  // 计算文件大小
  const gctSize = paletteSize * 3;
  const imageDataSize = lzwData.length;
  // 图像数据块 = 1字节(LZW最小码长) + N个子块 + 1字节(块终止符)
  let subBlocksSize = 0;
  let remaining = imageDataSize;
  while (remaining > 0) {
    const chunk = Math.min(remaining, 255);
    subBlocksSize += 1 + chunk; // 1 byte size + chunk data
    remaining -= chunk;
  }
  subBlocksSize += 1; // 块终止符 0x00

  const fileSize = 6 + 7 + gctSize + 1 + 9 + subBlocksSize + 1;

  const buffer = new ArrayBuffer(fileSize);
  const view = new DataView(buffer);
  let offset = 0;

  // GIF 签名 (6 字节)
  writeString(view, offset, 'GIF89a');
  offset += 6;

  // 逻辑屏幕描述符 (7 字节)
  view.setUint16(offset, width, true);
  offset += 2;
  view.setUint16(offset, height, true);
  offset += 2;
  // 全局颜色表标志: 1 | 颜色分辨率: 111 | 排序: 0 | GCT 大小: 7 (2^8 = 256色)
  view.setUint8(offset++, 0b11110111);
  view.setUint8(offset++, 0); // 背景色索引
  view.setUint8(offset++, 0); // 像素宽高比

  // 全局颜色表 (256 * 3 = 768 字节)
  for (let i = 0; i < paletteSize * 3; i++) {
    view.setUint8(offset++, palette[i]);
  }

  // 图像描述符 (9 字节 + 图像数据)
  view.setUint8(offset++, 0x2C); // 图像分隔符
  view.setUint16(offset, 0, true); // 左
  offset += 2;
  view.setUint16(offset, 0, true); // 上
  offset += 2;
  view.setUint16(offset, width, true);
  offset += 2;
  view.setUint16(offset, height, true);
  offset += 2;
  view.setUint8(offset++, 0); // 无局部颜色表

  // LZW 最小码长
  const lzwMinCodeSize = 8;
  view.setUint8(offset++, lzwMinCodeSize);

  // 图像数据子块
  let dataOffset = 0;
  while (dataOffset < lzwData.length) {
    const chunkSize = Math.min(lzwData.length - dataOffset, 255);
    view.setUint8(offset++, chunkSize);
    for (let i = 0; i < chunkSize; i++) {
      view.setUint8(offset++, lzwData[dataOffset++]);
    }
  }
  view.setUint8(offset++, 0); // 块终止符

  // GIF 结束符
  view.setUint8(offset++, 0x3B);

  return new Blob([buffer], { type: 'image/gif' });
}

function writeString(view: DataView, offset: number, str: string) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

/**
 * LZW 编码（GIF 格式专用）
 * 输入：索引数组 + 初始颜色数
 * 输出：编码后的字节流（大端码流按字节拼接）
 */
function lzwEncode(indices: Uint8Array, colorCount: number): Uint8Array {
  const minCodeSize = Math.max(2, Math.ceil(Math.log2(colorCount)));
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  const maxCodeSize = 12;

  const output: number[] = [];
  let outputByte = 0;
  let outputBit = 0;

  function writeCode(code: number, codeSize: number) {
    for (let i = 0; i < codeSize; i++) {
      const bit = (code >> i) & 1;
      outputByte |= bit << outputBit;
      outputBit++;
      if (outputBit === 8) {
        output.push(outputByte);
        outputByte = 0;
        outputBit = 0;
      }
    }
  }

  // 初始化字典
  let dictionary = new Map<string, number>();
  let nextCode = 0;
  let codeSize = minCodeSize + 1;

  function resetDict() {
    dictionary = new Map();
    for (let i = 0; i < colorCount; i++) {
      dictionary.set(String.fromCharCode(i), i);
    }
    nextCode = eoiCode + 1;
    codeSize = minCodeSize + 1;
  }

  resetDict();
  writeCode(clearCode, codeSize);

  let current = '';
  for (let i = 0; i < indices.length; i++) {
    const char = String.fromCharCode(indices[i]);
    const combined = current + char;
    if (dictionary.has(combined)) {
      current = combined;
    } else {
      // 输出当前序列编码
      const code = dictionary.get(current);
      if (code !== undefined) writeCode(code, codeSize);
      // 添加新序列到字典
      if (nextCode < (1 << maxCodeSize)) {
        dictionary.set(combined, nextCode++);
        if (nextCode > (1 << codeSize) && codeSize < maxCodeSize) {
          codeSize++;
        }
      } else {
        // 字典满，重置
        writeCode(clearCode, codeSize);
        resetDict();
      }
      current = char;
    }
  }

  // 输出剩余序列
  const lastCode = dictionary.get(current);
  if (lastCode !== undefined) writeCode(lastCode, codeSize);
  writeCode(eoiCode, codeSize);

  // 收尾字节
  if (outputBit > 0) {
    output.push(outputByte);
  }

  return new Uint8Array(output);
}

/**
 * ICO 编码器：生成多尺寸 Windows 图标
 * 包含 16x16、32x32、48x48、64x64、128x128（若原图够大）
 */
function encodeICO(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  srcWidth: number,
  srcHeight: number,
): Blob {
  // ICO 包含的尺寸列表（最大不超过原图）
  const sizes = [16, 32, 48, 64, 128, 256].filter((s) => s <= srcWidth && s <= srcHeight);
  if (sizes.length === 0) sizes.push(Math.min(srcWidth, srcHeight, 256));

  // 准备每个尺寸的 BMP 图像数据
  const entries: {
    size: number;
    imageData: ImageData;
    icoHeaderOffset: number;
  }[] = [];

  // 先计算文件头大小，确定各图像数据偏移
  const icoHeaderSize = 6; // ICONDIR
  const entryHeaderSize = 16; // ICONDIRENTRY × N
  let dataOffset = icoHeaderSize + entryHeaderSize * sizes.length;

  const tempCanvas = document.createElement('canvas');
  const tempCtx = tempCanvas.getContext('2d');
  if (!tempCtx) throw new Error('无法创建临时 Canvas');

  const bmpBuffers: ArrayBuffer[] = [];
  let totalFileSize = dataOffset;

  for (const size of sizes) {
    tempCanvas.width = size;
    tempCanvas.height = size;
    // 白色背景 + 绘制缩放后的图像
    tempCtx.fillStyle = '#ffffff';
    tempCtx.fillRect(0, 0, size, size);
    tempCtx.imageSmoothingEnabled = true;
    tempCtx.imageSmoothingQuality = 'high';

    // 按比例缩放（contain 模式，居中）
    const scale = Math.min(size / srcWidth, size / srcHeight);
    const dw = srcWidth * scale;
    const dh = srcHeight * scale;
    const dx = (size - dw) / 2;
    const dy = (size - dh) / 2;
    tempCtx.drawImage(canvas, dx, dy, dw, dh);

    const imageData = tempCtx.getImageData(0, 0, size, size);
    const bmpBuffer = encodeICOEntryBMP(imageData);

    entries.push({
      size,
      imageData,
      icoHeaderOffset: dataOffset,
    });
    bmpBuffers.push(bmpBuffer);
    totalFileSize += bmpBuffer.byteLength;
    dataOffset += bmpBuffer.byteLength;
  }

  // 组装 ICO 文件
  const buffer = new ArrayBuffer(totalFileSize);
  const view = new DataView(buffer);
  let offset = 0;

  // ICONDIR (6 字节)
  view.setUint16(offset, 0, true); // reserved
  offset += 2;
  view.setUint16(offset, 1, true); // type: 1 = ICO
  offset += 2;
  view.setUint16(offset, entries.length, true); // count
  offset += 2;

  // ICONDIRENTRY (16 字节 × N)
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const bmpBuffer = bmpBuffers[i];
    const size = entry.size;
    view.setUint8(offset++, size === 256 ? 0 : size); // width (0 means 256)
    view.setUint8(offset++, size === 256 ? 0 : size); // height
    view.setUint8(offset++, 0); // color count
    view.setUint8(offset++, 0); // reserved
    view.setUint16(offset, 1, true); // color planes
    offset += 2;
    view.setUint16(offset, 32, true); // bits per pixel
    offset += 2;
    view.setUint32(offset, bmpBuffer.byteLength, true); // size of image data
    offset += 4;
    view.setUint32(offset, entry.icoHeaderOffset, true); // offset
    offset += 4;
  }

  // 图像数据
  for (let i = 0; i < bmpBuffers.length; i++) {
    const src = new Uint8Array(bmpBuffers[i]);
    const dest = new Uint8Array(buffer, offset, src.byteLength);
    dest.set(src);
    offset += src.byteLength;
  }

  return new Blob([buffer], { type: 'image/x-icon' });
}

/**
 * ICO 条目用 BMP：带 AND mask，自底向上，双高度（XOR + AND）
 * 简化版：32 位 ARGB 直接存，AND mask 全 0（即全部可见）
 */
function encodeICOEntryBMP(imageData: ImageData): ArrayBuffer {
  const { width, height, data } = imageData;
  const xorSize = width * height * 4; // 32 位
  // AND mask：每行 4 字节对齐，1 bit per pixel
  const andRowSize = Math.ceil(width / 32) * 4;
  const andSize = andRowSize * height;
  const pixelDataSize = xorSize + andSize;
  const dibHeaderSize = 40;
  const totalSize = dibHeaderSize + pixelDataSize;

  const buffer = new ArrayBuffer(totalSize);
  const view = new DataView(buffer);
  let offset = 0;

  // BITMAPINFOHEADER (40 字节)
  view.setUint32(offset, dibHeaderSize, true);
  offset += 4;
  view.setInt32(offset, width, true);
  offset += 4;
  view.setInt32(offset, height * 2, true); // 双倍高度 = XOR + AND
  offset += 4;
  view.setUint16(offset, 1, true); // planes
  offset += 2;
  view.setUint16(offset, 32, true); // bit count
  offset += 2;
  view.setUint32(offset, 0, true); // compression
  offset += 4;
  view.setUint32(offset, pixelDataSize, true); // size image
  offset += 4;
  view.setInt32(offset, 2835, true); // XPelsPerMeter
  offset += 4;
  view.setInt32(offset, 2835, true); // YPelsPerMeter
  offset += 4;
  view.setUint32(offset, 0, true); // clrUsed
  offset += 4;
  view.setUint32(offset, 0, true); // clrImportant
  offset += 4;

  // XOR mask (自底向上，BGRA 顺序)
  const xorStart = offset;
  for (let y = height - 1; y >= 0; y--) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      view.setUint8(offset++, data[idx + 2]); // B
      view.setUint8(offset++, data[idx + 1]); // G
      view.setUint8(offset++, data[idx]);     // R
      view.setUint8(offset++, data[idx + 3]); // A
    }
  }

  // AND mask (自底向上，1 bit per pixel，0 = 可见，1 = 透明)
  // 简化：全部设为 0（不透明，因为我们填充了白色背景）
  for (let y = height - 1; y >= 0; y--) {
    for (let i = 0; i < andRowSize; i++) {
      view.setUint8(offset++, 0);
    }
  }

  return buffer;
}

export function createObjectURLSafe(blob: Blob): string {
  return URL.createObjectURL(blob);
}

export function revokeObjectURLSafe(url: string | undefined): void {
  if (url) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  }
}
