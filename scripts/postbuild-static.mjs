#!/usr/bin/env node
/**
 * 静态部署后处理：把平台注入的模板占位符替换为真实静态值，
 * 并写入 SPA 回退配置，使 dist/client 可直接部署到 Cloudflare Pages / 任意静态托管。
 */
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve('dist/client');
const APP_NAME = '图片格式批量转换器';
const APP_DESC =
  '浏览器本地批量转换图片格式，支持 TIFF、HEIC、PNG、JPG、WebP、AVIF 等，图片不上传，保护隐私。';

const file = path.join(OUT, 'index.html');
if (!fs.existsSync(file)) {
  console.error('[postbuild] 未找到 dist/client/index.html，跳过');
  process.exit(1);
}

let html = fs.readFileSync(file, 'utf8');

// 三花括号需先处理，避免被子串替换破坏
html = html.replaceAll('{{{appAvatar}}}', '/favicon.svg');
html = html.replaceAll('{{appAvatar}}', '/favicon.svg');
html = html.replaceAll('{{appName}}', APP_NAME);
html = html.replaceAll('{{appDescription}}', APP_DESC);
// 平台上下文变量在静态托管下置空
for (const key of [
  'appId',
  'userId',
  'tenantId',
  'userName',
  'csrfToken',
  'environment',
  'basename',
]) {
  html = html.replaceAll(`{{${key}}}`, '');
}

// 移除平台埋点脚本（独立部署无需外链统计）
html = html.replace(
  /<script[^>]*src="https?:\/\/[^"]*(?:performance\.iife|tea)[^"]*"[^>]*><\/script>/g,
  '',
);

fs.writeFileSync(file, html, 'utf8');

// SPA 回退
fs.writeFileSync(
  path.join(OUT, '_redirects'),
  '/*    /index.html   200\n',
  'utf8',
);

// 简易 favicon（内联 SVG），避免 404
fs.writeFileSync(
  path.join(OUT, 'favicon.svg'),
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' +
    '<rect width="32" height="32" rx="7" fill="#1c1c1a"/>' +
    '<path d="M9 21.5 14 14l3.6 5.2L20 16l3 5.5H9z" fill="#f2f2f0"/>' +
    '<circle cx="12" cy="11" r="2" fill="#f2f2f0"/></svg>',
  'utf8',
);

const left = html.match(/\{\{[^}]+\}\}/g);
console.log(
  `[postbuild] 完成：占位符残留 ${left ? left.length : 0} 处，已生成 _redirects 与 favicon.svg`,
);
if (left) console.log('[postbuild] 残留：', [...new Set(left)].join(', '));