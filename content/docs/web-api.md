---
title: Web Terminal 与 HTTP API
description: 启动 mote serve，用 Bearer Token 创建会话、提交异步轮次、消费 SSE / WebSocket 事件，并了解审批、文件、产物与探针接口。
group: 接入与部署
en: WEB TERMINAL & API
updated: 2026-12-30
---

`mote serve` 是一个单进程服务：内嵌 Web Terminal、HTTP API、SSE 与同源 WebSocket。HTTP 客户端与 MoteBench、TUI 使用同一套会话引擎，事件带递增 `seq` 并支持断线续传。

## 启动和认证

```sh
export MOTE_SERVE_TOKEN="$(openssl rand -hex 24)"
mote serve --port 4096
```

打开 [http://127.0.0.1:4096](http://127.0.0.1:4096)，在页面里输入令牌即可使用内嵌 Web Terminal。接口请求使用同一个令牌：

```sh
api=http://127.0.0.1:4096/api/v1
auth="Authorization: Bearer $MOTE_SERVE_TOKEN"
```

- 默认监听 `127.0.0.1:4096`。非回环地址未指定令牌时会自动生成临时令牌，日志不显示令牌值。
- 固定令牌可通过 `MOTE_SERVE_TOKEN`、`server.bearer_token` 或 `--token` 配置。
- `GET /healthz` 与 `GET /readyz` 免认证且无正文；`GET /metrics` 仅在配置服务令牌后注册。

> [!WARNING]
> 一个实例只服务**一个受信任工作区**，令牌持有者可操作该实例的全部会话、审批与文件。不要把同一 `mote serve` 分给互不信任的用户；多租户场景请使用 [mote-gateway](/docs/gateway/)。

## 第一个请求

创建会话，异步提交一轮请求，再查询状态：

```sh
# 创建会话
sid=$(curl -fsS -H "$auth" -H 'Content-Type: application/json' \
  -d '{"title":"Demo"}' "$api/sessions" | jq -er .id)

# 提交一轮请求：wait=false 立即返回 202 与 trace.turn_id
curl -fsS -H "$auth" -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: demo-1' \
  -d '{"prompt":"请回复 OK","wait":false}' \
  "$api/sessions/$sid/prompt"

# 查询运行状态
curl -fsS -H "$auth" "$api/sessions/$sid/state"
```

`Idempotency-Key` 在同一会话内复用 `turn_id`；相同键但内容不同会返回 `409`。引擎工作与 HTTP 请求或 WebSocket 连接的结束解耦：提交后连接断开，任务继续运行。

## 会话与轮次接口

| 方法与路径 | 契约 |
| --- | --- |
| `POST /api/v1/sessions`、`GET /api/v1/sessions` | 创建或列出会话（最多 100 条，包含子代理会话） |
| `POST /api/v1/sessions/{id}/prompt` | 提交一轮请求。`wait:false` 返回 `202` 与 `trace.turn_id` |
| `GET /api/v1/sessions/{id}/state` | 返回 `busy`、`active_turn_id`、`last_seq`、待审批、待回答与最新运行记录 |
| `GET /api/v1/sessions/{id}/events` | SSE 事件流；支持 `Last-Event-ID` 续传 |
| `GET /api/v1/sessions/{id}/ws`、`POST …/ws-ticket` | 同源 WebSocket（或短期一次性 ticket 鉴权连接）；可传 `last_seq`，游标失效时收到 `resync_required` |
| `POST /api/v1/sessions/{id}/cancel` | 取消当前轮次；已排队的后续请求保留 |
| `GET /api/v1/pending`、`GET /api/v1/sessions/{id}/pending` | 列出实例或单会话待决的交互审批与提问（含后台子代理来源元数据与过期时间） |
| `POST /api/v1/approvals/{id}` | 提交 `{"approved":true,"always_allow":false}` |
| `POST /api/v1/asks/{id}` | 提交 `{"answer":"答复内容"}` |
| `POST /api/v1/sessions/{id}/goal`、`GET …/goal`、`POST …/goal/stop`、`GET …/goal/recovery` | 启动、查询、停止自主目标循环，或获取重启后的现场核对与恢复摘要 |
| `POST /api/v1/sessions/{id}/schedules`、`GET …/schedules`、`DELETE …/schedules/{scheduleID}` | 管理会话级定时或文件监听触发任务（单会话上限 64 条） |
| `GET /api/v1/sessions/{id}/queue` | 查看 `revision`、steering 与 followup 待执行项 |
| `PATCH /api/v1/sessions/{id}/queue/{itemID}` | 编辑排队项 `text` / `images`（可带 `expected_revision`，冲突返回 `409`），发布 `queue_update` |
| `DELETE /api/v1/sessions/{id}/queue/{itemID}`、`POST …/queue/clear` | 撤回单项或清空待执行项并递增 revision |
| `GET /api/v1/sessions/{id}/runs/{turnID}`、`POST …/runs/{turnID}/retry` | 查询运行记录；SQLite 租约过期并归档后可显式重试（需新的幂等键） |
| `POST /api/v1/sessions/{id}/steer`、`/compact`、`/fork`、`/rewind` | 插话、压缩上下文、分叉与回退，语义同 TUI |
| `GET /api/v1/sessions/{id}/messages`、`/traces`、`/usage` | 查询分支消息、最近轮次追踪与会话累计用量 |
| `DELETE /api/v1/sessions/{id}` | 空闲会话返回 `204`；运行中返回 `409`。默认保留磁盘文件 |
| `POST /api/v1/model`、`POST /api/v1/mode`、`POST /api/v1/sessions/{id}/effort` | 按会话设置模型、权限模式与推理强度，重启后恢复 |
| `POST /api/v1/sessions/{id}/rename` | 以 `{"title":"…"}` 或 `{"name":"…"}` 重命名 |

完整事件示例与契约以仓库 [docs/web-api.md](https://github.com/zhimoe/mote/blob/main/docs/web-api.md) 和 `internal/protocol` 为准。

## 排队、重试与重连

`prompt` 的 `queue_mode` 默认 `reject`，会话忙时返回 `409`：

- `queue_mode: "enqueue"`：空闲立即启动，忙时返回 `202` 并保存排队项，按入队顺序执行。
- `queue_mode: "steer"`：只接受文本，把消息注入当前轮次；不支持 `wait=true`、图片、Schema 与幂等键。
- 取消当前轮次不会取消显式排队的后续项。

`queue_update` 快照始终包含 `promoted_id`：普通变更为空串；HTTP 持久化排队轮次晋升启动时，该事件先以 `promoted_id` 为新轮次 `turn_id`（与队列项 ID 相同）发布，随后 `turn_start` 负载携带 `user_message_id` 作为将要写入历史的用户消息 ID。插件 `user_prompt` 钩子可在 `turn_start` 后拒绝输入，只有持久历史才能确认消息已写入，因此客户端应依据这两个 ID 升级队列项与乐观消息并按 ID 去重；快照不可用时负载为 `resync_required: true`，旧客户端可忽略新增字段。

中断重试（`/runs/{turnID}/retry`）会在当前会话新开一轮，使用原始提示词、图片与 Schema。原轮次保留为 `interrupted`；已领取的轮次不会自动重放，重试前请先核对已经生效的写操作。

- 每个会话同时只执行一个任务；服务内有 8 个执行槽。SQLite 写入任务后才受理，Worker 领取后每 15 秒续租，租约 60 秒；重启后恢复未领取任务。
- 单个 SQLite 工作区只运行一个服务实例。
- SSE / WebSocket 先查 512 条内存记录，较早游标从持久日志恢复（每会话约 8192 条）；游标彻底失效时服务端发送 `resync_required`。
- JSON 请求体上限 1 MiB，prompt 上限 2 MiB。单实例每秒最多 128 次请求或命令，其中 prompt / retry / reload / compact 合计 12 次；超限返回 `429`。

## 宿主控制与扩展接口

| 接口 | 作用 |
| --- | --- |
| `GET /api/v1/capabilities` | 版本、信任、provider/model、审批模式、沙箱与功能特性 |
| `GET /api/v1/models?session_id=` | 可选择的 provider/model 目录与当前模型（不暴露密钥） |
| `GET /api/v1/skills`、`/mcp`、`/plugins` | 技能目录、MCP 连接与 OAuth 状态、插件列表；`/api/v1/skills` 每次请求重新扫描技能目录并刷新生成的技能摘要与系统提示 |
| `GET /api/v1/doctor`、`GET /api/v1/audit`、`POST /api/v1/reload` | 诊断、审计查询与热重载 MCP / 插件 |
| `GET /api/v1/sessions/search?q=&limit=` | 跨会话 SQLite 全文搜索 |
| `GET /api/v1/sessions/{id}/changes`、`/diff`、`POST …/rewind/preview` | 变更快照、限定长度的 Diff 预览与回退预检（不写文件） |
| `GET /api/v1/sessions/{id}/export?format=markdown\|json` | 导出经脱敏的会话内容 |
| `GET /api/v1/sessions/{id}/agents`、`…/agents/{agentID}`、`…/agents/{agentID}/patch`、`…/steer`、`…/stop` | 列出子代理、读取报告、获取隔离工作树持久化补丁、引导或停止 |

实时 `audit` 事件只由 JSON-RPC 推送；HTTP 使用 `GET /api/v1/audit` 查询。

## 文件、上传与产物

文件路由默认关闭。使用固定令牌并加 `--files` 启动：

```sh
MOTE_SERVE_TOKEN=… mote serve --files --workspace /srv/work
```

| 接口 | 说明 |
| --- | --- |
| `POST /api/v1/sessions/{id}/uploads?name=sales.csv` | 请求体为原始字节；会话需已存在，只读模式拒绝上传 |
| `POST /api/v1/sessions/{id}/uploads/register` | 以 `path` 与 `sha256` 挂载工作区 `inputs/` 下的普通文件 |
| `GET /api/v1/sessions/{id}/artifacts`、`…/artifacts/{artifact}` | 列出输入 / 输出产物，按快照字节读取，`ETag` 为带引号的 SHA-256 |
| `DELETE /api/v1/sessions/{id}?purge_files=true` | 删除会话后清理内容未变的托管上传，响应头 `Mote-Retained-Uploads` 记录跳过数量 |

默认每次会话输入与输出合计 32 个产物、单个 8 MiB；由 `files.max_upload_bytes` 与 `files.max_session_artifacts` 调整（单文件配置上限 1 GiB）。产物由 `publish_artifact` 工具发布（写风险），Web 面板可纯文本预览前 64 KiB 的 md、txt、csv、json 与 log 文件。

## 探针与指标

- `GET /healthz`：HTTP 存活。
- `GET /readyz`：服务未关闭、引擎已初始化、SQLite 可连接、工作区可创建与删除临时文件，以及每个 `required=true` 的 MCP 能列出工具。成功 `200`，否则 `503`。就绪检查不验证模型凭据或远端推理。
- `GET /metrics`：设置服务令牌后可用 Bearer 访问；每个实例独立统计，重启后重新累计。

## 接着读

- [Go、Python 与 TypeScript SDK](/docs/sdk/)：把 HTTP 与 SSE 封装成客户端
- [多租户网关](/docs/gateway/)：登录、RBAC、配额与 Docker worker
- [配置、信任与沙箱](/docs/configuration/)：文件上限、出口策略与部署边界
- 相关源码与文档：[docs/web-api.md](https://github.com/zhimoe/mote/blob/main/docs/web-api.md)
