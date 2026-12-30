---
title: MoteBench 指南
description: 原生桌面工作台的安装、界面导航、会话与代码工作流、扩展配置、快捷键与打包架构。
group: 桌面工作台
en: MOTEBENCH
updated: 2026-12-30
---

MoteBench {{benchVersion}} 内置 Mote {{moteVersion}}。最多同时打开 5 个会话标签页。打开第 6 个时，工作台会关闭最久未使用的标签页。右键点击要保留的标签，选择「关闭其他标签页」即可集中处理当前任务。

MoteBench 是面向开发者的原生 Agent 桌面工作台：以 [Mote](/docs/architecture/) 为内核，MyGo 提供原生窗口与 IPC，Go 宿主负责工作区、会话、Git、终端、规则、技能、MCP 与自动化，WebView 承载 React 19 界面。安装包已包含 Mote，**运行时不依赖 Node.js**。

![MoteBench 对话与审批界面](/assets/shots/chat.webp "MoteBench 浅色界面：工具时间线、计划看板、写入审批与上下文面板")

## 第一次运行

1. 从[私有仓库的 Release](https://github.com/zhimoe/mote-bench/releases/tag/v{{benchVersion}}) 获取 macOS 或 Windows 安装包。缺少权限时，可先使用[公开的终端版](/docs/quickstart/)。
2. 在「设置 → 提供商与模型」测试连接。桌面与 CLI 共用模型配置，实际使用的内核版本可以不同。
3. 只选择可信项目。首次手选新目录默认信任该项目。先切到规划模式，输入「阅读 @README.md，列出本地启动步骤」。
4. 用 `@` 引用文件，或输入 `/` 选择技能。可写模式会复制附件，规划模式只引用工作区内的原文件。外部附件若在重启或授权过期后无法发送，请重新选择。

## 界面与导航

| 区域 | 职责 |
| --- | --- |
| 最左导航轨 | 会话、工作区搜索；分隔线之后是技能与 MCP、规则、自动化任务快捷入口；底部是主题切换与设置 |
| 左侧边栏 | 工作区切换、新建任务、会话列表（分组 / 搜索 / 右键）或工作区搜索 |
| 顶部栏 | 会话标签页与新建 `+`；右侧提供跨工作区全局待处理收件箱（PendingInbox）、当前分支、集成终端、工具面板开关与命令面板 |
| 右侧工具面板 | 五个页签：Context（上下文 / 用量 / 计划 / 检查点）、Changes（Git / 会话快照 Diff）、Files（文件树 + 编辑器）、Artifacts（产物）、Agents（子代理） |
| 底部状态栏 | 工作区与工作树标记、Git 分支与变更数、信任状态、会话累计输入 / 输出 token 与费用、连接状态、当前 Mote 版本 |

## 对话与任务

- **多标签会话与全局待处理收件箱**：跨工作区多标签、草稿页、后台任务完成与待审批提醒、系统通知和 Dock 角标；顶栏收件箱汇总所有活跃工作区的待审批操作与待回答问题，支持行内直接批准或一键跳转到来源会话。
- **自主目标验收（Goal）**：在输入框开启目标模式，设定验证命令（如 `go test ./...`）、最大轮数与费用上限；卡片与 Context 面板实时展示轮次进度、验证输出与恢复状态，旧内核自动平滑降级。
- **完整事件流**：`thinking_delta`、`text_delta`、工具调用、流式命令输出、计划更新、后台子代理提醒、用量、审批与提问实时呈现；SSE 断线自动重连，游标过期时触发 `resync` 快照。
- **队列与插话**。运行时选择「排队」安排下一轮，或用「插话」补充当前要求。撤回排队消息不会中断正在执行的任务。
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
- **隔离 Worktree 与补丁恢复**：一句话从最新提交创建 `mote/<slug>` 分支与 worktree 工作区，任务互不干扰；子代理在隔离工作树中产生的改动可在右侧 Agents 面板查看基线提交、重启恢复状态，并一键复制或导出统一 Diff 补丁。
- **SQLite 检查点**：独立于 Mote 快照的额外安全网，支持手动保存、预览 Diff 与恢复；恢复前自动留存当前状态。
- **内置 Terminal**：多标签 PTY（xterm.js + FitAddon），可拖拽高度、最大化；关闭抽屉后会话保持存活。

## 扩展与配置

### Providers & Models

可视化编辑 DeepSeek、OpenAI、Anthropic 适配器与任意 OpenAI 兼容端点；模板预填、模型建议；API Key 只写入 `credentials.json`（0600），界面永不回显，密钥留空保持原值；支持真实连通性测试（返回延迟、状态与端点）与默认模型切换。配置与 `mote login` / CLI 共享。

### Rules、记忆、Skills 与 MCP

- **全局与按路径规则**：全局规则写入 `~/.config/mote/AGENTS.md`（自动接入 `agent.system_prompt_file`）；受信任工作区除 `MOTE.md`、`AGENTS.md`、`AGENTS.override.md`、`CLAUDE.md`（32 KB 预算）外，还自动加载 `~/.config/mote/rules/*.md` 与 `.mote/rules/*.md`、`.agents/rules/*.md`、`.claude/rules/*.md`（支持 `paths:` / `globs:` 前置元数据按访问路径按需注入）以及 `.mote/hooks.json` 声明式生命周期钩子。
- **项目级与全局双层记忆**：Memories 面板支持在「当前项目」（`~/.config/mote/projects/<key>/memories.json`，按 Git 主仓根隔离且同仓多 Worktree 自动共享、不污染工作区 Git）与「全局个人」（`~/.config/mote/memories.json`，跨项目共享）之间切换管理；对话回复底部的记忆反馈条同样支持按作用域就地修改或忘记。
- **Skills**：扫描 Mote 实际加载的内置（`pdf` / `docx` / `xlsx` / `pptx`）、用户 / 共享 / 配置 / 工作区技能；支持搜索、筛选、新建、编辑（自动生成 frontmatter）、删除、将共享技能复制到个人库，并附带自定义命令浏览与复制。
- **MCP Servers**：结构化添加 / 编辑 / 删除（stdio / http / sse）、启用开关、Required / Deferred / Require confirmation、超时、实时连接状态与工具数量，保留 `env` / `headers` 等手写字段。
- **共享运行环境**：内置 Mote 运行时 启动后会在后台准备共享 Python / Node 环境，内置文档技能开箱即用；`rg`、`fd` 与 `agent-browser` 随安装包分发并注入 `PATH` 与 `MOTE_TOOLS_DIR`。

### 权限、沙箱与自动化

- **Permissions & Sandbox**：权限模式卡片、沙箱模式卡片、Require sandbox、禁网、私有网络 / 浏览器访问（默认开启，可在权限页关闭）、受保护路径、额外可写目录、Allow / Ask / Deny 规则，以及最大轮次、超时、费用、压缩阈值与并发等 Agent 限制。
- **信任**：首次手动选择的新工作区默认信任；已登记目录保留既有选择，重新选择不会撤销拒绝，历史目录不会批量升级。未信任时项目规则、技能、MCP 与插件保持禁用。
- **Automations（定时任务）**：Cron 表达式与预设、实时校验下次运行时间、启用 / 暂停、立即运行、复用会话、模型选择与开机自启。关闭窗口后应用驻留托盘继续调度；附带 `scheduled-tasks` 技能，可在对话中通过本机回环 API 管理任务。
- **Extensions**：浏览器与网页抓取配置、内置 `agent-browser` 状态检测、插件列表与运行时能力矩阵。
- **命令面板（⌘K）**：命令、会话（本地 + 全文检索）、文件（名称 + 行内容）与工作区统一检索，全键盘操作。

![MoteBench 命令面板](/assets/shots/palette.webp "⌘K：命令、会话、文件与工作区统一检索")

### 工作台 Chrome 与账号隔离

在支持浏览器管理的内测版中，打开「设置 → 扩展」，启用独立持久化 Profile 和有头模式。关闭外部连接后即可提前登录。启用域名白名单时不支持提前登录。

- 工作区之间可共享登录态。任务标签页分开并不隔离账号，需要隔离时使用不同专用目录。
- 标签页预览只供查看。扫码或二次验证请切换到工作台 Chrome 完成。
- 清除登录态会删除整个专用 Profile 和恢复文件。先结束相关任务并核对路径，勿使用个人 Chrome 目录。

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

需要 MoteBench 仓库权限、Git、Node.js 22 和 go.mod 指定的 Go 工具链。以下命令在 MoteBench 根目录执行，假设内核源码位于 `../mote`。

```sh
(cd ../mote && go build -o bin/mote ./cmd/mote)
npm ci --prefix webapp
npm run build --prefix webapp
MOTE_BENCH_MOTE="$PWD/../mote/bin/mote" go run .
```

修改前端后须重新构建并启动宿主。`npm run dev --prefix webapp` 使用模拟数据。真实桌面验收可运行 `python3 desktop-eval/run.py`，需要图形桌面。

- macOS 运行 `./scripts/build-macos.sh` 生成本机架构的 DMG。
- Windows x64 运行 `./scripts/build-windows-amd64.sh`。跨平台打包需要 `makensis`，缺少时只生成便携目录。
- 两端脚本默认编译相邻工作树中的内核，含未提交修改。可用 `MOTE_BIN` 指定目标内核。发布前用 `shasum -a 256 -c dist/SHA256SUMS` 核对文件。

## 安全说明

- Mote 子进程只监听回环地址，Bearer Token 每次启动随机生成；不向 WebView 暴露任何令牌或 API Key。
- API Key 保存于 `~/.config/mote/credentials.json`（0600），界面永不回显；`config.json` 仅保存环境变量名。
- 未信任工作区的项目规则、技能、MCP、插件与 `.mote/config.json` 不会被加载；首次手动选择的新工作区默认信任，已登记目录保留原选择，也可在工作区菜单中显式调整。
- 审批模式、OS 沙箱（macOS Seatbelt / Linux bubblewrap）、Deny 规则与受保护路径由 Mote 内核强制执行；桌面只负责呈现与提交决定。
