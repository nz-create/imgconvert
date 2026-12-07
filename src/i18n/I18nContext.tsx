import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

// EXPORTS: I18nProvider, useI18n, t, FAQ_DICTIONARIES, FORMAT_DICTIONARIES

export type LanguageCode = 'zh-CN' | 'zh-TW' | 'en' | 'ja' | 'ko' | 'es';

const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  'zh-CN': '简体中文',
  'zh-TW': '繁體中文',
  en: 'English',
  ja: '日本語',
  ko: '한국어',
  es: 'Español',
};

interface I18nContextValue {
  lang: LanguageCode;
  setLang: (lang: LanguageCode) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  languageNames: Record<LanguageCode, string>;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const STORAGE_KEY = 'img-convert:language';

function getSavedLanguage(): LanguageCode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (
      saved === 'zh-CN' ||
      saved === 'zh-TW' ||
      saved === 'en' ||
      saved === 'ja' ||
      saved === 'ko' ||
      saved === 'es'
    )
      return saved;
  } catch {
    /* noop */
  }
  // 浏览器语言推断
  if (typeof navigator !== 'undefined') {
    const nav = navigator.language?.toLowerCase() || '';
    if (nav.startsWith('zh-tw') || nav.startsWith('zh-hk')) return 'zh-TW';
    if (nav.startsWith('zh')) return 'zh-CN';
    if (nav.startsWith('ja')) return 'ja';
    if (nav.startsWith('ko')) return 'ko';
    if (nav.startsWith('es')) return 'es';
    if (nav.startsWith('en')) return 'en';
  }
  return 'zh-CN';
}

