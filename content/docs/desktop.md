---
title: MoteBench 指南
description: 原生桌面工作台的设计语言、界面导航、会话与代码工作流、扩展配置、快捷键与打包架构。
group: 桌面工作台
en: MOTEBENCH
updated: 2026-12-20
---

MoteBench 是面向开发者的原生 Agent 桌面工作台：以 [Mote](/docs/architecture/) 为内核，MyGo 提供原生窗口与 IPC，Go 宿主负责工作区、会话、Git、终端、规则、技能、MCP 与自动化，WebView 承载 React 19 界面。当前版本 **2.2.0**，内置 Mote 2.2.0 runtime，**运行时不依赖 Node.js**。

![MoteBench 对话与审批界面](/assets/shots/chat.webp "MoteBench 浅色界面：工具时间线、计划看板、写入审批与上下文面板")

## 设计语言

默认主题是「招行红 + 白」的浅色界面：纯白面板、浅灰画布、墨色文字、`#C7000B` 强调色；深色主题为主题石墨灰 + 招行红。所有表面、边框、阴影、圆角、按钮、输入框、菜单与终端都取自同一套 token，没有毛玻璃，深色主题不使用装饰性渐变。

- **主题**：浅色、深色、跟随系统。
- **强调色**：招行红（默认）、宝石蓝、翡翠绿、琥珀橙、玫瑰粉，即时生效并自动保存。
- **语言**：菜单、设置、命令面板、右键菜单、对话框与悬停提示全部为中文；错误信息等动态内容保持后端或模型原文。
- **窗口**：macOS 使用 MyGo `TitleBarHidden` 与 `TrafficLightPosition` 放置原生红黄绿按钮，并通过标题栏 CSS 变量让内容自动避让。

## 界面与导航

整个界面按单一职责分区，不重复堆叠同一入口：

| 区域 | 职责 |
| --- | --- |
| 最左导航轨 | 会话、工作区搜索；分隔线之后是技能与 MCP、规则、自动化任务快捷入口；底部是主题切换与设置 |
| 左侧边栏 | 工作区切换、新建任务、会话列表（分组 / 搜索 / 右键）或工作区搜索 |
| 顶部栏 | 会话标签页与新建 `+`；右侧只保留当前分支、集成终端、工具面板开关与命令面板 |
| 右侧工具面板 | 五个页签：Context（上下文 / 用量 / 计划 / 检查点）、Changes（Git / 会话快照 Diff）、Files（文件树 + 编辑器）、Artifacts（产物）、Agents（子代理） |
| 底部状态栏 | 工作区与工作树标记、Git 分支与变更数、信任状态、会话累计输入 / 输出 token 与费用、连接状态、当前 Mote 版本 |

## 对话与任务

- **多标签会话**：跨工作区多标签、草稿页、后台任务完成与待审批提醒、系统通知和 Dock 角标；切换标签自动恢复会话与草稿。
- **完整事件流**：`thinking_delta`、`text_delta`、工具调用、流式命令输出、计划更新、用量、审批与提问实时呈现；SSE 断线自动重连，游标过期时触发 `resync` 快照。
- **队列与插话**：运行中可以「排队（Queue）」下一条消息，或「插话（Steer）」注入当前轮次；队列支持编辑、单项撤回或一键清空。排队项晋升时依据 `queue_update.promoted_id` 与 `turn_start.user_message_id` 即时替换为真实消息，并在持久历史到达后按 ID 去重。
- **审批与提问卡片**：`approval_required` 展示工具、风险级别、原因与 Diff / 参数预览，支持拒绝、允许一次、本会话始终允许；`ask_required` 支持单选、多选、自定义输入与多问题结构。
- **计划看板**：`update_plan` 实时步骤进度条，可展开清单。
- **精细控制**：模型选择、推理强度（effort）、权限模式（Auto / Plan / YOLO）随会话保存，草稿会话也可预设。
- **会话管理**：重命名、搜索（标题 + 全文）、克隆 / 分叉（含从任意消息分叉）、压缩上下文、从消息回退文件（先预览影响文件）、导出 Markdown / JSON、Token 与费用统计、子代理（Agents）报告与引导。
- **图片与文件附件**：图片支持原生选择器、拖放与剪贴板粘贴（最多 4 张，8 MiB 内）；txt / md / csv / 代码 / PDF 等文件（最多 6 个，单文件 8 MiB 内）会先上传到会话工作区 `mote-upload-*` 并登记为输入产物，对话中仅显示附件卡片与路径清单，点击卡片可预览文本或内置查看 PDF。规划模式直接引用当前工作区内的原文件；外部文件需先放入工作区或切换到可写模式。
- **产物中心**：Agent 发布的产物与随消息上传的输入附件分开管理，支持预览、下载与复制。

## 工作区与代码

### Git 中心

工作区变更列表、分支切换与新建、提交历史、统一 Diff 查看、逐文件 Stage / Unstage、逐 Hunk Stage / Discard、Revert、Commit staged / Commit all，以及通过 `gh` 创建 PR。无 Git 的项目自动回退到 Mote 的会话快照 Diff。

