---
title: 快速开始
description: 从下载或构建开始，登录模型、跑通第一次对话，再启动 Web Terminal 或进入 MoteBench 桌面工作台。
group: 开始
en: QUICKSTART
updated: 2026-12-16
---

Mote 有两种日常形态：**终端里的 `mote`** 与 **桌面上的 MoteBench**。二者共享同一颗内核、同一份配置与同一套会话存储。这一页帮你在几分钟内跑通第一条指令。

> [!NOTE]
> 当前 Mote 版本为 **2.0.2**，需要 Go 1.27 或更高版本；MoteBench 版本为 1.0.0，支持 macOS 13+（Apple Silicon）与 Windows x64。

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

在 [GitHub Releases](https://github.com/zhimoe/mote/releases/tag/v2.0.2) 下载对应平台的二进制与 `SHA256SUMS`：

| 平台 | 文件 |
| --- | --- |
| macOS（Apple Silicon） | `mote-darwin-arm64` |
| Linux（x86_64） | `mote-linux-amd64` |
| Windows（x64） | `mote-windows-amd64.exe` |

也可以从源码构建，只需要 Go 1.27+：

```sh
git clone https://github.com/zhimoe/mote.git
cd mote
go build -o bin/mote ./cmd/mote
./bin/mote --help
```

### 登录与自检

Mote 支持 DeepSeek、OpenAI、Anthropic 与任意 OpenAI 兼容端点。运行登录向导，再检查环境：

```sh
./bin/mote login
./bin/mote doctor
```

凭据按 `0600` 权限原子写入 `~/.config/mote/credentials.json`，`config.json` 只保存环境变量名或 profile。`doctor` 会检查当前 provider、模型、工作区信任、沙箱后端与已加载的工具和扩展。

> [!TIP]
> 配置目录遵循 `MOTE_CONFIG_DIR`，数据目录遵循 `MOTE_DATA_DIR`。想让 `mote` 在任意目录可用，把 `bin/mote` 加入 `PATH` 即可，下文统一写作 `mote`。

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
- `/plan <task>` 以只读方式生成计划；`/plan approve` 恢复原权限模式并开始执行。
- `/changes` 查看本次会话的逐文件快照；`/rewind` 选择消息并恢复文件快照。
- `/resume` 重新打开历史会话；`/review` 对当前 Diff 发起只读审查。

也可以用一条命令带首条消息启动：

```sh
mote "检查当前项目"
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

MoteBench 1.0 目前处于内测阶段，源码与安装包尚未公开发布。若你已取得 `mote-bench` 仓库访问权限，可以按下面的步骤在本机构建；否则可以先阅读 [MoteBench 指南](/docs/desktop/) 了解界面与工作流。

需要 Go 1.27+、Node.js 20+（仅构建前端）与 Git：

```sh
# 1. 打包内置 Mote runtime（从 ../mote 读取二进制）
./scripts/package-runtime.sh --os darwin --arch arm64

# 2. 构建前端并嵌进应用
cd webapp && npm install && npm run build && cd ..

# 3. 开发运行：可直接使用 ../mote/bin/mote 或内置 runtime
MOTE_BENCH_MOTE=/abs/path/to/mote/bin/mote go run .

# 4. 打包 macOS 应用与 DMG（MoteBench.app + mote-bench-<version>-<arch>.dmg）
./scripts/build-macos.sh

# 5. 打包 Windows x64（MoteBench.exe + mote-bench-setup-<version>-amd64.exe）
./scripts/build-windows-amd64.sh
```

打包后的应用会优先使用设置页指定的 Mote 路径，其次读取 `MOTE_BENCH_MOTE`，再尝试安装包内置 runtime，最后回退到 `PATH` 中的 `mote`。

## 接下来

- 想系统了解桌面端：读 [MoteBench 指南](/docs/desktop/)。
- 想学完终端工作流：读 [终端 TUI](/docs/tui/) 与 [子代理与工作树](/docs/agents/)。
- 想管好权限与环境：读 [配置、信任与沙箱](/docs/configuration/)。
- 想把 Mote 接入产品：读 [Web API](/docs/web-api/)、[SDK](/docs/sdk/) 与 [多租户网关](/docs/gateway/)。