// 全局 UI 字典
const DICTIONARIES: Record<LanguageCode, Record<string, string>> = {
  'zh-CN': {
    // 介绍页
    'landing.eyebrow': '纯本地离线 · 9 种格式互转',
    'landing.tagline': '浏览器本地批量转换图片格式，不上传、不等待',
    'landing.desc':
      'JPG、PNG、WebP、TIFF、HEIC、AVIF 等常见格式互转，一次处理多张，全程在你的设备上完成。',
    'landing.cta.start': '开始转换',
    'landing.cta.learn': '了解核心能力',
    'landing.capabilities.title': '核心能力',
    'landing.capabilities.desc': '把转换流程里真正费时的环节做得更省心。',
    'landing.cap.formats.title': '9 种格式互转',
    'landing.cap.formats.desc': '读取 TIFF、HEIC、AVIF 等特殊格式，输出 JPG、PNG、WebP、ICO 等常用格式。',
    'landing.cap.batch.title': '批量处理',
    'landing.cap.batch.desc': '一次选择多张图片，统一格式与质量，逐个转换并汇总进度。',
    'landing.cap.estimate.title': '转换前预估',
    'landing.cap.estimate.desc': '转换前给出输出体积区间，方便判断画质与体积的平衡点。',
    'landing.cap.preview.title': '预览对比',
    'landing.cap.preview.desc': '逐张对比原始与输出的尺寸、体积变化，结果一眼看清。',
    'landing.cap.offline.title': '离线本地处理',
    'landing.cap.offline.desc': '图片不离开浏览器，断网也能用，敏感素材同样放心。',
    'landing.cap.quality.title': '质量可调',
    'landing.cap.quality.desc': '有损格式支持 10%–100% 质量调节，并提供三档快捷预设。',
    'landing.formats.title': '支持的格式',
    'landing.formats.desc': '常见图片格式几乎都能读取，输出覆盖网页与日常使用场景。',
    'landing.formats.input': '输入',
    'landing.formats.output': '输出',
    'landing.steps.title': '使用步骤',
    'landing.steps.desc': '四步完成批量转换，无需安装任何软件。',
    'landing.privacy.title': '图片不上传，全程本地处理',
    'landing.privacy.desc': '转换逻辑完全运行在你的浏览器里，服务器不接收、不存储任何图片。',
    'landing.privacy.point1': '无上传、无账号、无额度限制',
    'landing.privacy.point2': '断网环境同样可以转换',
    'landing.privacy.point3': '关闭页面即清空，不留痕迹',
    'landing.cta.title': '现在开始转换图片格式',
    'landing.cta.desc': '打开操作页，上传图片后即可开始批量转换。',
    'convert.toolbar.back': '返回介绍页',

    // 汇总面板
    'summary.title': '转换汇总',

    // 品牌 / Hero
    'brand.name': 'imgConvert',
    'hero.title': '图片格式批量转换器',
    'hero.subtitle':
      '支持 TIFF、JPG、PNG、WebP、GIF、BMP、SVG、AVIF 等常见格式互转，一键批量处理，全程在浏览器本地完成，保护隐私安全。',
    'hero.safetyBadge': '纯本地离线 · 图片不上传',
    'hero.safetyBadgeShort': '离线运行',
    'hero.features.noInstall': '无需安装',
    'hero.features.privacy': '隐私安全',
    'hero.features.unlimited': '不限数量',
    'hero.features.formats': '9 种格式互转',
    'hero.step.1.title': '选择图片',
    'hero.step.1.desc': '拖拽或点击上传',
    'hero.step.2.title': '选格式',
    'hero.step.2.desc': '目标格式+质量',
    'hero.step.3.title': '一键转换',
    'hero.step.3.desc': '批量本地处理',
    'hero.step.4.title': '下载结果',
    'hero.step.4.desc': '单张或打包',
    'hero.stepsAria': '操作步骤',
    'hero.featuresAria': '核心特性',

    // 上传区
    'upload.heading': '图片上传区',
    'upload.clickToSelect': '点击选择图片',
    'upload.dragHint': '，或拖拽到此处',
    'upload.mobileHint': '手机端点击上方区域选择照片',
    'upload.supportedFormats': '支持 {n} 种格式',
    'upload.selectedCount': '已选择 {n} 张图片',
    'upload.originalSize': '原始 {size}',
    'upload.estimatedSize': '预估 {format}：{min} ~ {max}',
    'upload.estimateInfo': '预估大小仅供参考，实际以转换结果为准。',
    'upload.clearAll': '清空全部',
    'upload.remove': '移除',
    'upload.preview': '预览',
    'upload.selectFiles': '选择要转换的图片文件',
    'upload.moreFormats': ' 等 {n} 种',

    // 配置区
    'config.title': '转换设置',
    'config.aboutFormat': '查看输出格式说明',
    'config.aboutFormat.title': '关于输出格式',
    'config.aboutFormat.body':
      '所有格式均在浏览器本地转换，图片不会上传服务器。部分格式（如 AVIF）需浏览器原生支持，不支持时会自动降级为 WebP 或 PNG。',
    'config.targetFormat': '目标格式',
    'config.quality': '图片质量',
    'config.willFallback': '将降级',
    'config.quickQuality.small': '小体积',
    'config.quickQuality.balanced': '均衡',
    'config.quickQuality.high': '高质量',
    'config.lossy.qualityNotApplicableIco': 'ICO 格式不支持质量调节，将自动生成最佳画质多尺寸图标',
    'config.lossy.qualityNotApplicable': '无损格式不支持质量调节，将以最佳画质输出',
    'config.safetyNote':
      '所有转换均在<span className="font-medium">浏览器本地完成</span>，图片不会上传到任何服务器，转换后文件仅保存在当前页面。',
    'config.startConvert': '开始批量转换',
    'config.converting': '正在转换...（{n} 张完成）',
    'config.pleaseSelect': '请先选择图片',
    'config.uploadHint': '上传图片后即可开始转换',

    // 格式相关徽章 / 类别
    'formatCategory.lossy': '有损压缩',
    'formatCategory.lossless': '无损压缩',
    'formatCategory.special': '特殊格式',
    'formatCategory.needsFallback': '需降级',
    'config.formatHint.lossy': '有损压缩格式，文件更小，可调节质量平衡体积与画质',
    'config.formatHint.ico': 'ICO 图标格式，将自动生成多尺寸图标包',
    'config.formatHint.lossless': '无损压缩格式，保留原始画质，文件体积较大',
    'config.qualityAria': '图片质量',
    'config.quickAria': '质量快捷选择',

    // 结果列表
    'results.title': '转换结果',
    'results.downloadAll': '全部下载',
    'results.downloadAllShort': 'ZIP',
    'results.downloadAllAria': '下载全部 {n} 张已转换图片，打包为 ZIP',
    'results.empty.title': '暂无转换结果',
    'results.empty.desc': '上传图片并开始转换后，结果将显示在此处',
    'results.original': '原始：',
    'results.output': '输出：',
    'results.estimated': '预估 {format}：',
    'results.size': '大小：',
    'results.deviation': '偏差 {p}',
    'results.preview': '预览',
    'results.download': '下载',
    'results.status.pending': '待转换',
    'results.status.converting': '转换中',
    'results.status.success': '成功',
    'results.status.error': '失败',
    'results.error.title': '转换失败：{msg}',
    'results.error.titleShort': '失败：{msg}',
    'results.listAria': '转换结果列表，共 {total} 张图片，其中 {success} 张成功',

    // FAQ
    'faq.title': '常见问题',

    // 页脚
    'footer.about.title': '关于工具',
    'footer.about.body':
      '纯前端图片格式转换工具，全程在浏览器本地运行，图片不会上传到任何服务器，保护您的隐私安全。',
    'footer.formats.title': '支持格式',
    'footer.formats.body':
      'TIFF、JPG、PNG、WebP、GIF、BMP、SVG、AVIF、ICO 等多种常见图片格式互转。',
    'footer.features.title': '主要功能',
    'footer.features.batch': '批量图片格式转换',
    'footer.features.quality': '质量参数可调',
    'footer.features.preview': '前后效果对比预览',
    'footer.features.zip': 'ZIP 打包下载',
    'footer.copyright': '© {year} imgConvert · 纯本地离线运行 · 保护隐私安全',

    // 语言切换
    'lang.select': '选择语言',
    'lang.current': '当前语言',

    // 状态播报（无障碍）
    'a11y.startConvert': '开始转换 {n} 张图片',
    'a11y.convertCancelled': '转换已取消',
    'a11y.convertComplete': '转换完成：成功 {success} 张{failedSuffix}',
    'a11y.convertFailedSuffix': '，失败 {n} 张',
    'a11y.packing': '正在打包 ZIP，请稍候',
    'a11y.packDone': '打包完成，已开始下载',
    'a11y.packFailed': '打包失败，请稍后重试',

    // 404
    'notFound.title': '页面未找到',
    'notFound.desc': '抱歉，您访问的页面不存在。',
    'notFound.back': '返回首页',

    // 图片预览
    'preview.original': '原图',
    'preview.compare': '对比',
    'preview.output': '结果',
    'preview.close': '关闭预览',
    'preview.prev': '上一张',
    'preview.next': '下一张',
    'preview.download': '下载当前图片',
  },

  'zh-TW': {
    'landing.eyebrow': '純本機離線 · 9 種格式互轉',
    'landing.tagline': '瀏覽器本機批次轉換圖片格式，不上傳、不等待',
    'landing.desc':
      'JPG、PNG、WebP、TIFF、HEIC、AVIF 等常見格式互轉，一次處理多張，全程在你的裝置上完成。',
    'landing.cta.start': '開始轉換',
    'landing.cta.learn': '了解核心能力',
    'landing.capabilities.title': '核心能力',
    'landing.capabilities.desc': '把轉換流程中真正耗時的環節變得更省心。',
    'landing.cap.formats.title': '9 種格式互轉',
    'landing.cap.formats.desc': '讀取 TIFF、HEIC、AVIF 等特殊格式，輸出 JPG、PNG、WebP、ICO 等常用格式。',
    'landing.cap.batch.title': '批次處理',
    'landing.cap.batch.desc': '一次選擇多張圖片，統一格式與品質，逐個轉換並彙總進度。',
    'landing.cap.estimate.title': '轉換前預估',
    'landing.cap.estimate.desc': '轉換前給出輸出容量區間，方便判斷畫質與容量的平衡點。',
    'landing.cap.preview.title': '預覽對比',
    'landing.cap.preview.desc': '逐張對比原始與輸出的尺寸、容量變化，結果一眼看清。',
    'landing.cap.offline.title': '離線本機處理',
    'landing.cap.offline.desc': '圖片不離開瀏覽器，斷網也能用，敏感素材同樣放心。',
    'landing.cap.quality.title': '品質可調',
    'landing.cap.quality.desc': '有損格式支援 10%–100% 品質調節，並提供三檔快捷預設。',
    'landing.formats.title': '支援的格式',
    'landing.formats.desc': '常見圖片格式幾乎都能讀取，輸出覆蓋網頁與日常使用場景。',
    'landing.formats.input': '輸入',
    'landing.formats.output': '輸出',
    'landing.steps.title': '使用步驟',
    'landing.steps.desc': '四步完成批次轉換，無需安裝任何軟體。',
    'landing.privacy.title': '圖片不上傳，全程本機處理',
    'landing.privacy.desc': '轉換邏輯完全執行在你的瀏覽器中，伺服器不接收、不儲存任何圖片。',
    'landing.privacy.point1': '無上傳、無帳號、無額度限制',
    'landing.privacy.point2': '斷網環境同樣可以轉換',
    'landing.privacy.point3': '關閉頁面即清空，不留痕跡',
    'landing.cta.title': '現在開始轉換圖片格式',
    'landing.cta.desc': '打開操作頁，上傳圖片後即可開始批次轉換。',
    'convert.toolbar.back': '返回介紹頁',

    'summary.title': '轉換彙總',

    'brand.name': 'imgConvert',
    'hero.title': '圖片格式批次轉換器',
    'hero.subtitle':
      '支援 TIFF、JPG、PNG、WebP、GIF、BMP、SVG、AVIF 等常見格式互轉，一鍵批次處理，全程在瀏覽器本機完成，保護隱私安全。',
    'hero.safetyBadge': '純本機離線 · 圖片不上傳',
    'hero.safetyBadgeShort': '離線運行',
    'hero.features.noInstall': '無需安裝',
    'hero.features.privacy': '隱私安全',
    'hero.features.unlimited': '不限數量',
    'hero.features.formats': '9 種格式互轉',
    'hero.step.1.title': '選擇圖片',
    'hero.step.1.desc': '拖曳或點擊上傳',
    'hero.step.2.title': '選格式',
    'hero.step.2.desc': '目標格式+品質',
    'hero.step.3.title': '一鍵轉換',
    'hero.step.3.desc': '批次本機處理',
    'hero.step.4.title': '下載結果',
    'hero.step.4.desc': '單張或打包',
    'hero.stepsAria': '操作步驟',
    'hero.featuresAria': '核心特性',

    'upload.heading': '圖片上傳區',
    'upload.clickToSelect': '點擊選擇圖片',
    'upload.dragHint': '，或拖曳到此處',
    'upload.mobileHint': '手機端點擊上方區域選擇照片',
    'upload.supportedFormats': '支援 {n} 種格式',
    'upload.selectedCount': '已選擇 {n} 張圖片',
    'upload.originalSize': '原始 {size}',
    'upload.estimatedSize': '預估 {format}：{min} ~ {max}',
    'upload.estimateInfo': '預估大小僅供參考，實際以轉換結果為準。',
    'upload.clearAll': '清空全部',
    'upload.remove': '移除',
    'upload.preview': '預覽',
    'upload.selectFiles': '選擇要轉換的圖片檔案',
    'upload.moreFormats': ' 等 {n} 種',

    'config.title': '轉換設定',
    'config.aboutFormat': '查看輸出格式說明',
    'config.aboutFormat.title': '關於輸出格式',
    'config.aboutFormat.body':
      '所有格式均在瀏覽器本機轉換，圖片不會上傳伺服器。部分格式（如 AVIF）需瀏覽器原生支援，不支援時會自動降級為 WebP 或 PNG。',
    'config.targetFormat': '目標格式',
    'config.quality': '圖片品質',
    'config.willFallback': '將降級',
    'config.quickQuality.small': '小體積',
    'config.quickQuality.balanced': '均衡',
    'config.quickQuality.high': '高品質',
    'config.lossy.qualityNotApplicableIco': 'ICO 格式不支援品質調節，將自動生成最佳畫質多尺寸圖示',
    'config.lossy.qualityNotApplicable': '無損格式不支援品質調節，將以最佳畫質輸出',
    'config.safetyNote':
      '所有轉換均在<span className="font-medium">瀏覽器本機完成</span>，圖片不會上傳到任何伺服器，轉換後檔案僅保存在目前頁面。',
    'config.startConvert': '開始批次轉換',
    'config.converting': '正在轉換...（{n} 張完成）',
    'config.pleaseSelect': '請先選擇圖片',
    'config.uploadHint': '上傳圖片後即可開始轉換',

    'formatCategory.lossy': '有損壓縮',
    'formatCategory.lossless': '無損壓縮',
    'formatCategory.special': '特殊格式',
    'formatCategory.needsFallback': '需降級',
    'config.formatHint.lossy': '有損壓縮格式，檔案更小，可調節品質平衡體積與畫質',
    'config.formatHint.ico': 'ICO 圖示格式，將自動產生多尺寸圖示包',
    'config.formatHint.lossless': '無損壓縮格式，保留原始畫質，檔案體積較大',
    'config.qualityAria': '圖片品質',
    'config.quickAria': '品質快捷選擇',

    'results.title': '轉換結果',
    'results.downloadAll': '全部下載',
    'results.downloadAllShort': 'ZIP',
    'results.downloadAllAria': '下載全部 {n} 張已轉換圖片，打包為 ZIP',
    'results.empty.title': '暫無轉換結果',
    'results.empty.desc': '上傳圖片並開始轉換後，結果將顯示在此處',
    'results.original': '原始：',
    'results.output': '輸出：',
    'results.estimated': '預估 {format}：',
    'results.size': '大小：',
    'results.deviation': '偏差 {p}',
    'results.preview': '預覽',
    'results.download': '下載',
    'results.status.pending': '待轉換',
    'results.status.converting': '轉換中',
    'results.status.success': '成功',
    'results.status.error': '失敗',
    'results.error.title': '轉換失敗：{msg}',
    'results.error.titleShort': '失敗：{msg}',
    'results.listAria': '轉換結果列表，共 {total} 張圖片，其中 {success} 張成功',

    'faq.title': '常見問題',

    'footer.about.title': '關於工具',
    'footer.about.body':
      '純前端圖片格式轉換工具，全程在瀏覽器本機執行，圖片不會上傳到任何伺服器，保護您的隱私安全。',
    'footer.formats.title': '支援格式',
    'footer.formats.body': 'TIFF、JPG、PNG、WebP、GIF、BMP、SVG、AVIF、ICO 等多種常見圖片格式互轉。',
    'footer.features.title': '主要功能',
    'footer.features.batch': '批次圖片格式轉換',
    'footer.features.quality': '品質參數可調',
    'footer.features.preview': '前後效果對比預覽',
    'footer.features.zip': 'ZIP 打包下載',
    'footer.copyright': '© {year} imgConvert · 純本機離線執行 · 保護隱私安全',

    'lang.select': '選擇語言',
    'lang.current': '目前語言',

    'a11y.startConvert': '開始轉換 {n} 張圖片',
    'a11y.convertCancelled': '轉換已取消',
    'a11y.convertComplete': '轉換完成：成功 {success} 張{failedSuffix}',
    'a11y.convertFailedSuffix': '，失敗 {n} 張',
    'a11y.packing': '正在打包 ZIP，請稍候',
    'a11y.packDone': '打包完成，已開始下載',
    'a11y.packFailed': '打包失敗，請稍後重試',

    'notFound.title': '頁面未找到',
    'notFound.desc': '抱歉，您造訪的頁面不存在。',
    'notFound.back': '返回首頁',

    'preview.original': '原圖',
    'preview.compare': '對比',
    'preview.output': '結果',
    'preview.close': '關閉預覽',
    'preview.prev': '上一張',
    'preview.next': '下一張',
    'preview.download': '下載目前圖片',
  },

  en: {
    'landing.eyebrow': '100% local · 9 formats',
    'landing.tagline': 'Batch-convert image formats in your browser — no uploads, no waiting',
    'landing.desc':
      'Convert between JPG, PNG, WebP, TIFF, HEIC, AVIF and more. Handle many images at once, entirely on your device.',
    'landing.cta.start': 'Start converting',
    'landing.cta.learn': 'See what it does',
    'landing.capabilities.title': 'What it does',
    'landing.capabilities.desc': 'The slow parts of format conversion, handled for you.',
    'landing.cap.formats.title': '9 formats',
    'landing.cap.formats.desc': 'Reads TIFF, HEIC and AVIF, writes JPG, PNG, WebP, ICO and more.',
    'landing.cap.batch.title': 'Batch processing',
    'landing.cap.batch.desc': 'Pick many images at once, apply one format and quality, convert them all.',
    'landing.cap.estimate.title': 'Size estimate',
    'landing.cap.estimate.desc': 'See the expected output size before converting, so you can balance quality and weight.',
    'landing.cap.preview.title': 'Preview & compare',
    'landing.cap.preview.desc': 'Compare dimensions and size changes for every image at a glance.',
    'landing.cap.offline.title': 'Offline by design',
    'landing.cap.offline.desc': 'Images never leave the browser — it even works without a connection.',
    'landing.cap.quality.title': 'Adjustable quality',
    'landing.cap.quality.desc': 'Lossy formats support 10%–100% quality with three quick presets.',
    'landing.formats.title': 'Supported formats',
    'landing.formats.desc': 'Almost any common image format can be read, with output for web and daily use.',
    'landing.formats.input': 'Input',
    'landing.formats.output': 'Output',
    'landing.steps.title': 'How it works',
    'landing.steps.desc': 'Four steps to batch conversion, no installation required.',
    'landing.privacy.title': 'Your images are never uploaded',
    'landing.privacy.desc': 'Conversion runs entirely in your browser. No server ever receives or stores your files.',
    'landing.privacy.point1': 'No uploads, no account, no limits',
    'landing.privacy.point2': 'Works even when offline',
    'landing.privacy.point3': 'Everything is cleared when you close the tab',
    'landing.cta.title': 'Convert your images now',
    'landing.cta.desc': 'Open the converter, drop in your images, and start batch converting.',
    'convert.toolbar.back': 'Back to overview',

    'summary.title': 'Summary',

    'brand.name': 'imgConvert',
    'hero.title': 'Batch Image Format Converter',
    'hero.subtitle':
      'Convert between TIFF, JPG, PNG, WebP, GIF, BMP, SVG, AVIF and more. Batch processing entirely in your browser — private, fast, and offline.',
    'hero.safetyBadge': '100% local · never uploads',
    'hero.safetyBadgeShort': 'Offline',
    'hero.features.noInstall': 'No install',
    'hero.features.privacy': 'Privacy first',
    'hero.features.unlimited': 'Unlimited count',
    'hero.features.formats': '9+ formats',
    'hero.step.1.title': 'Add images',
    'hero.step.1.desc': 'Drag & drop or click',
    'hero.step.2.title': 'Pick format',
    'hero.step.2.desc': 'Target + quality',
    'hero.step.3.title': 'Convert',
    'hero.step.3.desc': 'Batch local run',
    'hero.step.4.title': 'Download',
    'hero.step.4.desc': 'One by one or ZIP',
    'hero.stepsAria': 'How it works',
    'hero.featuresAria': 'Key features',

    'upload.heading': 'Upload area',
    'upload.clickToSelect': 'Click to select images',
    'upload.dragHint': ', or drop files here',
    'upload.mobileHint': 'Tap above to choose photos on mobile',
    'upload.supportedFormats': '{n} formats supported',
    'upload.selectedCount': '{n} image(s) selected',
    'upload.originalSize': 'Original {size}',
    'upload.estimatedSize': 'Est. {format}: {min} – {max}',
    'upload.estimateInfo': 'Estimate only — actual size may vary.',
    'upload.clearAll': 'Clear all',
    'upload.remove': 'Remove',
    'upload.preview': 'Preview',
    'upload.selectFiles': 'Select images to convert',
    'upload.moreFormats': ' and {n} more',

    'config.title': 'Conversion settings',
    'config.aboutFormat': 'About output formats',
    'config.aboutFormat.title': 'About output formats',
    'config.aboutFormat.body':
      'All conversion happens locally in your browser — nothing is uploaded. Some formats (e.g. AVIF) require native browser support and fall back to WebP or PNG when unavailable.',
    'config.targetFormat': 'Target format',
    'config.quality': 'Image quality',
    'config.willFallback': 'Fallback',
    'config.quickQuality.small': 'Small size',
    'config.quickQuality.balanced': 'Balanced',
    'config.quickQuality.high': 'High quality',
    'config.lossy.qualityNotApplicableIco':
      'ICO does not support quality tuning — multi-size icons will be generated at best quality.',
    'config.lossy.qualityNotApplicable':
      'Lossless formats ignore the quality setting and output at best quality.',
    'config.safetyNote':
      'Everything runs <span className="font-medium">locally in your browser</span>. Images are never uploaded and files stay on this page only.',
    'config.startConvert': 'Start batch conversion',
    'config.converting': 'Converting… ({n} done)',
    'config.pleaseSelect': 'Select images first',
    'config.uploadHint': 'Upload images to begin conversion',

    'formatCategory.lossy': 'Lossy',
    'formatCategory.lossless': 'Lossless',
    'formatCategory.special': 'Special',
    'formatCategory.needsFallback': 'Fallback',
    'config.formatHint.lossy': 'Lossy format — smaller files, adjustable quality balance.',
    'config.formatHint.ico': 'ICO icon format — multi-size icon pack generated automatically.',
    'config.formatHint.lossless': 'Lossless format — preserves quality, larger file size.',
    'config.qualityAria': 'Image quality',
    'config.quickAria': 'Quick quality presets',

    'results.title': 'Results',
    'results.downloadAll': 'Download all',
    'results.downloadAllShort': 'ZIP',
    'results.downloadAllAria': 'Download all {n} converted images as a ZIP archive',
    'results.empty.title': 'No results yet',
    'results.empty.desc': 'Upload images and start a conversion to see results here',
    'results.original': 'Original: ',
    'results.output': 'Output: ',
    'results.estimated': 'Est. {format}: ',
    'results.size': 'Size: ',
    'results.deviation': 'off by {p}',
    'results.preview': 'Preview',
    'results.download': 'Download',
    'results.status.pending': 'Queued',
    'results.status.converting': 'Converting',
    'results.status.success': 'Done',
    'results.status.error': 'Failed',
    'results.error.title': 'Failed: {msg}',
    'results.error.titleShort': 'Failed: {msg}',
    'results.listAria': 'Conversion results, {total} images total, {success} succeeded',

    'faq.title': 'FAQ',

    'footer.about.title': 'About',
    'footer.about.body':
      'A pure-frontend image converter. Everything runs in your browser — nothing is uploaded and your privacy is protected.',
    'footer.formats.title': 'Supported formats',
    'footer.formats.body':
      'Convert between TIFF, JPG, PNG, WebP, GIF, BMP, SVG, AVIF, ICO and more.',
    'footer.features.title': 'Key features',
    'footer.features.batch': 'Batch format conversion',
    'footer.features.quality': 'Adjustable quality',
    'footer.features.preview': 'Before / after preview',
    'footer.features.zip': 'ZIP bulk download',
    'footer.copyright': '© {year} imgConvert · Runs locally · Privacy first',

    'lang.select': 'Language',
    'lang.current': 'Current language',

    'a11y.startConvert': 'Starting conversion of {n} images',
    'a11y.convertCancelled': 'Conversion cancelled',
    'a11y.convertComplete': 'Conversion finished: {success} succeeded{failedSuffix}',
    'a11y.convertFailedSuffix': ', {n} failed',
    'a11y.packing': 'Packing ZIP, please wait',
    'a11y.packDone': 'Packing done, download started',
    'a11y.packFailed': 'Packing failed, please try again',

    'notFound.title': 'Page not found',
    'notFound.desc': 'Sorry, the page you are looking for does not exist.',
    'notFound.back': 'Back to home',

    'preview.original': 'Original',
    'preview.compare': 'Compare',
    'preview.output': 'Result',
    'preview.close': 'Close preview',
    'preview.prev': 'Previous',
    'preview.next': 'Next',
    'preview.download': 'Download this image',
  },

  ja: {
    'landing.eyebrow': '完全ローカル · 9 形式対応',
    'landing.tagline': 'ブラウザだけで画像形式を一括変換。アップロード不要、待ち時間なし',
    'landing.desc':
      'JPG・PNG・WebP・TIFF・HEIC・AVIF など主要形式を相互変換。複数枚をまとめて、すべて端末上で処理します。',
    'landing.cta.start': '変換を始める',
    'landing.cta.learn': '機能を見る',
    'landing.capabilities.title': '主な機能',
    'landing.capabilities.desc': '変換作業で時間がかかる部分を、手間なく。',
    'landing.cap.formats.title': '9 形式に対応',
    'landing.cap.formats.desc': 'TIFF・HEIC・AVIF を読み込み、JPG・PNG・WebP・ICO などへ出力します。',
    'landing.cap.batch.title': '一括処理',
    'landing.cap.batch.desc': '複数枚をまとめて選択し、同じ形式と画質で順番に変換します。',
    'landing.cap.estimate.title': '事前サイズ推定',
    'landing.cap.estimate.desc': '変換前に出力サイズの目安を表示。画質と容量のバランスを判断できます。',
    'landing.cap.preview.title': 'プレビュー比較',
    'landing.cap.preview.desc': '元画像と出力の寸法・容量の変化を画像ごとに確認できます。',
    'landing.cap.offline.title': 'オフライン処理',
    'landing.cap.offline.desc': '画像はブラウザの外に出ません。ネットワークなしでも動作します。',
    'landing.cap.quality.title': '画質調整',
    'landing.cap.quality.desc': '非可逆形式は 10%〜100% で調整でき、3 つのプリセットも用意。',
    'landing.formats.title': '対応フォーマット',
    'landing.formats.desc': '主要な画像形式はほぼ読み込め、Web や日常用途に適した形式で出力します。',
    'landing.formats.input': '入力',
    'landing.formats.output': '出力',
    'landing.steps.title': '使い方',
    'landing.steps.desc': '4 ステップで一括変換。インストールは不要です。',
    'landing.privacy.title': '画像はアップロードされません',
    'landing.privacy.desc': '変換処理はすべてブラウザ内で実行され、サーバーは画像を受け取りません。',
    'landing.privacy.point1': 'アップロード・登録・回数制限なし',
    'landing.privacy.point2': 'オフライン環境でも変換可能',
    'landing.privacy.point3': 'タブを閉じればデータは消去',
    'landing.cta.title': '今すぐ画像形式を変換',
    'landing.cta.desc': '変換ページを開いて画像を追加すれば、すぐに一括変換を始められます。',
    'convert.toolbar.back': '紹介ページへ戻る',

    'summary.title': '変換サマリー',

    'brand.name': 'imgConvert',
    'hero.title': '画像形式一括変換ツール',
    'hero.subtitle':
      'TIFF・JPG・PNG・WebP・GIF・BMP・SVG・AVIF など、一般的な形式間の変換に対応。ブラウザ上で一括処理、プライバシーを守りながらオフラインでご利用いただけます。',
    'hero.safetyBadge': '完全ローカル・アップロードなし',
    'hero.safetyBadgeShort': 'オフライン',
    'hero.features.noInstall': 'インストール不要',
    'hero.features.privacy': 'プライバシー保護',
    'hero.features.unlimited': '枚数無制限',
    'hero.features.formats': '9種類以上の形式',
    'hero.step.1.title': '画像を選択',
    'hero.step.1.desc': 'ドラッグまたはクリック',
    'hero.step.2.title': '形式を選択',
    'hero.step.2.desc': '出力形式と品質',
    'hero.step.3.title': '一括変換',
    'hero.step.3.desc': 'ローカルで処理',
    'hero.step.4.title': 'ダウンロード',
    'hero.step.4.desc': '個別またはZIP',
    'hero.stepsAria': '操作手順',
    'hero.featuresAria': '主な特長',

    'upload.heading': '画像アップロード',
    'upload.clickToSelect': 'クリックして画像を選択',
    'upload.dragHint': '、またはここにドロップ',
    'upload.mobileHint': 'モバイルでは上をタップして写真を選択',
    'upload.supportedFormats': '{n} 種類の形式に対応',
    'upload.selectedCount': '{n} 枚の画像を選択中',
    'upload.originalSize': '元のサイズ {size}',
    'upload.estimatedSize': '予測 {format}：{min} ～ {max}',
    'upload.estimateInfo': '予測サイズは目安です。実際のサイズは変換結果によります。',
    'upload.clearAll': 'すべて削除',
    'upload.remove': '削除',
    'upload.preview': 'プレビュー',
    'upload.selectFiles': '変換する画像ファイルを選択',
    'upload.moreFormats': ' ほか計 {n} 種',

    'config.title': '変換設定',
    'config.aboutFormat': '出力形式について',
    'config.aboutFormat.title': '出力形式について',
    'config.aboutFormat.body':
      'すべての変換はブラウザ上でローカル処理され、画像がサーバーにアップロードされることはありません。AVIF など一部の形式はブラウザのネイティブ対応が必要で、非対応の場合は WebP または PNG に自動でフォールバックします。',
    'config.targetFormat': '出力形式',
    'config.quality': '画質',
    'config.willFallback': 'フォールバック',
    'config.quickQuality.small': '低画質・小容量',
    'config.quickQuality.balanced': 'バランス',
    'config.quickQuality.high': '高画質',
    'config.lossy.qualityNotApplicableIco':
      'ICO 形式は画質調整に対応していません。最高品質のマルチサイズアイコンが自動生成されます。',
    'config.lossy.qualityNotApplicable':
      '非可逆圧縮でない形式は画質設定を無視し、最高品質で出力されます。',
    'config.safetyNote':
      'すべての変換は<span className="font-medium">ブラウザ上でローカル処理</span>されます。画像がサーバーにアップロードされることはなく、変換後のファイルはこのページ内にのみ保存されます。',
    'config.startConvert': '一括変換を開始',
    'config.converting': '変換中...（{n} 枚完了）',
    'config.pleaseSelect': '画像を選択してください',
    'config.uploadHint': '画像をアップロードすると変換を開始できます',

    'formatCategory.lossy': '非可逆圧縮',
    'formatCategory.lossless': '可逆圧縮',
    'formatCategory.special': '特殊形式',
    'formatCategory.needsFallback': 'フォールバック',
    'config.formatHint.lossy':
      '非可逆圧縮形式。ファイルサイズが小さく、品質と容量のバランスを調整できます。',
    'config.formatHint.ico': 'ICO アイコン形式。マルチサイズのアイコンパックが自動生成されます。',
    'config.formatHint.lossless': '可逆圧縮形式。元の画質を保持しますが、ファイルサイズは大きくなります。',
    'config.qualityAria': '画質',
    'config.quickAria': 'クイック品質設定',

    'results.title': '変換結果',
    'results.downloadAll': 'まとめてダウンロード',
    'results.downloadAllShort': 'ZIP',
    'results.downloadAllAria': '変換した {n} 枚の画像を ZIP でまとめてダウンロード',
    'results.empty.title': 'まだ結果がありません',
    'results.empty.desc': '画像をアップロードして変換を開始すると、ここに結果が表示されます',
    'results.original': '元形式：',
    'results.output': '出力：',
    'results.estimated': '予測 {format}：',
    'results.size': 'サイズ：',
    'results.deviation': '誤差 {p}',
    'results.preview': 'プレビュー',
    'results.download': 'ダウンロード',
    'results.status.pending': '待機中',
    'results.status.converting': '変換中',
    'results.status.success': '完了',
    'results.status.error': '失敗',
    'results.error.title': '変換失敗：{msg}',
    'results.error.titleShort': '失敗：{msg}',
    'results.listAria': '変換結果一覧：計 {total} 枚中、{success} 枚成功',

    'faq.title': 'よくある質問',

    'footer.about.title': 'このツールについて',
    'footer.about.body':
      '純フロントエンドの画像形式変換ツールです。すべてブラウザ上でローカル実行され、画像がサーバーにアップロードされることはありません。',
    'footer.formats.title': '対応形式',
    'footer.formats.body':
      'TIFF・JPG・PNG・WebP・GIF・BMP・SVG・AVIF・ICO など、一般的な画像形式間の変換に対応しています。',
    'footer.features.title': '主な機能',
    'footer.features.batch': '一括画像形式変換',
    'footer.features.quality': '品質パラメータ調整',
    'footer.features.preview': '変換前後の比較プレビュー',
    'footer.features.zip': 'ZIP 一括ダウンロード',
    'footer.copyright': '© {year} imgConvert · 完全ローカル実行 · プライバシー保護',

    'lang.select': '言語',
    'lang.current': '現在の言語',

    'a11y.startConvert': '{n} 枚の画像の変換を開始します',
    'a11y.convertCancelled': '変換がキャンセルされました',
    'a11y.convertComplete': '変換完了：成功 {success} 枚{failedSuffix}',
    'a11y.convertFailedSuffix': '、失敗 {n} 枚',
    'a11y.packing': 'ZIP を作成しています。しばらくお待ちください',
    'a11y.packDone': 'ZIP の作成が完了し、ダウンロードを開始しました',
    'a11y.packFailed': 'ZIP の作成に失敗しました。後でもう一度お試しください',

    'notFound.title': 'ページが見つかりません',
    'notFound.desc': 'お探しのページは存在しません。',
    'notFound.back': 'ホームに戻る',

    'preview.original': '元画像',
    'preview.compare': '比較',
    'preview.output': '変換後',
    'preview.close': 'プレビューを閉じる',
    'preview.prev': '前へ',
    'preview.next': '次へ',
    'preview.download': 'この画像をダウンロード',
  },

  ko: {
    'landing.eyebrow': '완전 로컬 · 9가지 포맷',
    'landing.tagline': '브라우저에서 바로 하는 이미지 포맷 일괄 변환, 업로드도 대기도 없이',
    'landing.desc':
      'JPG, PNG, WebP, TIFF, HEIC, AVIF 등 주요 포맷을 상호 변환합니다. 여러 장을 한 번에, 모든 처리는 기기에서 이루어집니다.',
    'landing.cta.start': '변환 시작',
    'landing.cta.learn': '주요 기능 보기',
    'landing.capabilities.title': '주요 기능',
    'landing.capabilities.desc': '변환 과정에서 번거로운 부분을 대신 처리합니다.',
    'landing.cap.formats.title': '9가지 포맷 지원',
    'landing.cap.formats.desc': 'TIFF, HEIC, AVIF 를 읽고 JPG, PNG, WebP, ICO 등으로 저장합니다.',
    'landing.cap.batch.title': '일괄 처리',
    'landing.cap.batch.desc': '여러 이미지를 한 번에 선택하고 같은 포맷과 품질로 순서대로 변환합니다.',
    'landing.cap.estimate.title': '사전 용량 예측',
    'landing.cap.estimate.desc': '변환 전에 예상 용량 범위를 보여주어 품질과 용량의 균형을 잡을 수 있습니다.',
    'landing.cap.preview.title': '미리보기 비교',
    'landing.cap.preview.desc': '원본과 결과의 크기·용량 변화를 이미지별로 한눈에 확인합니다.',
    'landing.cap.offline.title': '오프라인 처리',
    'landing.cap.offline.desc': '이미지는 브라우저를 벗어나지 않으며 네트워크 없이도 동작합니다.',
    'landing.cap.quality.title': '품질 조절',
    'landing.cap.quality.desc': '손실 포맷은 10%~100% 조절과 3가지 빠른 프리셋을 제공합니다.',
    'landing.formats.title': '지원 포맷',
    'landing.formats.desc': '주요 이미지 포맷은 대부분 읽을 수 있고, 웹과 일상 용도에 맞춰 출력합니다.',
    'landing.formats.input': '입력',
    'landing.formats.output': '출력',
    'landing.steps.title': '사용 방법',
    'landing.steps.desc': '4단계면 일괄 변환이 끝납니다. 설치가 필요 없습니다.',
    'landing.privacy.title': '이미지는 업로드되지 않습니다',
    'landing.privacy.desc': '변환은 브라우저에서만 실행되며 서버는 이미지를 받거나 저장하지 않습니다.',
    'landing.privacy.point1': '업로드·계정·횟수 제한 없음',
    'landing.privacy.point2': '오프라인에서도 변환 가능',
    'landing.privacy.point3': '탭을 닫으면 즉시 삭제',
    'landing.cta.title': '지금 이미지 포맷을 변환하세요',
    'landing.cta.desc': '변환 페이지를 열고 이미지를 추가하면 바로 일괄 변환이 시작됩니다.',
    'convert.toolbar.back': '소개 페이지로 돌아가기',

    'summary.title': '변환 요약',

    'brand.name': 'imgConvert',
    'hero.title': '이미지 포맷 일괄 변환기',
    'hero.subtitle':
      'TIFF, JPG, PNG, WebP, GIF, BMP, SVG, AVIF 등 다양한 포맷 간 변환을 지원합니다. 브라우저에서 일괄 처리되며 완전 로컬 오프라인으로 동작해 개인정보를 안전하게 보호합니다.',
    'hero.safetyBadge': '완전 로컬 · 업로드 없음',
    'hero.safetyBadgeShort': '오프라인',
    'hero.features.noInstall': '설치 불필요',
    'hero.features.privacy': '개인정보 보호',
    'hero.features.unlimited': '무제한 수량',
    'hero.features.formats': '9가지 이상 포맷',
    'hero.step.1.title': '이미지 선택',
    'hero.step.1.desc': '드래그 또는 클릭',
    'hero.step.2.title': '포맷 선택',
    'hero.step.2.desc': '출력 포맷과 품질',
    'hero.step.3.title': '일괄 변환',
    'hero.step.3.desc': '로컬에서 처리',
    'hero.step.4.title': '다운로드',
    'hero.step.4.desc': '개별 또는 ZIP',
    'hero.stepsAria': '이용 순서',
    'hero.featuresAria': '주요 특징',

    'upload.heading': '이미지 업로드',
    'upload.clickToSelect': '클릭해 이미지 선택',
    'upload.dragHint': '하거나 여기에 드롭하세요',
    'upload.mobileHint': '모바일에서는 위 영역을 눌러 사진을 선택하세요',
    'upload.supportedFormats': '{n}가지 포맷 지원',
    'upload.selectedCount': '{n}장의 이미지가 선택됨',
    'upload.originalSize': '원본 {size}',
    'upload.estimatedSize': '예상 {format}：{min} ~ {max}',
    'upload.estimateInfo': '예상 크기는 참고용이며 실제 크기는 변환 결과에 따라 다를 수 있습니다.',
    'upload.clearAll': '모두 지우기',
    'upload.remove': '삭제',
    'upload.preview': '미리보기',
    'upload.selectFiles': '변환할 이미지 파일 선택',
    'upload.moreFormats': ' 외 {n}가지',

    'config.title': '변환 설정',
    'config.aboutFormat': '출력 포맷 정보',
    'config.aboutFormat.title': '출력 포맷 정보',
    'config.aboutFormat.body':
      '모든 변환은 브라우저 내에서 로컬로 처리되며, 이미지가 서버에 업로드되지 않습니다. AVIF 등 일부 포맷은 브라우저 네이티브 지원이 필요하며, 지원되지 않을 경우 WebP 또는 PNG로 자동 폴백됩니다.',
    'config.targetFormat': '대상 포맷',
    'config.quality': '이미지 품질',
    'config.willFallback': '폴백됨',
    'config.quickQuality.small': '저용량',
    'config.quickQuality.balanced': '균형',
    'config.quickQuality.high': '고품질',
    'config.lossy.qualityNotApplicableIco':
      'ICO 포맷은 품질 조정을 지원하지 않습니다. 최고 품질의 멀티사이즈 아이콘이 자동 생성됩니다.',
    'config.lossy.qualityNotApplicable':
      '무손실 포맷은 품질 설정을 무시하고 최고 품질로 출력됩니다.',
    'config.safetyNote':
      '모든 변환은<span className="font-medium">브라우저 내 로컬에서 처리</span>됩니다. 이미지가 어떤 서버에도 업로드되지 않으며, 변환된 파일은 현재 페이지에만 저장됩니다.',
    'config.startConvert': '일괄 변환 시작',
    'config.converting': '변환 중... ({n}장 완료)',
    'config.pleaseSelect': '먼저 이미지를 선택하세요',
    'config.uploadHint': '이미지를 업로드하면 변환을 시작할 수 있습니다',

    'formatCategory.lossy': '손실 압축',
    'formatCategory.lossless': '무손실 압축',
    'formatCategory.special': '특수 포맷',
    'formatCategory.needsFallback': '폴백',
    'config.formatHint.lossy': '손실 압축 포맷. 파일 크기가 작으며 품질과 용량의 균형을 조절할 수 있습니다.',
    'config.formatHint.ico': 'ICO 아이콘 포맷. 멀티사이즈 아이콘 팩이 자동 생성됩니다.',
    'config.formatHint.lossless': '무손실 압축 포맷. 원본 화질을 유지하지만 파일 크기가 더 큽니다.',
    'config.qualityAria': '이미지 품질',
    'config.quickAria': '빠른 품질 선택',

    'results.title': '변환 결과',
    'results.downloadAll': '전부 다운로드',
    'results.downloadAllShort': 'ZIP',
    'results.downloadAllAria': '변환된 {n}장의 이미지를 ZIP 아카이브로 다운로드',
    'results.empty.title': '아직 결과가 없습니다',
    'results.empty.desc': '이미지를 업로드하고 변환을 시작하면 여기에 결과가 표시됩니다',
    'results.original': '원본：',
    'results.output': '출력：',
    'results.estimated': '예상 {format}：',
    'results.size': '크기：',
    'results.deviation': '오차 {p}',
    'results.preview': '미리보기',
    'results.download': '다운로드',
    'results.status.pending': '대기 중',
    'results.status.converting': '변환 중',
    'results.status.success': '완료',
    'results.status.error': '실패',
    'results.error.title': '변환 실패：{msg}',
    'results.error.titleShort': '실패：{msg}',
    'results.listAria': '변환 결과 목록, 총 {total}장 중 {success}장 성공',

    'faq.title': '자주 묻는 질문',

    'footer.about.title': '이 도구 소개',
    'footer.about.body':
      '순수 프론트엔드 이미지 포맷 변환 도구입니다. 모든 처리가 브라우저 내 로컬에서 실행되며, 이미지가 서버에 업로드되지 않아 개인정보가 안전하게 보호됩니다.',
    'footer.formats.title': '지원 포맷',
    'footer.formats.body':
      'TIFF, JPG, PNG, WebP, GIF, BMP, SVG, AVIF, ICO 등 다양한 일반 이미지 포맷 간 변환을 지원합니다.',
    'footer.features.title': '주요 기능',
    'footer.features.batch': '일괄 이미지 포맷 변환',
    'footer.features.quality': '품질 파라미터 조정',
    'footer.features.preview': '변환 전후 비교 미리보기',
    'footer.features.zip': 'ZIP 일괄 다운로드',
    'footer.copyright': '© {year} imgConvert · 완전 로컬 실행 · 개인정보 보호',

    'lang.select': '언어',
    'lang.current': '현재 언어',

    'a11y.startConvert': '{n}장 이미지 변환을 시작합니다',
    'a11y.convertCancelled': '변환이 취소되었습니다',
    'a11y.convertComplete': '변환 완료：성공 {success}장{failedSuffix}',
    'a11y.convertFailedSuffix': '，실패 {n}장',
    'a11y.packing': 'ZIP을 생성하고 있습니다. 잠시만 기다려 주세요',
    'a11y.packDone': 'ZIP 생성이 완료되어 다운로드를 시작했습니다',
    'a11y.packFailed': 'ZIP 생성에 실패했습니다. 나중에 다시 시도해 주세요',

    'notFound.title': '페이지를 찾을 수 없습니다',
    'notFound.desc': '죄송합니다. 찾으시는 페이지가 존재하지 않습니다.',
    'notFound.back': '홈으로 돌아가기',

    'preview.original': '원본',
    'preview.compare': '비교',
    'preview.output': '결과',
    'preview.close': '미리보기 닫기',
    'preview.prev': '이전',
    'preview.next': '다음',
    'preview.download': '이 이미지 다운로드',
  },

  es: {
    'landing.eyebrow': '100% local · 9 formatos',
    'landing.tagline': 'Convierte formatos de imagen por lotes en tu navegador, sin subir nada y sin esperas',
    'landing.desc':
      'Convierte entre JPG, PNG, WebP, TIFF, HEIC, AVIF y más. Procesa muchas imágenes a la vez, todo en tu dispositivo.',
    'landing.cta.start': 'Empezar a convertir',
    'landing.cta.learn': 'Ver funciones',
    'landing.capabilities.title': 'Qué hace',
    'landing.capabilities.desc': 'Las partes lentas de la conversión, resueltas por ti.',
    'landing.cap.formats.title': '9 formatos',
    'landing.cap.formats.desc': 'Lee TIFF, HEIC y AVIF; escribe JPG, PNG, WebP, ICO y más.',
    'landing.cap.batch.title': 'Procesamiento por lotes',
    'landing.cap.batch.desc': 'Selecciona muchas imágenes y aplica el mismo formato y calidad a todas.',
    'landing.cap.estimate.title': 'Estimación de tamaño',
    'landing.cap.estimate.desc': 'Consulta el tamaño previsto antes de convertir y equilibra calidad y peso.',
    'landing.cap.preview.title': 'Vista previa y comparación',
    'landing.cap.preview.desc': 'Compara dimensiones y cambios de tamaño de cada imagen de un vistazo.',
    'landing.cap.offline.title': 'Funciona sin conexión',
    'landing.cap.offline.desc': 'Las imágenes nunca salen del navegador, ni siquiera sin conexión.',
    'landing.cap.quality.title': 'Calidad ajustable',
    'landing.cap.quality.desc': 'Los formatos con pérdida admiten 10%–100% y tres ajustes rápidos.',
    'landing.formats.title': 'Formatos compatibles',
    'landing.formats.desc': 'Casi cualquier formato común se puede leer, con salida para web y uso diario.',
    'landing.formats.input': 'Entrada',
    'landing.formats.output': 'Salida',
    'landing.steps.title': 'Cómo funciona',
    'landing.steps.desc': 'Cuatro pasos para la conversión por lotes, sin instalar nada.',
    'landing.privacy.title': 'Tus imágenes nunca se suben',
    'landing.privacy.desc': 'La conversión se ejecuta en tu navegador. Ningún servidor recibe ni almacena tus archivos.',
    'landing.privacy.point1': 'Sin subidas, sin cuenta, sin límites',
    'landing.privacy.point2': 'Funciona incluso sin conexión',
    'landing.privacy.point3': 'Todo se borra al cerrar la pestaña',
    'landing.cta.title': 'Convierte tus imágenes ahora',
    'landing.cta.desc': 'Abre el conversor, añade tus imágenes y empieza la conversión por lotes.',
    'convert.toolbar.back': 'Volver a la presentación',

    'summary.title': 'Resumen',

    'brand.name': 'imgConvert',
    'hero.title': 'Convertidor por lotes de formatos de imagen',
    'hero.subtitle':
      'Convierte entre TIFF, JPG, PNG, WebP, GIF, BMP, SVG, AVIF y más. Procesamiento por lotes directamente en tu navegador, privado, rápido y sin conexión.',
    'hero.safetyBadge': '100% local · sin subidas',
    'hero.safetyBadgeShort': 'Sin conexión',
    'hero.features.noInstall': 'Sin instalar',
    'hero.features.privacy': 'Privacidad total',
    'hero.features.unlimited': 'Sin límites',
    'hero.features.formats': '9+ formatos',
    'hero.step.1.title': 'Añadir imágenes',
    'hero.step.1.desc': 'Arrastra o haz clic',
    'hero.step.2.title': 'Elige formato',
    'hero.step.2.desc': 'Destino y calidad',
    'hero.step.3.title': 'Convertir',
    'hero.step.3.desc': 'Proceso local',
    'hero.step.4.title': 'Descargar',
    'hero.step.4.desc': 'Una a una o ZIP',
    'hero.stepsAria': 'Cómo funciona',
    'hero.featuresAria': 'Características',

    'upload.heading': 'Área de subida',
    'upload.clickToSelect': 'Haz clic para seleccionar imágenes',
    'upload.dragHint': ', o arrastra los archivos aquí',
    'upload.mobileHint': 'Toca arriba para elegir fotos en móvil',
    'upload.supportedFormats': '{n} formatos compatibles',
    'upload.selectedCount': '{n} imagen(es) seleccionada(s)',
    'upload.originalSize': 'Original {size}',
    'upload.estimatedSize': 'Est. {format}: {min} – {max}',
    'upload.estimateInfo': 'Estimación solo — el tamaño real puede variar.',
    'upload.clearAll': 'Limpiar todo',
    'upload.remove': 'Quitar',
    'upload.preview': 'Vista previa',
    'upload.selectFiles': 'Selecciona imágenes para convertir',
    'upload.moreFormats': ' y {n} más',

    'config.title': 'Ajustes de conversión',
    'config.aboutFormat': 'Acerca de los formatos',
    'config.aboutFormat.title': 'Acerca de los formatos de salida',
    'config.aboutFormat.body':
      'Toda la conversión se realiza localmente en tu navegador: no se sube nada. Algunos formatos (p. ej. AVIF) requieren soporte nativo del navegador y usan WebP o PNG si no están disponibles.',
    'config.targetFormat': 'Formato de destino',
    'config.quality': 'Calidad de imagen',
    'config.willFallback': 'Con alternativa',
    'config.quickQuality.small': 'Tamaño pequeño',
    'config.quickQuality.balanced': 'Equilibrado',
    'config.quickQuality.high': 'Alta calidad',
    'config.lossy.qualityNotApplicableIco':
      'ICO no admite ajuste de calidad — se generarán iconos de varios tamaños con la mejor calidad.',
    'config.lossy.qualityNotApplicable':
      'Los formatos sin pérdida ignoran el ajuste de calidad y se exportan con la mejor calidad.',
    'config.safetyNote':
      'Todo se ejecuta <span className="font-medium">localmente en tu navegador</span>. Las imágenes nunca se suben y los archivos solo se guardan en esta página.',
    'config.startConvert': 'Iniciar conversión por lotes',
    'config.converting': 'Convirtiendo… ({n} listo(s))',
    'config.pleaseSelect': 'Selecciona imágenes primero',
    'config.uploadHint': 'Sube imágenes para empezar la conversión',

    'formatCategory.lossy': 'Con pérdida',
    'formatCategory.lossless': 'Sin pérdida',
    'formatCategory.special': 'Especial',
    'formatCategory.needsFallback': 'Alternativa',
    'config.formatHint.lossy':
      'Formato con pérdida — archivos más pequeños y calidad ajustable.',
    'config.formatHint.ico': 'Formato de icono ICO — paquete de varios tamaños generado automáticamente.',
    'config.formatHint.lossless':
      'Formato sin pérdida — conserva la calidad, con mayor tamaño de archivo.',
    'config.qualityAria': 'Calidad de imagen',
    'config.quickAria': 'Ajustes rápidos de calidad',

    'results.title': 'Resultados',
    'results.downloadAll': 'Descargar todo',
    'results.downloadAllShort': 'ZIP',
    'results.downloadAllAria': 'Descargar las {n} imágenes convertidas en un archivo ZIP',
    'results.empty.title': 'Aún no hay resultados',
    'results.empty.desc': 'Sube imágenes e inicia una conversión para ver los resultados aquí',
    'results.original': 'Original: ',
    'results.output': 'Salida: ',
    'results.estimated': 'Est. {format}: ',
    'results.size': 'Tamaño: ',
    'results.deviation': 'desviación {p}',
    'results.preview': 'Vista previa',
    'results.download': 'Descargar',
    'results.status.pending': 'En espera',
    'results.status.converting': 'Convirtiendo',
    'results.status.success': 'Listo',
    'results.status.error': 'Error',
    'results.error.title': 'Error: {msg}',
    'results.error.titleShort': 'Error: {msg}',
    'results.listAria': 'Resultados de la conversión: {total} en total, {success} correctos',

    'faq.title': 'Preguntas frecuentes',

    'footer.about.title': 'Acerca de',
    'footer.about.body':
      'Un conversor de imágenes 100% frontend. Todo funciona en tu navegador: no se sube nada y tu privacidad está protegida.',
    'footer.formats.title': 'Formatos compatibles',
    'footer.formats.body':
      'Convierte entre TIFF, JPG, PNG, WebP, GIF, BMP, SVG, AVIF, ICO y más.',
    'footer.features.title': 'Funcionalidades',
    'footer.features.batch': 'Conversión por lotes',
    'footer.features.quality': 'Calidad ajustable',
    'footer.features.preview': 'Vista previa antes / después',
    'footer.features.zip': 'Descarga en ZIP',
    'footer.copyright': '© {year} imgConvert · Funciona localmente · Privacidad total',

    'lang.select': 'Idioma',
    'lang.current': 'Idioma actual',

    'a11y.startConvert': 'Iniciando conversión de {n} imágenes',
    'a11y.convertCancelled': 'Conversión cancelada',
    'a11y.convertComplete': 'Conversión finalizada: {success} correcta(s){failedSuffix}',
    'a11y.convertFailedSuffix': ', {n} fallida(s)',
    'a11y.packing': 'Creando el ZIP, por favor espera',
    'a11y.packDone': 'Paquete listo, descarga iniciada',
    'a11y.packFailed': 'Error al crear el ZIP, inténtalo de nuevo',

    'notFound.title': 'Página no encontrada',
    'notFound.desc': 'Lo sentimos, la página que buscas no existe.',
    'notFound.back': 'Volver al inicio',

    'preview.original': 'Original',
    'preview.compare': 'Comparar',
    'preview.output': 'Resultado',
    'preview.close': 'Cerrar vista previa',
    'preview.prev': 'Anterior',
    'preview.next': 'Siguiente',
    'preview.download': 'Descargar esta imagen',
  },
};

