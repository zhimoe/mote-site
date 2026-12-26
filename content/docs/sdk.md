---
title: Go、Python 与 TypeScript SDK
description: 在 Go 进程中直接嵌入 Mote 运行时，或用 Python / TypeScript 的 HTTP、SSE、子进程 RPC 与网关客户端驱动同一套会话引擎。
group: 接入与部署
en: GO · PYTHON · TYPESCRIPT SDK
updated: 2026-12-26
---

三种嵌入方式：**Go SDK** 把运行时装进同一个进程；**Python SDK** 通过 `mote serve` 的 HTTP/SSE 接口，或把 `mote rpc` 作为子进程启动；**TypeScript SDK** 零运行时依赖，覆盖 HTTP/SSE、子进程 RPC 与网关客户端。安装仓库中的 SDK 时，请使用与内核相同的标签，避免混用主分支和旧版二进制。

HTTP 事件对象原样透传 `queue_update.promoted_id` 与 `turn_start.user_message_id`：客户端可用它们升级队列项与乐观消息，并在持久历史到达后按 ID 去重（见 [Web Terminal 与 HTTP API](/docs/web-api/#排队重试与重连)）。

## Go：直接嵌入运行时

`pkg/mote` 暴露会话、轮次、分支、压缩、回退、文件与诊断接口，不泄漏任何 `internal/` 类型。

```go
package main

import (
	"context"
	"fmt"

	"github.com/zhimoe/mote/pkg/mote"
)

func main() {
	ctx := context.Background()
	agent, err := mote.New(ctx, mote.Options{
		Workspace:     ".",
		ApprovalMode:  "auto",
		InMemoryStore: false,
	})
	if err != nil {
		panic(err)
	}
	defer agent.Close()

	sess, err := agent.CreateSession(ctx, "Support Agent")
	if err != nil {
		panic(err)
	}

	trace, err := agent.RunTurn(ctx, sess.ID, "Analyze today's logs", nil, func(ev mote.Event) {
		fmt.Println(ev.Type)
	})
	if err != nil {
		panic(err)
	}
	fmt.Println("turn:", trace.TurnID)
}
```

### Options 常用字段

| 字段 | 说明 |
| --- | --- |
| `Workspace`、`ConfigPath` | 工作区根目录与 `config.json` 路径 |
| `Provider`、`Model`、`APIKey` | 覆盖当前 provider / 模型 / 密钥 |
| `ApprovalMode`、`SandboxMode`、`NoNetwork` | 审批模式、沙箱模式与禁网 |
| `InMemoryStore`、`TrustProject` | 使用内存存储；显式信任工作区 |
| `DisableMCP`、`DisableTools` | 关闭 MCP；关闭默认工具、JS/TS 插件与 MCP（仍可手动 `RegisterTool`） |
| `EnableFiles`、`HTTPClient`、`CustomProvider` | 启用上传与产物；自定义 HTTP 客户端与模型适配器 |

### 主要方法

| 方法 | 作用 |
| --- | --- |
| `CreateSession(ctx, title)` / `EnsureSession(ctx, id, title)` | 创建或确保会话存在 |
| `RunTurn(ctx, sessionID, prompt, approval, emit)` | 运行一轮；`approval` 为 `nil` 时无可交互审批通道 |
| `RunTurnWithImages` / `RunStructured` / `RunStructuredWithImages` | 带图片或 JSON Schema 的轮次 |
| `Steer(sessionID, instruction)` / `Cancel(sessionID)` | 插话与取消 |
| `ListSessions`、`ListMessages`、`Fork`、`Rewind`、`Compact` | 会话、消息、分叉、回退与压缩 |
| `Upload`、`ListArtifacts`、`GetArtifact` | 需设置 `EnableFiles` 并保留内置工具 |
| `RegisterTool(tool)` | 注册自定义 `mote.Tool` 或 `mote.FuncTool` |
| `Doctor()`、`MCPStatus()`、`Close()` | 诊断、MCP 状态与释放资源 |

> [!TIP]
> 基于模拟模型与内存存储、无需 API Key 的可运行示例见 [examples/codemode](https://github.com/zhimoe/mote/tree/main/examples/codemode)；更完整的 SDK 测试见 [pkg/mote/sdk_test.go](https://github.com/zhimoe/mote/blob/main/pkg/mote/sdk_test.go)。

## Python：同步 HTTP 客户端

需要 Python 3.10 或更高版本。在仓库根目录安装：

```sh
python -m pip install ./sdk/python
```

同步客户端（`MoteHTTPClient`）无额外运行时依赖，默认连接 `http://127.0.0.1:4096`：

```python
from mote_sdk import MoteHTTPClient

client = MoteHTTPClient("http://127.0.0.1:4096", bearer_token="…")
session = client.create_session(title="Support Agent")
res = client.run_turn(session["id"], "Analyze today's logs", wait=True)
print(client.state(session["id"])["busy"])
```

常用方法：

| 方法 | 说明 |
| --- | --- |
| `create_session(title)` / `list_sessions()` | 创建与列出会话 |
| `run_turn(session_id, prompt, wait=True, output_schema=None, idempotency_key="", images=None)` | 提交轮次；`wait=False` 立即返回运行记录 |
| `state(session_id)` / `run_status(session_id, turn_id)` | 当前状态与指定轮次状态 |
| `stream_events(session_id, last_event_id="")` | 迭代 SSE 事件，续传时传入最后成功处理的游标 |
| `approve(approval_id, approved, always_allow=False)` / `answer(ask_id, answer)` | 处理审批与提问 |
| `steer(session_id, instruction)` / `cancel(session_id)` | 插话与取消 |
| `upload(session_id, name, content)`、`artifacts(session_id)`、`download(session_id, artifact_id)` | 文件与产物（服务端需 `--files`） |
| `traces(session_id)` / `audit(session_id="", limit=50)` / `doctor()` | 追踪、审计与诊断 |

## Python：异步 HTTP 客户端

异步客户端基于 `httpx`，适合 FastAPI / Starlette 等服务：

```sh
python -m pip install './sdk/python[async]'
```

```python
from contextlib import aclosing
from mote_sdk import AsyncMoteHTTPClient

async def submit(url, token, sid, prompt, key, cursor):
    async with AsyncMoteHTTPClient(url, token) as api:
        reply = await api.run_turn(sid, prompt, queue_mode="enqueue", idempotency_key=key)
        tid = reply["trace"]["turn_id"]
        async with aclosing(api.stream_events(sid, str(cursor))) as events:
            async for event in events:
                if event.get("turn_id") == tid and event["type"] == "done":
                    return await api.run_status(sid, tid)
```

同步 `run_turn` 默认等待完成；异步 `run_turn` 默认 `wait=False`。审批和提问可在另一协程调用 `approve` 与 `answer`。长连接提前退出时用 `aclosing` 释放连接，重连时传入最后成功处理的 `seq`。

## Python：子进程 RPC 客户端

不启动 HTTP 服务，直接把 `mote rpc` 作为子进程嵌入，并在回调里处理审批：

```python
from mote_sdk import MoteSubprocessClient

with MoteSubprocessClient(
    binary="./bin/mote",
    on_approval=lambda req: req["risk_level"] == "read",
) as agent:
    sess = agent.create_session("Embedded Task")
    agent.run_turn(sess["id"], "Check repo status", on_event=print)
    print(agent.doctor())
```

`MoteSubprocessClient` 还提供 `steer`、`cancel`、`audit_list` 与带 `output_schema` 的 `run_turn`。审批回调只在原轮次存活期间有效。Python 还提供面向 `mote-gateway` 的 `MoteGatewayClient`（注册 / 登录、工作区、会话、签名直传下载与审批代理）。

## TypeScript SDK

位于 `sdk/typescript`，零运行时依赖，要求 Node.js 20+（或具备 WHATWG `fetch` 与 Web Streams 的运行环境）。通用入口 `mote-sdk` 可在浏览器、Node、Deno、Bun 与边缘运行时使用；子进程客户端位于 `mote-sdk/rpc`。

```sh
npm install ./sdk/typescript
```

```ts
import { MoteClient } from "mote-sdk";

const client = new MoteClient("http://127.0.0.1:4096", { token });
const session = await client.createSession({ title: "修复失败的测试" });

const result = await client.run(session.id, "修复失败的测试并运行 go test", {
  onEvent: (event) => console.log(event.type),
  onApproval: (request) => request.risk_level === "read",
  onAsk: () => "blue",
});
console.log(result.text, result.toolCalls, result.stopReason, result.trace);
```

- `MoteClient` 覆盖 `prompt`、`waitForTurn`、`queue` / `updateQueueItem` / `withdraw` / `clearQueue`、`retry` / `followup`、`steer` / `cancel`、会话管理、变更 / 回退 / 导出、子代理与文件接口；`streamEvents()` 支持 `lastEventId` 续传与指数退避重连，`run()` 在 `AbortSignal` 触发时默认取消服务端轮次。
- `MoteRpcClient.start()` 启动 `mote rpc` 子进程：`initialize` / `runTurn` 与按会话路由的审批、提问、事件回调，支持并发运行不同会话。
- `MoteGatewayClient` 覆盖网关注册 / 登录、租户成员、工作区配额、会话代理、队列与签名直传下载。
- 错误类型：`MoteHTTPError`、`MoteRPCError`、`MoteStreamError`、`MoteProcessError`、`MoteTimeoutError`，均继承 `MoteError`。

## 怎么选

| 场景 | 推荐 |
| --- | --- |
| 与 Mote 同进程、需要自定义 Go 工具或模型 | Go SDK |
| Web 后端 / 数据流水线，需要水平扩展与独立重启 | Python + `mote serve` HTTP/SSE |
| 前端、边缘运行时或 Node 服务 | TypeScript SDK（`mote-sdk`） |
| 桌面应用或本地工具，不想管理服务端口 | Python / TypeScript + `mote rpc` 子进程 |
| 编辑器集成 | ACP（见 [命令行与脚本](/docs/cli/)） |
| 多租户、对象存储与容器隔离 | [多租户网关](/docs/gateway/) |

## 接着读

- [Web Terminal 与 HTTP API](/docs/web-api/)：接口契约与事件格式
- [架构与安全](/docs/architecture/)：一轮请求如何执行
- 相关源码与文档：[Go SDK](https://github.com/zhimoe/mote/tree/main/pkg/mote) · [TypeScript SDK README](https://github.com/zhimoe/mote/blob/main/sdk/typescript/README.md) · [Python SDK README](https://github.com/zhimoe/mote/blob/main/sdk/python/README.md)
