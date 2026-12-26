# mote.zhi.moe

[Mote 官网](https://mote.zhi.moe/)包含交互首页、Mote 与 MoteBench 使用文档、源码导览。站点用 Node.js 生成静态页面，客户端使用 TypeScript 和 Canvas，不需要后端。

## 本地预览

使用与 CI 一致的 Node.js 22。

```sh
npm ci
npm run dev
```

访问 http://127.0.0.1:4173/ 。预览服务器读取 `dist/`，没有热更新。修改源码后在另一个终端运行 `npm run build`，再刷新页面。可用 `PORT=4174 npm run dev` 切换端口。

## 内容维护

- **版本**。从 2.4.2 起，`content/site.mjs` 中的 `moteVersion` 同时用于源码、CLI 和 MoteBench 下载。若安装包延后发布，可单独指定对应版本。先确认 GitHub Releases 有对应文件。标签可能早于二进制发布。文档正文使用 `{{moteVersion}}`、`{{downloadVersion}}` 和 `{{benchVersion}}`。
- **文档**。`content/docs/*.md` 的 frontmatter 包含 title、description、group、en 和 updated。新增页面还需登记到 `content/site.mjs` 的 DOC_GROUPS。搜索索引按二级标题切分。
- **页面**。`scripts/templates/` 管理首页、文档和源码页，`scripts/layout.mjs` 管理共享导航与元信息。交互和样式在 `src/`。首页粒子图支持暂停、减少动态效果和离屏停绘。
- **资源**。`public/assets/shots/` 保存桌面演示截图。品牌改版时同步检查 `public/assets/og.png`（1200 × 630）。Instrument Sans 和 JetBrains Mono 已自托管，中文使用系统无衬线字体。只有更新西文字体时才需要 `npm run fonts`，依赖 curl、pyftsubset 和 Brotli。

## 验证与部署

`npm run build` 生成 HTML、搜索索引、sitemap、llms.txt 和 CNAME，并检查站内链接、锚点及搜索目标。若相邻目录有 `../mote`，还会检查 GitHub 主分支文档和源码引用，检查前请同步该仓库。

推送到 main 会触发 [GitHub Pages 工作流](.github/workflows/pages.yml)，发布 `dist/` 到 mote.zhi.moe。