// FAQ 字典
export const FAQ_DICTIONARIES: Record<LanguageCode, Array<{ question: string; answer: string }>> = {
  'zh-CN': [
    {
      question: '转换后的图片会上传到服务器吗？',
      answer:
        '不会。所有转换都在您的浏览器本地完成，图片数据不会离开您的设备，充分保护隐私安全。',
    },
    {
      question: '支持哪些输入/输出格式？',
      answer:
        '输入支持 JPG、PNG、WebP、GIF、BMP、TIFF、SVG、ICO、AVIF 等常见格式；输出支持 JPG、PNG、WebP、BMP、GIF、ICO、AVIF 等。部分格式（如 AVIF）需要浏览器原生支持，不支持时会自动降级。',
    },
    {
      question: '为什么有些格式转换后画质会下降？',
      answer:
        'JPG、WebP 等有损压缩格式在转换时会根据质量参数进行压缩。若希望保留最佳画质，可选择 PNG 或 BMP 等无损格式，或将质量滑块调到最高。',
    },
    {
      question: '可以批量转换并一次性下载吗？',
      answer:
        '可以。选择多张图片后点击"开始批量转换"，转换完成后点击"全部下载"即可打包为 ZIP 文件一次性下载。',
    },
    {
      question: '为什么 TIFF 格式在某些浏览器里不能转换？',
      answer:
        '浏览器原生 Canvas 不支持直接解码 TIFF。本工具使用纯前端 JS 库在本地解析 TIFF 文件，绝大多数场景都能正常转换；如遇特殊编码的 TIFF 无法解析，会提示具体原因。',
    },
  ],
  'zh-TW': [
    {
      question: '轉換後的圖片會上傳到伺服器嗎？',
      answer:
        '不會。所有轉換都在您的瀏覽器本機完成，圖片資料不會離開您的裝置，充分保護隱私安全。',
    },
    {
      question: '支援哪些輸入/輸出格式？',
      answer:
        '輸入支援 JPG、PNG、WebP、GIF、BMP、TIFF、SVG、ICO、AVIF 等常見格式；輸出支援 JPG、PNG、WebP、BMP、GIF、ICO、AVIF 等。部分格式（如 AVIF）需要瀏覽器原生支援，不支援時會自動降級。',
    },
    {
      question: '為什麼有些格式轉換後畫質會下降？',
      answer:
        'JPG、WebP 等有損壓縮格式在轉換時會根據品質參數進行壓縮。若希望保留最佳畫質，可選擇 PNG 或 BMP 等無損格式，或將品質滑桿調到最高。',
    },
    {
      question: '可以批次轉換並一次下載嗎？',
      answer:
        '可以。選擇多張圖片後點擊「開始批次轉換」，轉換完成後點擊「全部下載」即可打包為 ZIP 檔案一次下載。',
    },
    {
      question: '為什麼 TIFF 格式在某些瀏覽器裡不能轉換？',
      answer:
        '瀏覽器原生 Canvas 不支援直接解碼 TIFF。本工具使用純前端 JS 函式庫在本機解析 TIFF 檔案，絕大多數場景都能正常轉換；如遇特殊編碼的 TIFF 無法解析，會提示具體原因。',
    },
  ],
  en: [
    {
      question: 'Are converted images uploaded to a server?',
      answer:
        'No. All conversion runs locally in your browser. Image data never leaves your device — your privacy is fully protected.',
    },
    {
      question: 'Which input / output formats are supported?',
      answer:
        'Input: JPG, PNG, WebP, GIF, BMP, TIFF, SVG, ICO, AVIF and more. Output: JPG, PNG, WebP, BMP, GIF, ICO, AVIF and more. Some formats (e.g. AVIF) require native browser support and fall back automatically when unavailable.',
    },
    {
      question: 'Why does quality drop with some formats?',
      answer:
        'Lossy formats like JPG and WebP compress according to the quality setting. For best quality, choose a lossless format (PNG, BMP) or turn the quality slider all the way up.',
    },
    {
      question: 'Can I convert many images and download them at once?',
      answer:
        'Yes. Add multiple images, click "Start batch conversion", then click "Download all" to get a ZIP archive of every converted file.',
    },
    {
      question: 'Why does TIFF conversion fail in some browsers?',
      answer:
        'Native Canvas cannot decode TIFF directly. This tool parses TIFF files locally with a pure-JS library, which works for most files. If a TIFF uses an unsupported encoding, you will see a specific error reason.',
    },
  ],
  ja: [
    {
      question: '変換した画像はサーバーにアップロードされますか？',
      answer:
        'いいえ。すべての変換はブラウザ上でローカル処理され、画像データがお使いのデバイスから外に出ることはありません。プライバシーは安全に保護されます。',
    },
    {
      question: '対応している入力・出力形式は何ですか？',
      answer:
        '入力：JPG、PNG、WebP、GIF、BMP、TIFF、SVG、ICO、AVIF など。出力：JPG、PNG、WebP、BMP、GIF、ICO、AVIF など。AVIF など一部の形式はブラウザのネイティブ対応が必要で、非対応の場合は自動でフォールバックします。',
    },
    {
      question: '形式によって画質が下がるのはなぜですか？',
      answer:
        'JPG や WebP などの非可逆圧縮形式は、品質設定に応じて圧縮されます。最高品質を保ちたい場合は、PNG や BMP などの可逆形式を選ぶか、品質スライダーを最大にしてください。',
    },
    {
      question: '複数の画像をまとめて変換し、一括ダウンロードできますか？',
      answer:
        'はい。複数の画像を追加して「一括変換を開始」をクリックし、変換後に「まとめてダウンロード」をクリックすると、ZIP アーカイブとして一括ダウンロードできます。',
    },
    {
      question: 'ブラウザによって TIFF が変換できないのはなぜですか？',
      answer:
        'ネイティブの Canvas は TIFF を直接デコードできません。本ツールは純 JS ライブラリで TIFF をローカル解析しており、ほとんどのファイルで正常に動作します。非対応のエンコーディングの場合は、具体的なエラー理由が表示されます。',
    },
  ],
  ko: [
    {
      question: '변환된 이미지가 서버에 업로드되나요?',
      answer:
        '아니요. 모든 변환은 브라우저 내 로컬에서 처리되며, 이미지 데이터는 기기 밖으로 나가지 않아 개인정보가 안전하게 보호됩니다.',
    },
    {
      question: '지원하는 입력/출력 포맷은 무엇인가요?',
      answer:
        '입력: JPG, PNG, WebP, GIF, BMP, TIFF, SVG, ICO, AVIF 등. 출력: JPG, PNG, WebP, BMP, GIF, ICO, AVIF 등. AVIF 등 일부 포맷은 브라우저 네이티브 지원이 필요하며, 지원되지 않을 경우 자동으로 폴백됩니다.',
    },
    {
      question: '왜 일부 포맷은 변환 후 화질이 떨어지나요?',
      answer:
        'JPG나 WebP 같은 손실 압축 포맷은 품질 설정에 따라 압축됩니다. 최고 화질을 유지하려면 PNG나 BMP 같은 무손실 포맷을 선택하거나 품질 슬라이더를 최대로 올리세요.',
    },
    {
      question: '여러 이미지를 한 번에 변환하고 일괄 다운로드할 수 있나요?',
      answer:
        '네. 여러 이미지를 추가한 뒤 "일괄 변환 시작"을 클릭하고, 변환이 끝나면 "전부 다운로드"를 클릭하면 ZIP 아카이브로 한 번에 다운로드할 수 있습니다.',
    },
    {
      question: '브라우저에 따라 TIFF 변환이 안 되는 이유는 무엇인가요?',
      answer:
        '네이티브 Canvas는 TIFF를 직접 디코딩할 수 없습니다. 이 도구는 순수 JS 라이브러리로 TIFF를 로컬에서 파싱하며 대부분의 파일에서 정상 동작합니다. 지원되지 않는 인코딩의 경우 구체적인 오류 원인이 표시됩니다.',
    },
  ],
  es: [
    {
      question: '¿Las imágenes convertidas se suben a un servidor?',
      answer:
        'No. Toda la conversión se realiza localmente en tu navegador. Los datos de la imagen nunca salen de tu dispositivo — tu privacidad está completamente protegida.',
    },
    {
      question: '¿Qué formatos de entrada y salida se admiten?',
      answer:
        'Entrada: JPG, PNG, WebP, GIF, BMP, TIFF, SVG, ICO, AVIF y más. Salida: JPG, PNG, WebP, BMP, GIF, ICO, AVIF y más. Algunos formatos (p. ej. AVIF) requieren soporte nativo y usan una alternativa automáticamente si no están disponibles.',
    },
    {
      question: '¿Por qué baja la calidad en algunos formatos?',
      answer:
        'Los formatos con pérdida como JPG y WebP se comprimen según el ajuste de calidad. Para máxima calidad, elige un formato sin pérdida (PNG, BMP) o sube el control deslizante de calidad al máximo.',
    },
    {
      question: '¿Puedo convertir muchas imágenes y descargarlas todas a la vez?',
      answer:
        'Sí. Añade varias imágenes, haz clic en "Iniciar conversión por lotes" y luego en "Descargar todo" para obtener un archivo ZIP con todos los archivos convertidos.',
    },
    {
      question: '¿Por qué falla la conversión de TIFF en algunos navegadores?',
      answer:
        'El Canvas nativo no puede decodificar TIFF directamente. Esta herramienta analiza los archivos TIFF en local con una biblioteca JS pura y funciona con la mayoría de los archivos. Si un TIFF usa una codificación no compatible, verás un motivo de error concreto.',
    },
  ],
};

