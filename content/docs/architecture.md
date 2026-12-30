---
title: 架构与安全
description: Mote 的双模架构、模块职责、一轮请求的执行过程、当前能力、安全边界与验证范围。
group: 接入与部署
en: ARCHITECTURE & SECURITY
updated: 2026-12-30
---

Mote 面向两个工作场景：Coding 用户要能读仓库、局部修改、运行验证、查看差异并回退；Cloud Web 用户要能上传业务材料、调研、分析、生成可验证的文档，并在断线后取回结果。两者共享执行循环、模型、审批、追踪与会话。

`mote serve` 的部署边界是**一个实例、一个受信任工作区**；多租户控制面由独立 [网关](/docs/gateway/) 承担，每个工作区调度独立 worker。

## 实际架构

| 层 | 位置 | 职责 |
| --- | --- | --- |
| 入口 | `cmd/mote`、`cmd/mote-server`、`internal/cli`、`internal/transport` | TUI、headless、ACP、JSON-RPC、HTTP、SSE、同源 WebSocket 和内嵌 Web Terminal |
| 嵌入 | `pkg/mote`、`sdk/python`、`sdk/typescript` | Go SDK；Python 同步 / 异步 HTTP、子进程 RPC 与网关客户端；TypeScript HTTP/SSE、RPC 与网关客户端 |
| 组装 | `internal/core/runtime` | 解析配置、装配工具和扩展、管理模型、子 Agent 与共享运行环境 |
| 执行 | `internal/core/engine`、`internal/llm` | 多步调用、策略判断、审批、上下文、追踪与回退 |
| 能力 | `internal/tools`、`internal/memory`、`internal/mcp`、`internal/plugins`、`internal/skills`、`internal/instructions`、`internal/runtimeenv` | 本地编码与常驻 `LSPPool`、双层持久记忆、远程 MCP、MoeJS 插件与 `hooks.json` 命令钩子、技能、按路径规则指令与共享 Python/Node 运行环境 |
| 边界与存储 | `internal/security`、`internal/sandbox`、`internal/store` | 工作区信任、子进程沙箱、审计、内存或 SQLite |
| 平台控制面（可选） | `platform/gateway`、`cmd/mote-gateway` | 登录 / RBAC、会话归属、配额、SSE / 审批代理、对象存储与签名 URL、每工作区 Docker 容器 / 卷运行器 |

一次常规轮次由 `turn_start` 开始，可发出 `text_delta`、`approval_required`、`approval_resolved`、`tool_call_start`、`tool_call_result` 与 `usage`，以 `done` 结束。工具风险为 `read`、`write` 和 `exec`。HTTP / SSE / WS 与 JSON-RPC 传输层为会话分配递增的 `seq` 并支持持久化事件重放；TUI、headless 与 ACP 直接消费引擎事件，不提供同等的会话内重放。`turn_start` 负载包含 `user_message_id`（本轮用户消息在历史中的 ID，插件 `user_prompt` 钩子拒绝或写入失败时不会落库）；`queue_update` 快照始终包含 `promoted_id`（常规更新为空串，HTTP 持久化排队轮次晋升时为新轮次 `turn_id`，快照不可用时为 `resync_required`）。

```json
{"seq":7,"id":"event-7","session_id":"s1","turn_id":"t1","timestamp":"2026-12-12T00:00:00Z","type":"text_delta","payload":{"text":"报告已生成"}}
```

## 一轮请求如何执行

1. **绑定输入**：CLI、TUI、编辑器或 Web 将输入绑定到工作区和会话。HTTP 客户端可在会话忙时选择插话、排队或拒绝。
2. **组装与循环**：运行时组装模型、工具和权限；引擎循环处理模型输出，在工具执行前检查策略与审批。只读调用可并行，写操作顺序执行。
3. **隔离与合并**：内置文件工具记录快照；独立工作树中的修改先由父会话审查，合并后才进入父会话的回退记录。外部命令和 MCP 的副作用需要单独核对。
4. **事件与恢复**：Web 客户端按会话游标接收事件，断线后可续传并查询当前状态。任务已开始但进程中断时，先核对已执行的操作，再决定是否重试。

## 当前能力

