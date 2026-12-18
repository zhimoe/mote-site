---
title: 常见问题
description: 关于 Mote 与 MoteBench 的关系、平台支持、模型、沙箱、源码许可、MoteBench 获取方式与多租户部署的常见疑问。
group: 参考
en: FAQ
updated: 2026-12-16
---

## Mote 和 MoteBench 是什么关系？

**Mote** 是用 Go 写成的 Agent 运行时，提供终端 TUI、headless CLI、HTTP/SSE/WS 服务、ACP / JSON-RPC、Go 与 Python SDK，以及独立的多租户网关。**MoteBench** 是围绕 Mote 构建的原生桌面工作台：MyGo 提供原生窗口，Go 宿主管理文件、Git、PTY、检查点与定时任务，WebView 承载 React 19 界面。

MoteBench 的每个工作区按需启动独立的 `mote serve` 子进程，与 `mote` CLI 共享同一份配置、凭据与会话存储。桌面端不修改内核，审批与沙箱由 Mote 强制执行。

## MoteBench 现在在哪下载？

MoteBench 版本 1.0.0 目前处于**内测阶段**，仓库与安装包尚未公开发布。构建脚本已经可以在本地产出 macOS 13+（Apple Silicon）的 `MoteBench.app` 与 DMG，以及 Windows x64 的 `MoteBench.exe`、便携目录与 NSIS 安装包。构建步骤见 [快速开始](/docs/quickstart/#进入-motebench) 与 [MoteBench 指南](/docs/desktop/#构建与打包)。公开发布后会在 Source 页面更新入口。

## 支持哪些平台？

| 产品 | 平台 |
| --- | --- |
| Mote 二进制 | macOS arm64、Linux amd64、Windows amd64 |
| Mote 源码构建 | 需要 Go 1.27 或更高版本 |
| MoteBench | macOS 13+（Apple Silicon）、Windows x64；构建前端需要 Node.js 20+ |
| Python SDK | Python 3.10+；异步客户端额外需要 `httpx` |

目前没有 macOS Intel 与 Linux 桌面版 MoteBench 的官方构建脚本路径；Linux 用户可以使用 Mote 的 TUI 与 Web Terminal。

## Mote 需要 Node.js 或 Python 吗？

运行 Mote 不需要 Node.js：JS/TS 插件与 Codemode 运行在纯 Go 的 **MoeJS** 沙箱中，无 CGO、无外部进程。Python 只在两类场景需要：使用 Python SDK，或运行可选的 Office MCP 示例（生成 DOCX / PPTX / XLSX 与图表）。MoteBench 运行时也不需要 Node.js，只有从源码构建前端时才需要 Node.js 20+。

## 支持哪些模型？

内置适配 DeepSeek、OpenAI、Anthropic，以及任意 OpenAI 兼容端点。通过 `mote login`、MoteBench 的 Providers 面板或 `config.json` 的 `profiles` 配置；用 `api_key_env` 指定环境变量名，实际密钥保存在 `~/.config/mote/credentials.json`（0600）。不同会话可以使用不同模型与推理强度。

## 它和“聊天框 + 复制粘贴”有什么区别？

Mote 的执行循环直接面向工作区：

- 读写文件、运行命令与测试、使用 Git，所有修改都有会话快照，可按文件或代码块回退。
- 每次工具调用在执行前经过策略与审批，子进程受 OS 沙箱约束。
- 任务可以拆给在隔离工作树里并行工作的子代理，审查摘要后再合并。
- 同一会话可以从 TUI 继续到 MoteBench、Web Terminal 或 HTTP 客户端。

## 我的代码和密钥会被发到哪里？

模型请求只会发送到你配置的 provider 端点（或你指定的本地兼容端点）。Mote 本身不提供遥测或云端中转；会话数据保存在本机数据目录（SQLite），API Key 保存在 `~/.config/mote/credentials.json`。如果你使用自建的可选网关与 Docker worker，则数据治理取决于你的部署配置。原始会话历史、上传与产物仍可能包含敏感数据，请把它们放在工作区之外并限制文件权限。

## 为什么 Windows 没有 OS 沙箱？

Mote 明确把原生 Windows 的内核级沙箱列为非目标：Windows 上命令按应用层策略与审批执行，`doctor` 与 `capabilities` 上报 `backend=none`，`no_network=true` 会被拒绝。需要 OS 级隔离时，请在 WSL2 或容器中运行 Mote。MoteBench 的 Windows 版本同样遵循这一边界，界面层不假装拥有不存在的隔离。

## 什么时候该用多租户网关？

只有一个受信任团队或一台个人机器时，直接用 `mote serve`（或 MoteBench）。需要让互不信任的用户共用一个入口、需要登录 / RBAC、按用户隔离会话归属、配额与对象存储时，部署独立的 [mote-gateway](/docs/gateway/)，让每个工作区运行独立的 worker 容器。不要把同一个 `mote serve` 实例分给多个用户。

## 源码是什么许可？

`zhimoe/mote` 仓库目前公开源码，但尚未附带 `LICENSE` 文件；严格来说，它还不是一个带标准开源许可证的项目。源码可供阅读、学习与评估，使用、修改或再分发前请先与作者联系。MoteBench 仓库目前为私有仓库。

## 如何反馈问题或参与贡献？

到 [GitHub Issues](https://github.com/zhimoe/mote/issues) 提交问题与建议。提交代码前建议先读 [架构与安全](/docs/architecture/) 与 [Source 导览](/source/)，并在本地运行 `go test ./...`、`go vet ./...` 与文档引用检查。公开行为变化时请同步更新对应文档。