// 格式辅助字典（每个输出格式的一行说明 + 输入格式 note）
export interface FormatI18nEntry {
  label: string;
  description: string;
}

export const FORMAT_DICTIONARIES: Record<
  LanguageCode,
  {
    output: Record<string, FormatI18nEntry>;
    inputNote: Record<string, string>;
  }
> = {
  'zh-CN': {
    output: {
      jpg: { label: 'JPEG', description: '有损压缩，兼容性最好，适合照片' },
      png: { label: 'PNG', description: '无损压缩，支持透明，适合图标和截图' },
      webp: { label: 'WebP', description: '体积小、质量好，适合网页和移动端' },
      avif: { label: 'AVIF', description: '新一代格式，压缩率最高，现代浏览器支持' },
      gif: { label: 'GIF', description: '支持动画（仅取首帧），适合简单图形' },
      bmp: { label: 'BMP', description: '无损无压缩，体积大，适合老系统兼容' },
      ico: { label: 'ICO', description: 'Windows 图标格式，多尺寸打包' },
    },
    inputNote: {
      tiff: '使用 UTIF.js 前端解码',
      'tif': '使用 UTIF.js 前端解码',
      svg: '矢量图，转位图时按画布栅格化',
      avif: '依赖浏览器原生 AVIF 解码支持（现代浏览器支持）',
      heic: 'iOS 照片常用格式，使用 heic2any 前端解码',
      heif: '与 HEIC 同属 HEIF 容器格式',
    },
  },
  'zh-TW': {
    output: {
      jpg: { label: 'JPEG', description: '有損壓縮，相容性最好，適合照片' },
      png: { label: 'PNG', description: '無損壓縮，支援透明，適合圖示和截圖' },
      webp: { label: 'WebP', description: '體積小、品質好，適合網頁和行動裝置' },
      avif: { label: 'AVIF', description: '新世代格式，壓縮率最高，現代瀏覽器支援' },
      gif: { label: 'GIF', description: '支援動畫（僅取首影格），適合簡單圖形' },
      bmp: { label: 'BMP', description: '無損無壓縮，體積大，適合舊系統相容' },
      ico: { label: 'ICO', description: 'Windows 圖示格式，多尺寸打包' },
    },
    inputNote: {
      tiff: '使用 UTIF.js 前端解碼',
      'tif': '使用 UTIF.js 前端解碼',
      svg: '向量圖，轉點陣圖時依畫布格點化',
      avif: '依賴瀏覽器原生 AVIF 解碼支援（現代瀏覽器支援）',
      heic: 'iOS 相片常用格式，使用 heic2any 前端解碼',
      heif: '與 HEIC 同屬 HEIF 容器格式',
    },
  },
  en: {
    output: {
      jpg: { label: 'JPEG', description: 'Lossy compression, best compatibility, great for photos' },
      png: { label: 'PNG', description: 'Lossless with transparency, ideal for icons and screenshots' },
      webp: { label: 'WebP', description: 'Small size, good quality — great for web and mobile' },
      avif: { label: 'AVIF', description: 'Next-gen format, highest compression — modern browsers only' },
      gif: { label: 'GIF', description: 'Supports animation (first frame only), good for simple graphics' },
      bmp: { label: 'BMP', description: 'Lossless and uncompressed — large file, legacy system compatibility' },
      ico: { label: 'ICO', description: 'Windows icon format, multi-size package' },
    },
    inputNote: {
      tiff: 'Decoded in-browser with UTIF.js',
      'tif': 'Decoded in-browser with UTIF.js',
      svg: 'Vector format — rasterized to canvas when converted',
      avif: 'Requires native AVIF decoding (supported in modern browsers)',
      heic: 'Common iOS photo format, decoded in-browser with heic2any',
      heif: 'Same HEIF container family as HEIC',
    },
  },
  ja: {
    output: {
      jpg: { label: 'JPEG', description: '非可逆圧縮、互換性が最も高く写真に適しています' },
      png: { label: 'PNG', description: '可逆圧縮、透明背景対応、アイコンやスクリーンショットに最適' },
      webp: { label: 'WebP', description: '小容量で高品質、Webやモバイル向け' },
      avif: { label: 'AVIF', description: '次世代形式、最も圧縮率が高い（最新ブラウザ対応）' },
      gif: { label: 'GIF', description: 'アニメーション対応（先頭フレームのみ使用）、単純な図形向け' },
      bmp: { label: 'BMP', description: '非圧縮・無圧縮、ファイルが大きく旧システム向け' },
      ico: { label: 'ICO', description: 'Windows アイコン形式、マルチサイズ' },
    },
    inputNote: {
      tiff: 'UTIF.js でフロントエンド復号',
      'tif': 'UTIF.js でフロントエンド復号',
      svg: 'ベクター形式、ビットマップ変換時はキャンバスにラスタライズ',
      avif: 'ブラウザのネイティブ AVIF 復号に依存（最新ブラウザ対応）',
      heic: 'iOS 写真で一般的な形式、heic2any でフロントエンド復号',
      heif: 'HEIC と同じ HEIF コンテナファミリー',
    },
  },
  ko: {
    output: {
      jpg: { label: 'JPEG', description: '손실 압축, 호환성이 가장 높고 사진에 적합' },
      png: { label: 'PNG', description: '무손실 압축, 투명 지원, 아이콘과 스크린샷에 최적' },
      webp: { label: 'WebP', description: '작은 크기에 좋은 품질, 웹과 모바일에 적합' },
      avif: { label: 'AVIF', description: '차세대 포맷, 압축률이 가장 높음 (최신 브라우저 지원)' },
      gif: { label: 'GIF', description: '애니메이션 지원 (첫 프레임만 사용), 단순 그래픽에 적합' },
      bmp: { label: 'BMP', description: '무손실 비압축, 파일 크기가 크며 레거시 시스템 호환용' },
      ico: { label: 'ICO', description: 'Windows 아이콘 포맷, 멀티사이즈 패키지' },
    },
    inputNote: {
      tiff: 'UTIF.js로 프론트엔드 디코딩',
      'tif': 'UTIF.js로 프론트엔드 디코딩',
      svg: '벡터 포맷, 비트맵 변환 시 캔버스에 래스터라이즈',
      avif: '브라우저 네이티브 AVIF 디코딩 필요 (최신 브라우저 지원)',
      heic: 'iOS 사진에 흔한 포맷, heic2any로 프론트엔드 디코딩',
      heif: 'HEIC와 같은 HEIF 컨테이너 계열',
    },
  },
  es: {
    output: {
      jpg: { label: 'JPEG', description: 'Compresión con pérdida, máxima compatibilidad, ideal para fotos' },
      png: { label: 'PNG', description: 'Sin pérdida con transparencia, ideal para iconos y capturas' },
      webp: { label: 'WebP', description: 'Tamaño pequeño y buena calidad, ideal para web y móvil' },
      avif: { label: 'AVIF', description: 'Formato de nueva generación, mayor compresión (solo navegadores modernos)' },
      gif: { label: 'GIF', description: 'Soporta animación (solo se usa el primer fotograma), bueno para gráficos sencillos' },
      bmp: { label: 'BMP', description: 'Sin pérdida y sin comprimir — archivo grande, para compatibilidad con sistemas antiguos' },
      ico: { label: 'ICO', description: 'Formato de iconos de Windows, paquete de varios tamaños' },
    },
    inputNote: {
      tiff: 'Decodificado en el navegador con UTIF.js',
      'tif': 'Decodificado en el navegador con UTIF.js',
      svg: 'Formato vectorial — se rasteriza al convertir a mapa de bits',
      avif: 'Requiere decodificación AVIF nativa (soportado en navegadores modernos)',
      heic: 'Formato común en fotos de iOS, decodificado con heic2any',
      heif: 'Pertenece a la misma familia de contenedores HEIF que HEIC',
    },
  },
};

function formatMsg(msg: string, vars?: Record<string, string | number>): string {
  if (!vars) return msg;
  return msg.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LanguageCode>(() => getSavedLanguage());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* noop */
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const setLang = useCallback((next: LanguageCode) => {
    setLangState(next);
  }, []);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>): string => {
      const dict = DICTIONARIES[lang];
      const raw = dict[key] ?? DICTIONARIES['zh-CN'][key] ?? key;
      return formatMsg(raw, vars);
    },
    [lang],
  );

  const value = useMemo<I18nContextValue>(
    () => ({ lang, setLang, t, languageNames: LANGUAGE_NAMES }),
    [lang, setLang, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
}
