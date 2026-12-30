---
title: 命令行与脚本
description: Headless 单次调用、JSON / JSONL 输出、JSON Schema 校验、ACP 与 JSON-RPC、mote serve 参数、共享运行环境与审查回退命令。
group: 使用 Mote
en: CLI & SCRIPTS
updated: 2026-12-30
---

`mote` 既是交互式 TUI，也是可脚本化的 headless CLI。同一套引擎、工具、权限与审计：脚本里怎么跑，终端里就怎么跑。TUI、单次执行（`-p` / `run` / `exec`）与 `serve` 启动时会在后台准备共享 Python / Node 运行环境并发现内置文档技能；`rpc` 与 `acp` 不主动触发准备，仅使用已有环境（见 [配置、信任与沙箱](/docs/configuration/#共享运行环境与内置技能)）。

## 查找命令

```sh
mote --help          # 启动示例、工作区与会话、扩展与集成、通用选项、单次执行、Providers 与 Help
mote run --help      # 脚本用法
mote doctor          # provider、模型、沙箱、工具与扩展概览
mote audit           # 查看审计记录
```

## 单次调用（-p / --print）

```sh
# 默认文本输出
mote -p "Summarize @README.md"

# 单个 JSON 结果对象（--json 等价于 --output-format json）
mote -p "Summarize @README.md" --output-format json

# 逐行事件流：turn_start、text_delta、tool_call_*、usage、done…
mote -p "List the main packages" --output-format stream-json

# 附加图片（单次最多 4 张）
mote -p "Describe this diagram" --image /path/to/diagram.png --json

# 命令行启动有界验收目标（--verify auto 自动按仓库清单选择测试命令）
mote --goal --verify auto "修复失败的测试"

# 完全宿主访问模式（等价于 --approval yolo）
mote --yolo -p "执行跨目录维护脚本"
```

`-p`、`run`、`exec` 中的 `spawn_agent(background=true)` 会自动以同步阻塞方式安全完成；交互终端下并发工具请求审批会串行提示并支持 `Ctrl+C` 随时取消；没有位置参数时从 stdin 读取，超过 **2 MiB** 拒绝。已有会话的单次 `--approval` 只作用于当前轮次，交互模式则会保存设置；已保存的 plan 在退出前保持只读。

### 用 JSON Schema 约束输出

```sh
mote --output-schema '{"type":"object","required":["summary"]}' \
  -p 'Reply as JSON with a summary field'

mote -p "列出主要包" --output-schema ./schema.json --output-format json
```

引擎在首次验证失败后会带着错误信息纠正一次；最终答案通过校验后才输出。

### 在已有会话里执行

```sh
mote -p --session "$SESSION_ID" --approval plan "检查当前改动"
mote run --help           # 查看 run / exec 的完整选项
```

对已有会话，单次 `--approval` 只覆盖本轮；下一轮恢复会话保存的模式。已保存为 plan 的会话，不能用单轮参数放宽只读边界。

## 编辑器与宿主

```sh
mote acp            # ACP over stdio：面向支持 Agent Client Protocol 的编辑器
mote rpc            # 双向 JSON-RPC 2.0 over stdio：面向宿主应用
mote serve          # 内嵌 Web Terminal + HTTP / SSE / WebSocket API
```

- `mote acp` 使用 ACP v1。编辑器可用 `session/load` 加载已有会话并回放历史，也可通过配置选项调整会话设置。
- `mote acp` 在 `initialize` 中声明 `promptCapabilities.image=true`；`session/prompt` 支持 `text` 与 `image` 内容块，图片需为 `image/*` MIME 类型与 base64 数据，单次最多 4 张、解码后合计不超过 20 MiB。
- `mote rpc` 面向宿主应用，支持流式事件、审批回调、提问、计划与实时 `audit` 推送；会话内事件带递增 `seq`，可重放。
- HTTP / SSE / WS 的完整路由与认证见 [Web Terminal 与 HTTP API](/docs/web-api/)。

## 扩展管理

```sh
mote mcp            # 查看 MCP 连接状态、OAuth 需求与工具数
mote mcp login remote    # 远程 MCP 的 OAuth 2.1 授权（PKCE S256）
mote mcp logout remote   # 撤销并删除本地凭据
mote skills         # 列出当前加载的技能
mote plugins        # 列出插件、工具、钩子与命令
mote doctor --trust # 包含受信任扩展的完整体检
```

远程 MCP 的凭据按工作区哈希保存在数据目录的 `mcp-oauth/` 下，令牌与客户端密钥文件权限为 `0600`，目录为 `0700`。

## mote serve 常用参数

| 参数 | 说明 |
| --- | --- |
| `--host`、`--port` | 监听地址和端口；`--port 0` 选择临时端口。默认 `127.0.0.1` 与 `4096` |
| `--token` | 固定 Bearer Token；非回环地址未指定时自动生成 |
| `--files` | 启用认证上传、挂载注册与产物发布 / 下载 |
| `--no-web` | 关闭内嵌 Web Terminal UI，仅提供 API |
| `--print-ready` | 监听成功后向 stdout 输出单行 JSON：`type=ready`、`protocol_version`、`version`、`url`、`workspace`、`pid`；仅自动生成令牌时附加 `token`，之后 stdout 保持静默 |
| `--exit-on-stdin-close` | stdin 读到 EOF 时优雅关闭，便于宿主管理子进程 |

普通启动日志即使自动生成令牌也不会打印令牌值。

## 审查与回退

先用 `/changes`（TUI）或 `mote sessions rewind` 精确回退到某条消息：

```sh
mote sessions rewind "$SESSION_ID" "$MESSAGE_ID"
mote serve --port 4096 &          # 再查 HTTP API
```

回退先检查必需的快照和已记录的内容摘要。每个文件版本最多 8 MiB；文件全部恢复后才移动会话分支。Shell、上传和外部 MCP 的副作用不在回退范围内。HTTP 侧的 `rewind/preview`、`changes` 与 `diff` 接口见 [Web API](/docs/web-api/#会话与轮次接口)。

> [!TIP]
> 写自动化脚本时，优先使用 `--output-format json` 与 `--output-schema`；需要增量消费事件或工具进度时再用 `stream-json`。

### 相关文档

- [终端 TUI](/docs/tui/)：交互模式下的 slash 命令与模式切换
- [子代理与工作树](/docs/agents/)：`spawn_agent` 与合并流程
- [扩展指南](/docs/extensions/)：MCP、插件、Skills 与 Codemode
- 相关源码与文档：[CLI 入口](https://github.com/zhimoe/mote/tree/main/internal/cli)
