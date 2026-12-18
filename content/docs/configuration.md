---
title: 配置、信任与沙箱
description: 配置文件与登录凭据、工作区信任、工具权限与规则优先级、OS 沙箱与出口策略、远程 MCP OAuth、部署边界与运行参数。
group: 接入与部署
en: CONFIGURATION & SANDBOX
updated: 2026-12-16
---

Mote 的默认值偏向安全：工作区内容需要显式信任，子进程默认进入 `workspace-write` 沙箱，敏感操作始终需要审批。这一页说明如何按需调整，以及哪些边界不应该被跨过。

## 工作区和配置来源

- 默认工作区是当前目录，可用 `--workspace` 选择根目录。全局配置默认位于 `~/.config/mote/config.json`，可用 `MOTE_CONFIG_DIR` 更换目录；数据目录遵循 `MOTE_DATA_DIR`。
- 参照仓库里的 [config.example.json](https://github.com/zhimoe/mote/blob/main/config.example.json) 填写需要覆盖的字段。配置中的 `workspace` 留空或填 `.`，与选定根目录冲突或出现未知字段会导致启动失败。
- 用 `mote login` 或 TUI `/login` 选择 DeepSeek、OpenAI、Anthropic 或 OpenAI 兼容端点；凭据按 `0600` 权限原子写入 `credentials.json`。
- 用 `mote doctor` 检查 provider、沙箱后端、工具与扩展。

```json
{
  "default_provider": "deepseek",
  "profiles": {
    "deepseek": {
      "provider": "deepseek",
      "base_url": "https://api.deepseek.com/v1",
      "model": "deepseek-flash",
      "api_key_env": "DEEPSEEK_API_KEY",
      "reasoning_effort": "high",
      "max_tokens": 32768,
      "context_window": 1000000
    }
  },
  "permissions": {
    "mode": "auto",
    "allow": ["run_command(git status)", "run_command(git diff)"],
    "deny": ["write_file(.env*)"],
    "protected_paths": ["~/.ssh/**", "~/.aws/**", "~/.gnupg/**", ".git/hooks/**"]
  },
  "sandbox": { "mode": "workspace-write", "no_network": false },
  "web": {
    "allowed_domains": [],
    "denied_domains": [],
    "browser_enabled": true
  }
}
```

## 工作区信任

项目中的 `.mote/config.json`、插件、MCP、技能、项目指令与工作区规则，只有显式信任后才会加载。

```text
/trust status     查看当前状态
/trust allow      授权，重启后加载项目配置与扩展
/trust deny       拒绝
```

也可以运行 `mote trust`、传入 `--trust`，或在 MoteBench 的工作区菜单 / 对话横幅中信任。项目指令可来自 `MOTE.md`、`AGENTS.md`、`AGENTS.override.md` 或 `CLAUDE.md`；MoteBench 的 Rules 面板会显示 32 KB 预算与加载顺序。

## 工具权限与审批

审批模式只有 `auto` 与 `yolo`，默认 `auto`；规则优先级为 **deny › ask › allow**。`plan` 是由 `/plan`、`/review` 进入的只读边界。

- **`auto`**：自动放行读、工作区内写、系统临时目录新建文件与普通 Shell 命令（含 `&&`、管道、`cd`、`sed`、解释器脚本）；写入工作区外已有路径、破坏性命令（如 `git reset --hard`、`git clean -fd`、`git push --force`、`git checkout -- .`）、敏感文件（凭据、`.env`、`.git` 元数据、agent 配置）与凭据访问命令，以及显式 ask 规则需要审批。
- **`yolo`**：跳过常规文件和命令审批；显式 deny/ask、protected path、危险命令黑名单、敏感文件与凭据访问、`browser eval/download` 仍拦截或要求确认；消费不可信输出后的执行 / 外部调用重新要求审批。
- **`plan`**：只读，写与执行直接拒绝；`/plan off` 或 `/plan approve` 恢复到进入前的模式。

规则写法：

| 形式 | 匹配对象 |
| --- | --- |
| `tool` 或 `*` | 任意参数 |
| `tool(pattern)`（命令） | 完整命令的 glob（`*`、`**`、`?`）；`shell(...)` 与 `run_command(...)` 同样作用于 `write_stdin` 输入 |
| `tool(pattern)`（文件） | 绝对路径或工作区相对路径的 glob |

- 敏感操作（写 `.env` / 凭据 / `.git`、访问凭据的命令）在包括 `yolo` 的所有模式下都需要审批，且不会被会话内持续授权绕过。
- 会话中的持续授权只匹配相同工具与参数。
- `git_commit` 默认提交已有暂存区；传入 `paths` 时仅暂存并提交指定路径。

## 网页与网络出口

`web.allowed_domains` 与 `web.denied_domains` 限制外部 HTTP 出口。规则为精确小写主机名或通配子域（如 `*.example.com`，同时匹配根域），deny 优先；配置非空 allow 时仅允许匹配主机。

- `web_fetch` 在发起请求、DNS 解析前的拨号和每次重定向时校验，并拒绝带 URL 凭据的地址；`web_search` 使用同一拨号策略。
- `browser` 在 `open` 前校验初始 URL 并拒绝内嵌凭据；配置 allow 时还向 `agent-browser` 传入 `--allowed-domains` 拦截导航、子资源、WebSocket 与 `sendBeacon`。
- 仅配置 deny 时，Mote 只校验直接 `open` 的 URL；页面内导航、重定向和子资源请求需依赖外部出口隔离或改用 allowlist。

### 不可信输出与污点

网页抓取 / 搜索、浏览器、MCP、插件、技能资源文件与脚本等工具输出会被标记为不可信并进入当前轮次。此后需要执行（`exec`）或访问外部能力（`web_fetch`、`web_search`、`browser`、MCP / 插件工具）的调用，即使在 `auto` / `yolo` 下也会重新要求审批；没有交互审批通道时拒绝。本地只读工具仍可继续使用，已按原工具和参数授权过的调用不重复询问。

## OS 沙箱

Shell、Git、浏览器与 stdio MCP 共用执行层。`sandbox.mode` 默认为 `workspace-write`，`require` 默认为 `true`。

| 平台 | 行为 |
| --- | --- |
| macOS | Seatbelt；`require=true` 且后端不可用时拒绝受保护命令 |
| Linux | 需要 `bwrap` 与 `prlimit`；仅挂载系统运行目录、工作区与显式写目录，隔离 PID 与 IPC；单进程限制 600 秒 CPU、512 MiB 文件、1024 个文件描述符 |
| Windows | 无原生 OS 沙箱，且明确不计划实现；按应用层策略与审批运行，`doctor` 上报 `backend=none`，`no_network=true` 会被拒绝。需要内核级隔离请用 WSL2 或容器 |

- `require=false` 才允许后端不可用时告警降级；`no_network=true` 必须有后端。
- macOS 已取消对系统临时目录的通用写入授权，需要临时文件的工具应写入工作区内的专用目录。
- `web.browser_egress_isolated` 是部署者对外部网络隔离的声明；未声明时默认仅允许关闭浏览器。显式设置 `permissions.allow_private_net=true` 会允许访问私网。
- 截图与下载只创建尚不存在的新文件。

自检命令：

```sh
mote doctor
MOTE_REQUIRE_NATIVE=1 go test -count=1 -v ./internal/sandbox
```

## 远程 MCP OAuth

远程 MCP（`http`、`streamable-http`、`sse`）可启用 OAuth 2.1：

```json
{
  "mcp_servers": {
    "remote": {
      "enabled": true,
      "transport": "http",
      "url": "https://mcp.example.com/mcp",
      "oauth": { "enabled": true, "scopes": ["mcp:tools"] }
    }
  }
}
```

`mote mcp login remote` 打印授权地址并尝试打开本机浏览器，回调到本机回环端口。客户端通过 RFC 9728 与 RFC 8414 / OIDC 元数据发现端点，校验发送者与资源 URI 一致，要求 PKCE S256；未配置 `client_id` 时使用动态客户端注册（RFC 7591）。令牌过期前 30 秒或收到 `401` 时自动续期并重试一次；刷新被拒或没有刷新令牌时删除凭据并标记 `auth_required=true`。可用 `oauth.client_id`、`oauth.client_secret`、`oauth.scopes`、`oauth.redirect_url`（仅回环 HTTP）与 `oauth.authorization_server` 覆盖发现结果。

## 数据留存

- SQLite 会话按工作区绝对路径查询；事件文本、追踪参数、审计详情与溢出到磁盘的工具输出会尽力脱敏。文本流与思考流分别缓冲可能的凭据片段；待判定片段超过 16 KiB 时停止输出该通道。
- 原始会话历史、上传与发布的文件仍可能包含敏感数据。把密钥、配置与数据库放在工作区之外。
- 数据留存与清理范围以 [Web API](/docs/web-api/#文件上传与产物) 与审计接口为准。

## 部署边界

1. **单实例单工作区**：`mote serve` 的所有会话共享工作目录、SQLite 与默认配置；一个静态 Bearer Token 持有者可访问全部会话和模式设置，本身没有租户、RBAC 或按工作区的资源归属。
2. **多租户**：使用独立 [多租户网关](/docs/gateway/)，每个工作区一个独立 worker 与令牌，浏览器不接触 worker 令牌。
3. **外部进程**：浏览器、MCP 与 shell 仍是外部进程；沙箱是否生效取决于平台后端与配置。

## 运行参数速查

| 配置 | 默认 | 说明 |
| --- | --- | --- |
| `agent.max_turns` / `turn_timeout_sec` | 50 / 600 | 单轮最大步数与超时 |
| `agent.compact_threshold` | 100000 | 自动压缩阈值 |
| `agent.max_parallel_agents` | 4 | 每根轮次活跃子代理上限 |
| `agent.max_subagent_depth` | 2 | 子代理嵌套深度；`0` 禁用委派 |
| `agent.max_cost_usd` | 0 | 非零时按估算费用限制任务树；单次请求可能超额 |
| `plugins.memory_limit_mb` / `timeout_sec` | 64 / 30 | 每个 MoeJS 插件的内存与回调超时 |
| `files.max_upload_bytes` / `max_session_artifacts` | 8 MiB / 32 | 上传、发布与产物限额（单文件配置上限 1 GiB） |
| `prices_per_million` | 见内置估算 | 覆盖 input、output、cache_read、cache_write 四项美元单价；未知模型按 15 / 75 / 15 / 18.75 估算 |

子代理的合并、预算与恢复语义见 [子代理与工作树](/docs/agents/)；完整条目以仓库 [docs/configuration.md](https://github.com/zhimoe/mote/blob/main/docs/configuration.md) 为准。
