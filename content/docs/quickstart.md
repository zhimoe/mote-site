---
title: 快速开始
description: 从下载或构建开始，登录模型、准备共享运行环境、跑通第一次对话，再启动 Web Terminal 或进入 MoteBench 桌面工作台。
group: 开始
en: QUICKSTART
updated: 2026-12-30
---

Mote 有两种日常形态：**终端里的 `mote`** 与 **桌面上的 MoteBench**。二者共享同一颗内核、同一份配置与同一套会话存储。这一页帮你在几分钟内跑通第一条指令。

> [!NOTE]
> 下载 **Mote v{{downloadVersion}}** 即可使用 [TUI 长任务](/docs/tui/#用目标和测试驱动长任务)。只有[从源码构建](#从源码构建)时才需要 Go 1.27+。

## 选择你的入口

| 你想做什么 | 推荐入口 | 继续阅读 |
| --- | --- | --- |
| 在图形化工作台里管理多标签会话、Git、文件与终端 | MoteBench | [MoteBench 指南](/docs/desktop/) |
| 在终端里读仓库、改代码、跑测试与回退 | 终端 TUI | [终端 TUI](/docs/tui/) |
| 写脚本、放进 CI 或校验结构化输出 | Headless CLI | [命令行与脚本](/docs/cli/) |
| 把 Agent 嵌进编辑器或自己的服务 | ACP / RPC / HTTP / SDK | [Web API](/docs/web-api/) · [SDK](/docs/sdk/) |
| 给团队或产品部署多租户控制面 | mote-gateway | [多租户网关](/docs/gateway/) |

## 获取 Mote

### 下载预编译二进制

在 [GitHub Releases](https://github.com/zhimoe/mote/releases/tag/v{{downloadVersion}}) 下载对应平台的二进制与 `SHA256SUMS`：

| 平台 | 文件 |
| --- | --- |
| macOS（Apple Silicon） | `mote-darwin-arm64` |
| Linux（x86_64） | `mote-linux-amd64` |
| Windows（x64） | `mote-windows-amd64.exe` |

下载后请按 `SHA256SUMS` 核对文件。macOS 和 Linux 用户可将对应文件重命名为 `mote`，执行 `chmod +x mote` 后用 `./mote` 启动。Windows 用户可在 PowerShell 中运行 `.\mote-windows-amd64.exe`。下文的 `./bin/mote` 请替换为实际路径。

### 从源码构建

安装 Git 和 Go 1.27+，在终端中执行

```sh
git clone --branch v{{moteVersion}} https://github.com/zhimoe/mote.git
cd mote
go build -o bin/mote ./cmd/mote
./bin/mote --help
```

### 登录与自检

Mote 支持 DeepSeek、OpenAI（Chat Completions 与 Responses）、Anthropic、Google Gemini 与任意 OpenAI 兼容端点，并可配置故障自动切换的 `fallback` 备用模型。运行登录向导，再检查环境：

```sh
./bin/mote login
./bin/mote doctor
```

凭据按 `0600` 权限原子写入 `~/.config/mote/credentials.json`，`config.json` 只保存环境变量名或 profile。`doctor` 会检查当前 provider、模型、工作区信任、沙箱后端与已加载的工具和扩展。

> [!TIP]
> 配置目录遵循 `MOTE_CONFIG_DIR`，数据目录遵循 `MOTE_DATA_DIR`。想让 `mote` 在任意目录可用，把可执行文件所在的目录加入 `PATH` 即可，下文统一写作 `mote`。

### 开箱即用的运行环境与内置技能

Mote 在 TUI、单次执行（`-p` / `run` / `exec`）与 `serve` 启动后，会在后台准备一份共享的 `<data_dir>/runtime` 环境，并把 Python、Node 与工具目录优先加入 Shell 的 `PATH`：

- **Python 虚拟环境**（`runtime/python`）：优先用 `uv venv`，没有 `uv` 时用 `python3 -m venv`，预装 `pypdf`、`pdfplumber`、`python-docx`、`openpyxl`、`python-pptx`、`reportlab`、`Pillow`、`requests`、`httpx`、`pandas`、`numpy`、`matplotlib`。安装后与缓存命中时都会用 `-I` 隔离解释器校验模块。
- **Node 前缀**（`runtime/node`）：仅在宿主同时有 `node` 与 `npm` 时准备，安装 `docx`、`pptxgenjs`、`xlsx` 并通过 `NODE_PATH` 暴露；缺少 Node 时保持可选。
- **内置技能**：`pdf`、`docx`、`xlsx`、`pptx` 四个文档技能随 Mote 内嵌并物化到 `<data_dir>/builtin-skills/<version>`，自动出现在技能目录中；用户或工作区同名技能可覆盖内置技能。
- **附加工具**：设置 `MOTE_TOOLS_DIR`（例如 MoteBench 随应用分发的 `tools/` 目录）后，`rg`、`fd`、`agent-browser` 会优先解析、注入 `PATH` 并在沙箱中只读挂载。
- 设置 `MOTE_DISABLE_RUNTIME_ENV=1` 可关闭自动准备；沙箱只读挂载环境目录，仅 `runtime/cache` 可写。完整说明见 [配置、信任与沙箱](/docs/configuration/#共享运行环境与内置技能)。

## 第一次对话

在任意项目目录运行 `mote` 打开交互式 TUI，当前目录就是工作区：

```sh
cd ~/aurora
mote
```

输入你的第一条任务，并在消息里用 `@` 引用文件：

```text
Summarize @README.md
```

- 输入 `/` 触发命令补全，`/help` 查看分组帮助。
- `/btw <问题>` 复用当前热缓存发起只读旁路提问，不污染当前对话历史。
- `/plan <task>` 以只读方式生成计划；`/plan edit` 用 `$VISUAL` / `$EDITOR` 修改计划草案，`/plan approve` 恢复原权限模式并开始执行。
- `/undo` 与 `/redo` 无损步进撤销 / 重做上一轮消息与文件修改；`/changes` 查看逐文件快照，`/rewind` 回到指定历史消息。
- `/resume` 重新打开历史会话；`/review` 对当前 Diff 发起只读审查。

也可以用一条命令带首条消息或指定完全宿主访问模式启动：

```sh
mote "检查当前项目"
mote --yolo             # 等价于 --dangerously-skip-permissions，完全宿主访问
mote -- "doctor"        # 与子命令重名或以 - 开头时，用 -- 传入
```

## 启动 Web Terminal

`mote serve` 一次启动内嵌 Web Terminal、HTTP/SSE/WS API 与可选文件服务：

```sh
mote serve --port 4096
```

打开 [http://127.0.0.1:4096](http://127.0.0.1:4096)。非回环地址未指定令牌时会自动生成临时令牌；需要固定令牌时设置 `MOTE_SERVE_TOKEN` 或传入 `--token`。启用上传、产物发布与下载需要同时加上 `--files`。

> [!WARNING]
> 一个 `mote serve` 实例只对应一个受信任工作区，持有服务令牌即可访问该实例的全部会话。需要多租户、RBAC 与配额时，请使用独立的 [多租户网关](/docs/gateway/)，不要把同一实例分给互不信任的用户。

## 进入 MoteBench

MoteBench 当前版本为 **{{benchVersion}}**，支持 macOS 13+（Apple Silicon）与 Windows x64。仓库目前仍为私有；已发布的 [GitHub Release](https://github.com/zhimoe/mote-bench/releases/tag/v{{benchVersion}}) 提供：

| 平台 | 安装包 |
| --- | --- |
| macOS（Apple Silicon） | `mote-bench-{{benchVersion}}-arm64.dmg`（内含 `MoteBench.app`） |
| Windows（x64） | `mote-bench-setup-{{benchVersion}}-amd64.exe`（NSIS 安装包） |
| 校验 | `SHA256SUMS` |

下载与源码构建都需要私有仓库访问权限。没有权限时可先使用公开的 Mote 终端版。已有权限的开发者可查看[桌面构建步骤](/docs/desktop/#构建与打包)。

安装后，先在「设置 → 提供商与模型」测试连接，再选择可信项目目录。首次手选新目录默认会信任该项目。打开 Windows 便携版时，请保留可执行文件旁的运行时、工具和技能目录。

## 接下来

- 想系统了解桌面端：读 [MoteBench 指南](/docs/desktop/)。
- 想学完终端工作流：读 [终端 TUI](/docs/tui/) 与 [子代理与工作树](/docs/agents/)。
- 想管好权限与环境：读 [配置、信任与沙箱](/docs/configuration/)。
- 想把 Mote 接入产品：读 [Web API](/docs/web-api/)、[SDK](/docs/sdk/) 与 [多租户网关](/docs/gateway/)。
