---
title: 多租户网关
description: 当多个互不信任的用户共用一个入口时，用独立的 mote-gateway 管理身份、RBAC、会话归属、配额、对象存储与 Docker worker。
group: 接入与部署
en: MULTI-TENANT GATEWAY
updated: 2026-12-16
---

`mote serve` 的部署边界是**一个实例、一个受信任工作区**。需要把互不信任的租户放到同一入口时，不要在 `mote serve` 前面简单加反向代理，而是部署独立控制面 `mote-gateway`。它不把多租户逻辑塞进内核：网关维护用户、租户、角色、工作区与会话归属、配额和对象存储，只把已授权的请求转发给每个工作区独立的 `mote serve` worker。

## 启动

```sh
go build -o bin/mote-gateway ./cmd/mote-gateway

MOTE_GATEWAY_SIGNING_KEY='replace-with-32+-random-bytes' \
  ./bin/mote-gateway \
  --listen 127.0.0.1:8090 \
  --data-dir /var/lib/mote-gateway \
  --worker-image mote:latest \
  --worker-network mote-workers \
  --worker-bind 127.0.0.1 \
  --secure-cookies
```

- 默认监听回环地址，放在 TLS 反向代理之后；`--secure-cookies` 默认开启。
- 未配置 `MOTE_GATEWAY_SIGNING_KEY` 时每次启动随机生成密钥，重启后旧的上传 / 下载签名 URL 失效。
- 未提供 `--worker-image` 时仍可登录与查看状态，但创建工作区会返回 `503`。
- 元数据默认保存在 `<data-dir>/gateway.db`（SQLite WAL），对象存储在 `<data-dir>/objects`，临时上传在 `<data-dir>/tmp`，快照在 `<data-dir>/backups`。对象、临时文件与备份均按敏感数据保护。
- 单网关进程适合基础部署；高可用与多实例共享需要外部数据库和对象存储。

> [!WARNING]
> 网关的 worker 令牌只存在于网关与执行环境，不下发浏览器。实际部署时请把网关放在受控的容器或主机内，限制管理端口。并发与模型费用计费尚未在网关实现，需要按部署接入外部计费系统。

## 身份、角色与归属

| 接口 | 说明 |
| --- | --- |
| `POST /api/auth/register` | `{email, password, name, tenant_name}` 创建用户、个人租户与 owner 成员关系，返回 Bearer 令牌并设置 HttpOnly `SameSite=Strict` Cookie；`--disable-registration` 可关闭自助注册 |
| `POST /api/auth/login`、`/logout`、`GET /api/auth/me` | 登录签发默认 7 天会话令牌；登出撤销当前令牌并清除 Cookie |
| `GET/POST /api/tenants/{tid}/members` | owner / admin 列出或创建成员（`viewer`、`member`、`admin`、`owner`）；只有 owner 能创建 owner |
| `GET/POST /api/tenants/{tid}/workspaces` | 租户成员可列出；owner / admin 可创建工作区 |

密码使用 PBKDF2-SHA256 加盐哈希。角色权限自低到高为 `viewer < member < admin < owner`：

- 所有读写会话接口都要求调用者是**该会话的创建者**。同一工作区内的其他用户（包括租户 owner / admin）看到的是 `404`，不泄露会话是否存在。
- 创建会话 / 提示 / 上传 / 审批需要 `member` 及以上；只读状态、消息、事件与下载允许 `viewer`（仍需会话归属）。
- 创建工作区、删除工作区与管理成员需要 `admin` 及以上。
- 使用 Cookie 认证的非只读请求若带 `Origin`，必须与当前 Host 同源；跨站 Cookie 请求被拒绝。API 客户端可使用 `Authorization: Bearer <token>`。
- 所有会话、工作区、交互与文件操作都先校验租户成员关系与会话归属：跨租户访问返回 `403`，跨账号访问其他用户的会话返回 `404`。

## 配额

工作区创建时可指定 `quotas`，零值使用默认值：

| 字段 | 默认 | 作用 |
| --- | --- | --- |
| `max_sessions` | 50 | 网关记录的会话数上限，超出返回 `429 quota_exceeded` 并回滚 worker 会话 |
| `max_storage_bytes` | 512 MiB | 工作区上传与归档产物总字节数上限 |
| `max_daily_prompts` | 500 | 每工作区每 UTC 日提示次数；worker 非 2xx 时回滚计数 |
| `max_upload_bytes` | 50 MiB | 单个上传与签名上传上限 |

`GET /api/workspaces/{wid}/usage` 返回会话数、存储字节、当日提示次数、日期与配额。

## 会话、SSE 与审批代理

工作区路由集中在 `/api/workspaces/{wid}/...`，网关校验身份与归属后转发到对应 worker 的 `/api/v1/...`：

- `GET/POST /api/workspaces/{wid}/sessions`：列出当前用户会话或创建会话（自动记录创建者）；`DELETE` 删除会话并清理网关文件快照与对象。
- `POST …/sessions/{sid}/prompt`、`/cancel`、`/steer`、`/compact`、`/fork`、`/rewind`、`/rename` 转发到 worker；`prompt` 预留当日配额，`Idempotency-Key` 与 `X-Request-ID` 透传给 worker。
- 事件流与审批同样经由网关代理：浏览器只持有网关会话 Cookie / Bearer 令牌，不接触 worker 令牌。
- 每个工作区对应独立的 Docker 容器与卷；`platform/gateway/runner.go` 负责创建、启动与快照，默认使用独立网络 `mote-workers`。

## 验证现状

仓库中的 [网关测试](https://github.com/zhimoe/mote/blob/main/platform/gateway/gateway_test.go) 使用假 worker 覆盖跨租户 / 跨账号拒绝、RBAC、配额、SSE / 审批与签名对象流程；[运行器测试](https://github.com/zhimoe/mote/blob/main/platform/gateway/runner_test.go) 验证容器隔离参数与快照命令。真实容器端到端、出口网络策略、对象存储后端与压力测试仍待验收，完整进度见仓库路线图。

## 接着读

- [Web Terminal 与 HTTP API](/docs/web-api/)：worker 侧接口契约
- [配置、信任与沙箱](/docs/configuration/)：部署边界与运行参数
- [架构与安全](/docs/architecture/)：能力清单与验证范围
- 仓库原文：[docs/gateway.md](https://github.com/zhimoe/mote/blob/main/docs/gateway.md)