![MoteBench 更改面板：逐文件与逐 Hunk 暂存](/assets/shots/changes.webp "Git 中心：文件级暂存、Diff 与提交")

### 文件浏览器与编辑器

懒加载文件树、多标签、CodeMirror 6 语法高亮、脏状态与 `Cmd/Ctrl+S` 保存、乐观并发 revision 校验、重命名 / 删除 / 新建、二进制识别、CSV / TSV 表格视图与 Reveal。

![MoteBench 文件面板与 CodeMirror 编辑器](/assets/shots/files.webp "文件面板：文件树与 CodeMirror 6 编辑器")

### 工作区搜索与隔离任务

- **工作区搜索**：文件名 + 文本内容搜索，结果一键在编辑器打开；命令面板与侧栏搜索共用该能力。
- **隔离 Worktree**：一句话从最新提交创建 `mote/<slug>` 分支与 worktree 工作区，任务互不干扰。
- **SQLite 检查点**：独立于 Mote 快照的额外安全网，支持手动保存、预览 Diff 与恢复；恢复前自动留存当前状态。
- **内置 Terminal**：多标签 PTY（xterm.js + FitAddon），可拖拽高度、最大化；关闭抽屉后会话保持存活。

## 扩展与配置

### Providers & Models

可视化编辑 DeepSeek、OpenAI、Anthropic 适配器与任意 OpenAI 兼容端点；模板预填、模型建议；API Key 只写入 `credentials.json`（0600），界面永不回显，密钥留空保持原值；支持真实连通性测试（返回延迟、状态与端点）与默认模型切换。配置与 `mote login` / CLI 共享。

### Rules、Skills 与 MCP

- **全局规则**：写入 `~/.config/mote/AGENTS.md`，并自动接入 `agent.system_prompt_file`，对所有工作区生效。
- **工作区规则**：编辑 `MOTE.md`、`AGENTS.md`、`AGENTS.override.md` 或 `CLAUDE.md`，带 32 KB 预算进度、加载顺序说明与信任状态提示。
- **Skills**：扫描 Mote 实际加载的内置（`pdf` / `docx` / `xlsx` / `pptx`）、用户 / 共享 / 配置 / 工作区技能；支持搜索、筛选、新建、编辑（自动生成 frontmatter）、删除、将共享技能复制到个人库，并附带自定义命令浏览与复制。
- **MCP Servers**：结构化添加 / 编辑 / 删除（stdio / http / sse）、启用开关、Required / Deferred / Require confirmation、超时、实时连接状态与工具数量，保留 `env` / `headers` 等手写字段。
- **共享运行环境**：内置 Mote 2.2 runtime 启动后会在后台准备共享 Python / Node 环境，内置文档技能开箱即用；`rg`、`fd` 与 `agent-browser` 随安装包分发并注入 `PATH` 与 `MOTE_TOOLS_DIR`。

### 权限、沙箱与自动化

- **Permissions & Sandbox**：权限模式卡片、沙箱模式卡片、Require sandbox、禁网、私有网络 / 浏览器访问（默认开启，可在权限页关闭）、受保护路径、额外可写目录、Allow / Ask / Deny 规则，以及最大轮次、超时、费用、压缩阈值与并发等 Agent 限制。
- **信任**：首次手动选择的新工作区默认信任；已登记目录保留既有选择，重新选择不会撤销拒绝，历史目录不会批量升级。未信任时项目规则、技能、MCP 与插件保持禁用。
- **Automations（定时任务）**：Cron 表达式与预设、实时校验下次运行时间、启用 / 暂停、立即运行、复用会话、模型选择与开机自启。关闭窗口后应用驻留托盘继续调度；附带 `scheduled-tasks` 技能，可在对话中通过本机回环 API 管理任务。
- **Extensions**：浏览器与网页抓取配置、内置 `agent-browser` 状态检测、插件列表与运行时能力矩阵。
- **命令面板（⌘K）**：命令、会话（本地 + 全文检索）、文件（名称 + 行内容）与工作区统一检索，全键盘操作。

![MoteBench 命令面板](/assets/shots/palette.webp "⌘K：命令、会话、文件与工作区统一检索")

### 诊断与审计

运行时、配置、沙箱、工具、技能与 MCP 概览；可视化编辑原始 `config.json`；导出诊断包；宿主操作写入本地 `audit.jsonl`。诊断导出仅包含白名单字段，不包含环境变量、凭据或对话正文。

## 快捷键

| 操作 | macOS | Windows / Linux |
| --- | --- | --- |
| 命令面板 | ⌘K | Ctrl+K |
| 新建任务 | ⌘N | Ctrl+N |
| 设置 | ⌘, | Ctrl+, |
| 切换侧栏 | ⌘B | Ctrl+B |
| 终端抽屉 | ⌘J / ⌘` | Ctrl+J / Ctrl+` |
| 变更面板 | ⌘⇧G | Ctrl+Shift+G |
| 文件面板 | ⌘⇧F | Ctrl+Shift+F |
| 切换右侧面板 | ⌘⇧E | Ctrl+Shift+E |
| 关闭标签 | ⌘W | Ctrl+W |
| 会话 / 文件 / 搜索 / 变更 | ⌘1 / ⌘2 / ⌘3 / ⌘4 | Ctrl+1…4 |
| 发送 / 换行 | Enter / Shift+Enter | 同左 |
| 停止当前轮次 / 关闭弹层 | Esc | Esc |

