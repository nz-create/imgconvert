# 部署到 Cloudflare Pages

## 本包已做的修复

| 问题 | 原状态 | 已修复 |
| --- | --- | --- |
| 依赖源指向内网 | `package-lock.json` 中 24 条指向 `miaoda-release-npm-cache.feishu.cn`，另有 868 条指向淘宝镜像 | 892 条 `resolved` 全部改写为 `registry.npmjs.org`，新增 `.npmrc` 固定源 |
| 构建脚本失效 | `npm run build` 调 `bash scripts/build.sh`，而 `build.sh` 依赖 `build:client` / `build:server` / `gen:openapi` 三个 `package.json` 中不存在的脚本，必然失败 | 改为 `vite build && node scripts/postbuild-static.mjs` |
| 安装钩子联网 | `postinstall` 执行 `fullstack-cli action-plugin init`，CI 上无此二进制 | 已移除 |
| HTML 模板占位符 | 产物里残留 `{{appName}}`、`{{appId}}`、`{{basename}}` 等平台变量，静态托管不会替换，标题会显示成字面量 | 新增 `scripts/postbuild-static.mjs` 构建后替换为真实值 |
| SPA 路由 | 无 | 构建后自动生成 `_redirects`（`/* /index.html 200`） |
| favicon 404 | 指向 `{{appAvatar}}` | 构建后生成 `favicon.svg` 并指向它 |

构建产物目录：**`dist/client`**

---

## Cloudflare Pages 配置

在 Dashboard → Workers & Pages → Create → Pages → Connect to Git，选中仓库后填写：

| 配置项 | 值 |
| --- | --- |
| Framework preset | Vite |
| Build command | `npm install && npm run build` |
| Build output directory | `dist/client` |
| 环境变量 `NODE_VERSION` | `20` |

> 构建命令用 `npm install` 而非 `npm ci`：锁文件是在 Linux 环境生成的，只记录了 rolldown / lightningcss / tailwind oxide 的 linux-x64 原生绑定。`npm install` 会在构建时自动补装当前平台缺失的绑定，而 `npm ci` 严格按锁文件安装，换平台就会因找不到二进制而失败。

首次构建约 2–4 分钟（依赖 887 个）。

---

## 关于 Deploy command（`npx wrangler deploy`）

如果你的项目是 Workers + Static Assets，会在构建后执行 `npx wrangler deploy`。此时必须依靠包内的 `wrangler.toml`，否则会报：

```
✘ [ERROR] Cannot modify Vite config: could not find a supported defineConfig() call as the default export.
```

原因是 wrangler 检测到 Vite 项目后会尝试注入 `@cloudflare/vite-plugin`，而本项目的 `vite.config.ts` 使用的是 `@lark-apaas/coding-preset-vite-react` 包装过的 `defineConfig`，结构不标准，自动注入失败。

包内 `wrangler.toml` 明示了 `assets.directory = "./dist/client"`，wrangler 会跳过 Vite 自动改造，直接发布静态资源，无需 Worker 脚本。同时把 `_redirects` 的等价能力交给 `not_found_handling = "single-page-application"`。

另外请把 Dashboard 里的 Output Directory 从 `dist` 改为 `dist/client`。

### 为什么产物里不再有 `_redirects`

Workers Static Assets 不允许在 `_redirects` 中出现 `/* /index.html 200`，会判定为无限循环：

```
Invalid _redirects configuration:
Line 1: Infinite loop detected in this rule. ... [code: 100324]
```

原因是该规则会把请求重写到 `/index.html`，而重写后的路径又会再次命中同一条规则。Workers 平台的正确做法是交给 `wrangler.toml` 的 `not_found_handling = "single-page-application"`，由平台层处理 SPA 回退。

因此构建分两种模式：

| 命令 | 产物 | 适用 |
| --- | --- | --- |
| `npm run build` | 不含 `_redirects` | Workers + Static Assets（默认，配合 `wrangler.toml`） |
| `npm run build:pages` | 含 `_redirects` | Cloudflare Pages 或其它静态托管 |

---

## 方式二：Wrangler 直传（不接 Git）

```bash
npm install
npm run build
npx wrangler pages deploy dist/client --project-name=imgconvert
```

适合只想快速上线、不想连仓库的场景。

---

## 方式三：直接上传预构建产物

如果不想让 Cloudflare 跑构建，可用同目录下的 `离线图片转换工具-预构建dist.zip`，解压后把内容传到 Pages 的 Direct Upload 即可。该包已包含 `_redirects` 与 `favicon.svg`。

---

## 本地开发

```bash
npm install
npm run dev        # Vite dev server，默认 8001 端口
npm run build      # 生产构建，输出 dist/client
npm run typecheck  # 类型检查
```

---

## 注意事项

1. **字体**：构建会把字体引用重写为 `https://miaoda.feishu.cn/fonts`，属于公网 CDN，可正常加载；若要完全断网可用，需另行把字体本地化。
2. **埋点脚本**：原模板会注入字节 performance 埋点，构建后处理已自动移除。
3. **水印**：`@lark-apaas/client-toolkit-lite` 运行时会插入 `<miaoda-watermark>` 空元素，不影响功能；如需彻底去除，需替换该包或改用自建 App 外壳。
4. **本地路由**：`/` 为介绍页，`/convert` 为操作页，旧路径 `/tools/*`、`/image-convert` 自动重定向到 `/convert`。