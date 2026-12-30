---
title: 配置、信任与沙箱
description: 配置文件与登录凭据、工作区信任、工具权限与规则优先级、OS 沙箱与出口策略、共享运行环境、内置技能、环境变量与运行参数。
group: 接入与部署
en: CONFIGURATION & SANDBOX
updated: 2026-12-30
---

Mote 的默认值偏向安全：工作区内容在核心 CLI 中需要显式信任，子进程默认进入 `workspace-write` 沙箱，敏感操作始终需要审批，浏览器与私有网络访问权限默认开启。这一页说明如何按需调整，以及哪些边界不应该被跨过。

## 工作区和配置来源

- 默认工作区是当前目录，可用 `--workspace` 选择根目录。全局配置默认位于 `~/.config/mote/config.json`，可用 `MOTE_CONFIG_DIR` 更换目录；数据目录遵循 `MOTE_DATA_DIR`。
- 参照仓库里的 [config.example.json](https://github.com/zhimoe/mote/blob/main/config.example.json) 填写需要覆盖的字段。配置中的 `workspace` 留空或填 `.`，与选定根目录冲突或出现未知字段会导致启动失败。
- 用 `mote login` 或 TUI `/login` 选择 DeepSeek、OpenAI（`openai` Chat Completions 或原生 `responses`）、Anthropic、Google `gemini` 或任意 OpenAI 兼容端点，还可在 profile 下配置故障切换的 `fallback` 备用模型；凭据按 `0600` 权限原子写入 `credentials.json`。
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
      "max_tokens": 65536,
      "context_window": 1000000
    }
  },
  "permissions": {
    "mode": "auto",
    "allow_private_net": true,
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

也可以运行 `mote trust`、传入 `--trust`，或在 MoteBench 的工作区菜单 / 对话横幅中信任。MoteBench 中首次手动选择的新工作区默认信任；已登记目录保留原有选择，重新选择不会撤销拒绝，历史目录不会批量升级。项目指令除根目录与子目录沿途的 `MOTE.md`、`AGENTS.md`、`AGENTS.override.md`、`CLAUDE.md`（总预算 32 KB）外，还支持 `~/.config/mote/rules/*.md` 与受信任工作区 `.mote/rules/*.md`、`.agents/rules/*.md`、`.claude/rules/*.md`（声明 `paths:` 或 `globs:` frontmatter 的规则仅在访问匹配文件时按需注入）。

## 工具权限与审批

审批模式只有 `auto` 与 `yolo`，默认 `auto`；规则优先级为 **deny › ask › allow**。`plan` 是由 `/plan`、`/review` 进入的只读边界。

- **`auto`**：自动放行读、工作区内写、沙箱隔离缓存/临时目录新建文件与普通 Shell 命令（含 `&&`、管道、`cd`、`sed`、解释器脚本）；写入工作区外路径、破坏性命令（如 `git reset --hard`、`git clean -fd`、`git push --force`、`git checkout -- .`）、读取或写入敏感文件（凭据、`.env`、agent 配置）与凭据访问命令，以及显式 ask 规则需要审批；指向 `.git` 元数据的直接工具与 Shell 写入在 `auto` / `plan` 下硬拒绝。
- **`yolo`**：完全宿主访问模式（`--yolo` / `--dangerously-skip-permissions`）：免除常规文件、命令、敏感路径、`.git`、浏览器动作与污点重审审批，默认绕过 OS 沙箱（显式配置 `sandbox.no_network=true` 除外）、透传完整宿主环境变量并放开工作区外路径读写；仅保留毁灭性系统抹除黑名单（如 `rm -rf /`、`mkfs.`）与显式配置的 `deny` / `ask` 规则。
- **`plan`**：只读，写与执行直接拒绝；`/plan off` 或 `/plan approve` 恢复到进入前的模式。

规则写法：

| 形式 | 匹配对象 |
| --- | --- |
| `tool` 或 `*` | 任意参数 |
| `tool(pattern)`（命令） | 完整命令的 glob（`*`、`**`、`?`）；`shell(...)` 与 `run_command(...)` 同样作用于 `write_stdin` 输入 |
| `tool(pattern)`（文件） | 绝对路径或工作区相对路径的 glob |
| `web_fetch(pattern)` / `browser(pattern)` | 按规范化 Origin、主机名（含子域）或 Origin+路径前缀匹配，避免 URL 查询串子串绕过 |

- 在 `auto` 与 `plan` 下，直接写入 `.git` 元数据会被硬拒绝，且 `ask_rule` / `sensitive_path` / `sensitive_command` 不会被会话持续授权绕过。
- `web_fetch` 与 `browser(action="open")` 的会话持续授权按 **Origin**（`scheme://host:port`）作用域隔离，跨到新站点重新审批，且 `browser` 的 Origin 授权仅覆盖 `open` 导航，不顺带豁免 `eval` 或 `download`。
- `git_commit` 默认提交已有暂存区；传入 `paths` 时仅暂存并提交指定路径。

## 网页与网络出口

`web.allowed_domains` 与 `web.denied_domains` 限制外部 HTTP 出口。规则为精确小写主机名或通配子域（如 `*.example.com`，同时匹配根域），deny 优先；配置非空 allow 时仅允许匹配主机。

- `web_fetch` 在发起请求、DNS 解析前的拨号和每次重定向时校验，并拒绝带 URL 凭据的地址；`web_search` 使用同一拨号策略。
- `browser` 在 `open` 前校验初始 URL 并拒绝内嵌凭据；配置 allow 时还向 `agent-browser` 传入 `--allowed-domains` 拦截导航、子资源、WebSocket 与 `sendBeacon`。
- 仅配置 deny 时，Mote 只校验直接 `open` 的 URL；页面内导航、重定向和子资源请求需依赖外部出口隔离或改用 allowlist。
- `permissions.allow_private_net` 默认开启（允许浏览器工具与私网 / 回环访问），旧配置缺少该字段时按开启处理，需要更严格隔离时显式设为 `false`；该字段始终写入序列化配置，显式 `false` 不会丢失。`web.browser_egress_isolated` 是部署者对外部网络隔离的声明；关闭 `allow_private_net` 且未声明隔离时仅允许关闭浏览器。

### 不可信输出与污点

网页抓取 / 搜索、浏览器与非只读 MCP 工具输出会包裹 `<untrusted-data>` 并标记当前会话污点。在 `auto` 模式下，此后涉及外发通信或具网络出口 / 敏感环境变量访问的 Shell 调用会触发 `taint_reapproval` 重新审批（沙箱内纯本地校验命令如 `go test` / `pytest`，以及 `web_search`、只读 `browser` 观察动作与显式 `ReadOnlyHint=true` 的免确认 MCP 工具免重复弹窗，但仍维持污点标记）；没有交互审批通道时拒绝。用户与受信任工作区的技能资源不标记污点，但执行脚本仍走 Shell 策略与沙箱。

## OS 沙箱

Shell、Git、浏览器与 stdio MCP 共用执行层。`sandbox.mode` 默认为 `workspace-write`，`require` 默认为 `true`。

| 平台 | 行为 |
| --- | --- |
| macOS | Seatbelt；`require=true` 且后端不可用时拒绝受保护命令 |
| Linux | 需要 `bwrap` 与 `prlimit`；仅挂载系统运行目录、工作区与显式写目录，隔离 PID 与 IPC；单进程限制 600 秒 CPU、512 MiB 文件、1024 个文件描述符 |
| Windows | 无原生 OS 沙箱，且明确不计划实现；按应用层策略与审批运行，`doctor` 上报 `backend=none`，`no_network=true` 会被拒绝。需要内核级隔离请用 WSL2 或容器 |

- `require=false` 才允许后端不可用时告警降级；`no_network=true` 必须有后端。
- macOS 已取消对系统临时目录的通用写入授权，需要临时文件的工具应写入工作区内的专用目录。
- `web.browser_egress_isolated` 是部署者对外部网络隔离的声明；启用前应在浏览器所在网络阻断私网、回环和元数据访问，覆盖 DNS、重定向和页面脚本。`permissions.allow_private_net` 默认开启；关闭它且未声明隔离时仅允许关闭浏览器。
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

## 共享运行环境与内置技能

- **共享运行环境**：`serve`、TUI 与 headless（`-p` / `run` / `exec`）启动时会在后台准备 `<data_dir>/runtime`（默认数据目录或 `MOTE_RUNTIME_ENV_DIR`）；`rpc` 与 `acp` 不主动启动准备，仅使用已有环境。Python 环境优先用 `uv venv`（没有 `uv` 时用 `python3 -m venv`）创建在 `runtime/python`，预装 `pypdf`、`pdfplumber`、`python-docx`、`openpyxl`、`python-pptx`、`reportlab`、`Pillow`、`requests`、`httpx`、`pandas`、`numpy`、`matplotlib`；安装后与缓存命中时都会用 `-I` 隔离解释器加 `importlib.util.find_spec` 校验依赖，损坏的共享环境不会自动清空。Node 仅在宿主同时存在 `node` 与 `npm` 时把 `docx`、`pptxgenjs`、`xlsx` 安装到 `runtime/node` 并通过 `NODE_PATH` 暴露，缺少工具链时保持可选。准备过程使用进程锁与 30 分钟失败退避，并向 Shell 子进程注入 `PATH`、`NODE_PATH`、`MOTE_RUNTIME_ENV`、`MOTE_PYTHON`、`VIRTUAL_ENV`、`PYTHONDONTWRITEBYTECODE=1` 及 `runtime/cache` 下的缓存目录；沙箱只读挂载环境目录、仅 `runtime/cache` 可写，Linux bwrap 会额外只读绑定该目录。`MOTE_DISABLE_RUNTIME_ENV=1` 可关闭自动准备。
- **附加工具目录**：`MOTE_TOOLS_DIR` 指向随应用分发的工具目录（如 `rg`、`fd`、`agent-browser`）时，Mote 优先解析这些工具、注入 `PATH`、写入系统提示的检索说明，并在沙箱中只读挂载。
- **内置技能**：`pdf`、`docx`、`xlsx`、`pptx` 四个技能（含只读解析脚本 `extract_pdf.py`、`read_docx.py`、`read_xlsx.py`、`read_pptx.py`）内嵌在 Mote 中，启动时原子物化到 `<data_dir>/builtin-skills/<version>`；发现顺序为内置技能、用户技能、受信任工作区技能与 `skills_dirs`，后出现的同名技能覆盖先前的，因此用户 / 工作区 / 配置目录可覆盖内置技能。
- **双层持久记忆**：`memory` 工具与 MoteBench 共用两层 `0600` JSON 存储——全局个人记忆 `~/.config/mote/memories.json`（注入 `<personal_memory>`）与按符号链接展开后的 Git 主仓根归一化的项目级隔离记忆 `~/.config/mote/projects/<slug>-<hash>/memories.json`（同一仓库多分支 / 子代理 Worktree 自动共享且不污染工作区 Git，注入 `<project_memory>`）；每层上限 30 条 / 4 KiB，单条最多 500 字符，并自动拒绝疑似密码、Token 与 API Key。
- **系统提示**：稳定前缀包含身份与工作方式、由活动工具元数据生成的 `<tools>` / `<tool_rules>` 及可选 `agent.system_prompt_file`；动态块包含 `<runtime_environment>`、`<personal_memory>`、`<project_memory>`、受信任时的 `<project_instructions>`、`<skills>`（`<available_skills>` XML 目录，16 KiB 预算）与 `<mcp_instructions>`。所有模型适配器（Anthropic、OpenAI、Responses、Gemini）均采用确定性 JSON 序列化以保护上游 Prompt KV Cache。

## 环境变量

| 变量 | 说明 |
| --- | --- |
| `MOTE_CONFIG_DIR` | 配置目录，默认 `~/.config/mote`（`config.json`、`credentials.json`、用户技能与插件） |
| `MOTE_DATA_DIR` | 数据目录（SQLite、上传与产物、`builtin-skills/`、`runtime/`、输入历史与 `ui.json`） |
| `MOTE_RUNTIME_ENV_DIR` | 共享运行环境根目录，默认 `<data_dir>/runtime` |
| `MOTE_DISABLE_RUNTIME_ENV` | 非空时关闭托管运行环境的自动准备，仍可使用已有环境 |
| `MOTE_TOOLS_DIR` | 附加工具目录：优先解析、注入 `PATH`、写入系统提示检索说明并在沙箱中只读挂载 |
| `MOTE_THEME` | 覆盖 TUI 主题偏好，并在 `/settings` 中标注 |
| `MOTE_PROGRAM_STATUS` | `1` 强制开启、`0` 关闭终端 OSC 7501 状态上报；直连 Rex 窗格自动开启 |
| `MOTE_SERVE_TOKEN` | `mote serve` 的固定 Bearer 令牌 |
| `MOTE_NO_NATIVE_CLIPBOARD` | 非空时禁用原生剪贴板写入（适用于 SSH 等远程环境） |
| `MOTE_GATEWAY_SIGNING_KEY` | `mote-gateway` 的签名密钥，未设置时每次启动随机生成 |
| `MOTE_REQUIRE_NATIVE` | `go test ./internal/sandbox` 时要求原生 OS 沙箱实际可用 |

`MOTE_RUNTIME_ENV`、`MOTE_PYTHON` 等由 Mote 注入给 Shell 子进程，用于指向托管环境，不作为启动配置。

## 运行参数速查

| 配置 | 默认 | 说明 |
| --- | --- | --- |
| `agent.max_turns` / `turn_timeout_sec` | 0 / 0 | 单轮最大步数与超时（`0` 表示不限，长任务由预算、空闲看门狗与循环检测守护） |
| `agent.compact_threshold` | 100000 | 自动压缩阈值 |
| `agent.compact_max_tokens` / `compact_input_chars` / `compact_max_failures` | 8192 / 48000 / 3 | 结构化压缩摘要输出预算、输入字符预算与连续失败熔断 |
| `agent.max_output_continuations` / `max_output_tokens_boost` | 2 / 8192 | 输出被截断后的续写次数，以及首次截断时尝试提升 `max_tokens`（超上限自动回退） |
| `agent.max_tool_output_bytes` / `tool_result_budget_tokens` | 65536 / 0 | 单次工具输出内联上限（超出落盘只读溢出文件）；聚合预算替换最旧大结果 |
| `agent.max_parallel_agents` / `max_parallel_tools` | 4 / 8 | 每根轮次活跃子代理上限与单步并行工具上限 |
| `agent.max_subagent_depth` | 1 | 子代理嵌套深度；`0` 禁用委派 |
| `agent.lsp` / `shell_snapshots` | `false` / `false` | 受信任工作区常驻增量 `LSPPool` 代码智能与诊断；前台 Shell 文件快照 |
| `agent.max_cost_usd` | 0 | 非零时按估算费用限制任务树；单次请求可能超额 |
| `permissions.allow_private_net` | CLI `false`（桌面默认开启） | 控制回环、RFC1918 私网与元数据地址访问；显式 `false` 始终保留 |
| `plugins.memory_limit_mb` / `timeout_sec` | 64 / 30 | 每个 MoeJS 插件的内存上限，以及插件回调与 `hooks.json` 命令钩子的默认超时 |
| `files.max_upload_bytes` / `max_session_artifacts` | 8 MiB / 32 | 上传、发布与产物限额（单文件配置上限 1 GiB） |
| `prices` | 见内置估算 | 覆盖 input、output、cache_read、cache_write 四项美元单价 |

DeepSeek 内置 profile 默认 `max_tokens=65536`（其他内置 profile 默认 `32768`），避免高推理强度下输出预算被推理内容耗尽。子代理的合并、预算与恢复语义见 [子代理与工作树](/docs/agents/)；完整条目以仓库 [配置示例](https://github.com/zhimoe/mote/blob/main/config.example.json) 为准。