| 领域 | 当前可用 |
| --- | --- |
| Coding | 读写（含智能引号 / 行尾空白容错回退）、搜索、常驻增量 `LSPPool` 诊断、`repo_map`、`project_check`、Git、多文件补丁、无损 `/undo` + `/redo`、按代码块撤销、带冲突检测的 `/rewind`、`/btw` 零污染旁路提问、`/plan edit` 外部编辑器改计划、持久输入历史、`/transcript` 阅读态、`/settings` 与统一底部状态栏；内置编辑单文件限 8 MiB |
| 命令 | 前台输出事件、后台交互管道、Unix PTY、分页日志、超时和退出状态 |
| 调度 | 异步执行、同会话 FIFO 队列（revision、编辑 / 撤回 / 清空、晋升 `promoted_id`）、统一提交决策 `SubmitInput`、幂等键、`turn_start.user_message_id`、持久化重放、未领取任务恢复 |
| 隔离 | 本地文件工具、macOS / Linux 默认要求 OS 子进程沙箱；Windows 明确不提供原生沙箱；子代理工作树审查与合并；外部域名 allow / deny 与不可信输出后的执行 / 出口审批 |
| 环境 | 共享运行环境：后台准备 Python 虚拟环境（`uv venv` 或 `python3 -m venv`，预装 PDF / Office / 数据 / 绘图库）与可选 Node npm 前缀（`docx`、`pptxgenjs`、`xlsx`）；安装后与缓存命中以隔离解释器校验模块，Node 仅在宿主具备 `node` + `npm` 时准备并校验包清单；注入 `PATH` / `NODE_PATH` / 缓存目录，沙箱只读挂载环境目录且仅 `runtime/cache` 可写；`MOTE_TOOLS_DIR` 指向随应用分发的 `rg`、`fd`、`agent-browser` |
| 办公 | 网页搜索、抓取、外部 agent-browser（会话隔离、截图与下载产物交付）、内置 `pdf` / `docx` / `xlsx` / `pptx` 技能（含只读解析脚本）、CSV / XLSX / PDF 分析、可选办公生成 MCP（DOCX、PPTX、PNG 图表与带公式图表的 XLSX 月结报告） |
| Web | 会话、审批、纠偏、重连、可选文件栏、上传、挂载文件注册、文本预览、按 ID 下载不可变产物；`GET /api/v1/skills` 每次请求重新发现技能并刷新提示；独立网关提供多租户 / 角色、签名直传下载、产物归档与 Docker 工作区隔离 |
| 内核 | 多步循环、取消、Steer、结构化自动压缩（熔断、checkpoint 重注、保留当前任务与最近完整 exchange）、Unicode token 估算与校准、稳定 System / 工具前缀与缓存观测、工具结果预算与持久化替换、子 Agent、审批 provenance；系统提示由工具元数据生成 `<tools>` / `<tool_rules>`，项目指令、技能与运行环境使用独立标签区段，并在重载、技能刷新与指令更新后重建；`tool_search` 激活按会话保持 |
| 扩展 | SKILL.md、内置文档技能物化到 `<data_dir>/builtin-skills/<version>`、项目级与全局双层记忆（`<project_memory>` / `<personal_memory>`）、按路径匹配的 `rules/*.md`、MCP 资源 / 提示模板 / 延迟工具与远程 OAuth 2.1、`.mote/hooks.json` 声明式生命周期命令钩子及 MoeJS 插件宿主 |

## 安全模型

把安全检查放在工具执行之前，而不是事后过滤：

- **审批模式与规则**：默认 `auto` 与只读 `plan` 严格保护 `.git` 元数据与敏感凭据；显式 `--yolo`（`--dangerously-skip-permissions`）开启完全宿主访问（仅保留毁灭性系统抹除黑名单与显式 `deny` / `ask` 规则）。详见 [配置、信任与沙箱](/docs/configuration/)。
- **OS 子进程沙箱**：macOS Seatbelt、Linux bubblewrap + prlimit；未满足 `require` 时拒绝受保护命令，而不是静默降级。
- **污点传播**：网页、搜索、浏览器、MCP、插件、技能资源与脚本输出进入当前轮次后，后续执行与外部访问重新审批。
- **凭据卫生**：API Key 存于 `credentials.json`（0600）；日志、事件、追踪与审计尽力脱敏；输出流对可能的凭据片段做缓冲判定。
- **回退边界**：只覆盖内置编辑工具跟踪的文件修改，Shell、上传与外部 MCP 的副作用需人工核对；并发修改阻止覆盖。
- **审计**：审批决定、权限判断与工具调用写入本地审计，可通过 `mote audit`、`GET /api/v1/audit` 或 JSON-RPC `audit` 推送读取。