输入框中还支持 `/` 调用内置动作与自定义命令、`@` 引用工作区文件。

## 架构

```text
┌──────────────────────────── MoteBench (MyGo native app) ────────────────────────────┐
│  WebView (React 19 + Vite + CodeMirror + xterm)                                     │
│      │  window.mygo.call("Desktop.*")   ▲ sessionEvent / terminalData / imageDrop   │
│      ▼                                   │                                          │
│  Go Host (Desktop, watchers, files, git, terminals, scheduler, audit)               │
│      │  m.config (config.json + credentials.json)                                   │
│      │  m.mote.Manager ── per-workspace `mote serve --port 0 --token … --files`     │
│      ▼                                   │                                          │
│  Mote Kernel (HTTP + SSE, credentials shared with `mote` CLI)                       │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

- 每个工作区按需启动独立的 `mote serve` 进程（随机端口 + 随机 Bearer Token，仅监听 `127.0.0.1`），`--exit-on-stdin-close` 保证应用退出时优雅关闭。
- 宿主通过 SSE 订阅会话事件并转发给 WebView；连接断开后按游标自动重连，游标过期时触发前端快照重载。
- 绑定二进制优先顺序：设置页指定路径 → `MOTE_BENCH_MOTE` → 安装包内置 runtime（首次启动自动解压）→ `PATH` 中的 `mote`。
- 应用数据目录：macOS `~/Library/Application Support/MoteBench`，Windows `%APPDATA%\MoteBench`，可用 `MOTE_BENCH_DATA_DIR` 覆盖。

## 构建与打包

开发或打包需要 Go 1.27+、Node.js 20+（仅前端构建）与 Git，Mote 源码位于同级 `../mote`。

```sh
# 1. 打包内置 Mote runtime
./scripts/package-runtime.sh --os darwin --arch arm64

# 2. 构建前端（输出到 webapp/dist/app/，通过 go:embed 打入应用）
npm ci --prefix webapp && npm run build --prefix webapp

# 3. 开发运行
MOTE_BENCH_MOTE=/abs/path/to/mote/bin/mote go run .

# 4. macOS 应用与 DMG
./scripts/build-macos.sh

# 5. Windows x64（MoteBench.exe + NSIS 安装包；MOTE_SKIP_INSTALLER=1 只生成便携目录）
./scripts/build-windows-amd64.sh
```

两个打包脚本会自动调用 `scripts/package-tools.sh`，把固定版本的 `rg` 与 `fd` 放到 `resources/<os>-<arch>/tools/`，并打包对应平台的 Mote runtime；Windows 脚本在缺少预编译二进制时会交叉编译 `mote-windows-amd64.exe`。打包工具下载会校验固定 SHA-256 后再发布缓存与目标文件。

验证命令：

```sh
# Go 单元测试 + 真实 Mote 集成测试
go test ./... -count=1

# 前端类型检查与构建
cd webapp && npx tsc --noEmit && npm run build

# 真机桌面 E2E（真实 MyGo 窗口 + Mote + Mock 模型端点）
MYGO_E2E=1 go test -run '^TestDesktopE2E$' -count=1 -v .
MYGO_E2E=1 MOTE_E2E_BUNDLED=1 go test -run '^TestDesktopE2E$' -count=1 -v .

# 浏览器 Demo（无 MyGo 时启用内存 Mock 宿主）
cd webapp && npm run dev
```

> [!NOTE]
> MoteBench 2.2.0 已发布：macOS（Apple Silicon）DMG 与 Windows x64 NSIS 安装包随 [GitHub Release](https://github.com/zhimoe/mote-bench/releases/tag/v2.2.0) 提供（仓库目前仍为私有，需要访问权限）。本页描述的界面与截图来自真实前端构建与内置演示宿主。macOS 包为 ad-hoc 签名，未做 Apple 公证，首次打开可能需要在“系统设置 > 隐私与安全性”中放行。

## 安全说明

- Mote 子进程只监听回环地址，Bearer Token 每次启动随机生成；不向 WebView 暴露任何令牌或 API Key。
- API Key 保存于 `~/.config/mote/credentials.json`（0600），界面永不回显；`config.json` 仅保存环境变量名。
- 未信任工作区的项目规则、技能、MCP、插件与 `.mote/config.json` 不会被加载；首次手动选择的新工作区默认信任，已登记目录保留原选择，也可在工作区菜单中显式调整。
- 审批模式、OS 沙箱（macOS Seatbelt / Linux bubblewrap）、Deny 规则与受保护路径由 Mote 内核强制执行；桌面只负责呈现与提交决定。