## 验证范围

- [本地 SDK 回归](https://github.com/zhimoe/mote/blob/main/sdk/python/tests/test_http.py) 验证并发轮次、审批、取消、文件上传及重启下载；[TypeScript SDK 回归](https://github.com/zhimoe/mote/blob/main/sdk/typescript/test/http.test.ts) 覆盖 HTTP/SSE、RPC、网关与 SSE 解析。
- [引擎回归](https://github.com/zhimoe/mote/blob/main/internal/core/engine/engine_test.go) 以确定性模型连续执行 30 次工具调用，跨多次压缩验证任务、调用 ID 和结果。
- [工作树测试](https://github.com/zhimoe/mote/blob/main/internal/core/runtime/worktree_test.go) 覆盖父目录未提交修改与并行合并冲突。
- [共享运行环境测试](https://github.com/zhimoe/mote/blob/main/internal/runtimeenv/runtimeenv_test.go) 与[沙箱环境测试](https://github.com/zhimoe/mote/blob/main/internal/sandbox/runtime_env_test.go) 覆盖 `PATH` / `NODE_PATH` 注入、进程锁、禁用开关、损坏环境探测与缓存可写；[内置技能测试](https://github.com/zhimoe/mote/blob/main/internal/skills/builtin_test.go) 覆盖物化、发现与资源读取。
- [提示词契约测试](https://github.com/zhimoe/mote/blob/main/internal/core/runtime/contracts_test.go)、[工具指南测试](https://github.com/zhimoe/mote/blob/main/internal/core/runtime/toolguide_test.go) 与[工具过滤 Schema 测试](https://github.com/zhimoe/mote/blob/main/internal/core/engine/tool_filter_test.go) 覆盖生成式工具指南、技能目录策略、`rg` / `fd` 提示、会话级 `tool_search` 激活与自定义允许列表；[队列重连测试](https://github.com/zhimoe/mote/blob/main/internal/transport/httpapi/queue_test.go) 覆盖 `promoted_id` 与 `user_message_id`；[TUI 状态栏测试](https://github.com/zhimoe/mote/blob/main/internal/transport/tui/statusline_test.go) 覆盖完整布局、窄屏降级与页脚内容。
- [网关回归](https://github.com/zhimoe/mote/blob/main/platform/gateway/gateway_test.go) 用假 worker 覆盖跨租户 / 跨账号拒绝、RBAC、配额、SSE / 审批与签名对象流程；[运行器测试](https://github.com/zhimoe/mote/blob/main/platform/gateway/runner_test.go) 验证容器隔离参数与快照命令。
- 真实容器的端到端、出口网络策略、对象存储后端与压力测试仍待验收。

CI 在 Linux 与 Windows 上执行格式检查、`golangci-lint`、`go test ./...`、竞态测试、`go vet ./...` 与 Windows 冒烟脚本。维护记录见 [历史踩坑](https://github.com/zhimoe/mote/blob/main/docs/pitfalls.md)，模块边界见 [架构说明](https://github.com/zhimoe/mote/blob/main/docs/architecture.md)。

## 设计取向

- **内核保持小**：多租户属于平台控制面，不塞进 `mote serve`。
- **单一职责**：传输只负责协议，引擎只负责循环，策略只负责判定，存储只负责持久化。
- **可验证**：公开行为变更同时更新文档与测试；未能验收的能力明确标注，不写成已完成。
- **纯 Go 优先**：插件运行时、SQLite 访问与主要逻辑不依赖 CGO 或外部 Node.js。

## 接着读

- [Source 导览](/source/)：按模块阅读真实代码
- [配置、信任与沙箱](/docs/configuration/)：把边界调成适合你的形状
- [多租户网关](/docs/gateway/)：多租户部署形态
- 相关源码与文档：[docs/architecture.md](https://github.com/zhimoe/mote/blob/main/docs/architecture.md)
