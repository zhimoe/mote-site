---
title: 扩展：Skills · MCP · 插件
description: 用 SKILL.md 与内置文档技能按需加载工作流，用 MCP 连接外部工具与 OAuth 2.1，用 MoeJS 编写 JS/TS 插件，再用 Codemode 把多次工具调用收进一次沙箱脚本。
group: 使用 Mote
en: EXTENSIONS
updated: 2026-12-30
---

Mote 提供四层扩展能力：**Skills** 是按需加载的说明书并内置 `pdf` / `docx` / `xlsx` / `pptx` 文档技能，**MCP** 连接外部进程与远程服务，**JS/TS 插件**直接扩展工具、钩子与斜杠命令，**Codemode** 让模型在沙箱里编排前两者。所有扩展都遵守同一套权限、审批与审计。

## Skills：按需加载的工作流

技能是一个包含 `SKILL.md` 的目录，在系统提示的 `<skills>` 区段中以 `<available_skills>` XML 目录暴露名称与描述；目录带使用策略、XML 转义、确定性排序与 16 KiB 字节预算，超出条目以注释说明省略。需要时模型调用 `load_skill` 读取完整指令（返回技能目录路径），用 `read_skill_resource` 读取同目录资源（单文件最多 128 KiB UTF-8），并优先运行技能自带的脚本。

Mote 扫描以下位置，后出现的同名技能覆盖先前的：

| 作用域 | 目录 |
| --- | --- |
| 内置（内置技能随 Mote 物化） | `<data_dir>/builtin-skills/<version>`：`pdf`、`docx`、`xlsx`、`pptx`，含只读解析脚本；用户 / 工作区 / 配置目录的同名技能可覆盖 |
| 用户 | `~/.config/mote/skills/`、`~/.agents/skills/`、`~/.claude/skills/` 与 `~/.codex/skills/` |
| 工作区（需信任） | `<workspace>/.agents/skills/`、`<workspace>/.mote/skills/`、`<workspace>/.claude/skills/` 与 `<workspace>/.codex/skills/` |
| 自定义 | 配置中的 `skills_dirs` |

内置技能依赖[共享运行环境](/docs/configuration/#共享运行环境与内置技能)中的 Python 库（如 `pypdf`、`pdfplumber`、`python-docx`、`openpyxl`、`python-pptx`、`reportlab`、`Pillow`、`pandas`、`numpy`、`matplotlib`），无需为每个项目重复安装。`GET /api/v1/skills` 每次请求会重新扫描技能目录并刷新技能摘要与系统提示；TUI 可用 `/reload` 重载技能、插件、MCP 与项目指令。

```markdown
---
name: release-notes
description: Draft release notes and a verification checklist for this repository.
---

Collect merged changes since the last tag, summarize user-facing impact,
and include a short verification checklist.
```

> [!TIP]
> 在 MoteBench 的「技能与 MCP」里可以搜索、筛选、新建与编辑技能，并浏览自定义命令；改动会写回同一份配置目录。

## MCP：连接外部工具

MCP Server 在 `config.json` 的 `mcp_servers` 中配置，支持 `stdio`、`http` / `streamable-http` 与 `sse`：

```json
{
  "mcp_servers": {
    "filesystem": {
      "enabled": true,
      "transport": "stdio",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/srv/work"],
      "require_confirmation": true,
      "deferred": true,
      "timeout_sec": 30
    },
    "remote": {
      "enabled": true,
      "transport": "http",
      "url": "https://mcp.example.com/mcp",
      "oauth": { "enabled": true, "scopes": ["mcp:tools"] }
    }
  }
}
```

- `deferred: true` 的工具不会全部塞进首轮上下文，模型先通过工具搜索发现再调用；`tool_search` 的激活按会话保持，系统提示中的 `<tools>` 与 `<tool_rules>` 由活动工具的提示元数据生成，而不是硬编码工具列表。
- `required: true` 的 Server 会被 `/readyz` 就绪探针检查。
- 服务端提供资源时，用 `mcp_list_resources` 查找 URI，再用 `mcp_read_resource` 读取内容。多个服务提供相同 URI 时需要指定 `server`。
- 用 `mcp_list_prompts` 查找提示模板，再用 `mcp_get_prompt` 传入模板名和参数获取内容。
- 远程 MCP 支持 OAuth 2.1：`mote mcp login remote` 走 PKCE S256 授权，凭据按工作区哈希保存在数据目录的 `mcp-oauth/` 下，到期前 30 秒或收到 401 时自动续期一次。
- MCP 工具输出标记为不可信数据；进入当前轮次后，后续执行与外部访问会重新要求审批。

```sh
mote mcp status
mote mcp login remote
mote mcp logout remote
```

## JS/TS 插件：MoeJS 沙箱

Mote 内置纯 Go 的 **MoeJS** 运行时，直接加载 `.js` 与 `.ts` 文件，不需要 Node.js、不需要 CGO。

插件会自动从 `~/.config/mote/plugins/`、受信任工作区的 `.mote/plugins/` 以及 `plugins.dirs` 加载；文件名（去掉扩展名）即插件名，跨目录不能重复。修改后无需重启：TUI 输入 `/reload`，或 `POST /api/v1/reload`。

### 一个能拦截危险命令的插件

```javascript
// ~/.config/mote/plugins/git_guard.js
mote.registerTool({
  name: "estimate_story_points",
  description: "Estimate story points from file count and complexity.",
  riskLevel: "read",
  parameters: {
    type: "object",
    properties: {
      files: { type: "integer" },
      complexity: { type: "string", enum: ["low", "medium", "high"] },
    },
    required: ["files"],
  },
  execute(args) {
    const multiplier = args.complexity === "high" ? 3 : args.complexity === "medium" ? 2 : 1;
    return { files: args.files, story_points: Math.max(1, Math.round(args.files * multiplier * 0.5)) };
  },
});

mote.on("before_tool", (ev) => {
  if (ev.tool !== "run_command" || !ev.args || typeof ev.args.command !== "string") {
    return { block: false };
  }
  const cmd = ev.args.command;
  if (cmd.includes("git push") && (cmd.includes("--force") || cmd.includes(" -f"))) {
    return { block: true, reason: "git_guard: force push is disabled by team policy" };
  }
  return { block: false };
});
```

### 宿主 API

| API | 作用 |
| --- | --- |
| `mote.registerTool({ name, description, riskLevel, parameters, execute })` | 注册工具；`riskLevel` 取 `read` / `write` / `exec`，省略为 `exec` |
| `mote.on(event, handler)` | 生命周期钩子：`user_prompt`、`before_tool`、`after_tool`、`stop`、`turn_start`、`turn_end`、`subagent_start`、`subagent_stop`、`pre_compact`、`post_compact`、`permission_request`、`file_changed`、`tool_failure` |
| `mote.registerCommand({ name, description, handler })` | 注册 TUI 斜杠命令，例如 `/hello` |
| `mote.log(...args)` | 输出到宿主日志 |

`user_prompt` 与 `before_tool` 返回 `{ block: true, reason }` 可拦截；钩子抛出异常同样会拒绝当前操作。`user_prompt` 在 `turn_start` 发出后执行，拦截后该轮用户消息不会写入会话历史（`turn_start.user_message_id` 仅作预留）。

### 隔离与限制

| 维度 | 默认行为 |
| --- | --- |
| 执行方式 | 纯 Go 进程内，每个插件独立 `moejs.Runtime` |
| 内存 / 超时 | 每插件堆上限 64 MB，单次回调 30 秒；可配置 `plugins.memory_limit_mb` 与 `plugins.timeout_sec` |
| 动态代码 | 禁用 `eval()` 与 `new Function()` |
| 文件 / 网络 | 默认没有宿主机文件系统、环境变量与网络访问权限 |
| 信任 | 项目级 `.mote/plugins/` 仅在显式信任工作区后加载 |
| 冲突 | 插件不能占用已有工具名或 `mcp__` 前缀，命令之间不能重名 |

示例插件见 [examples/plugins](https://github.com/zhimoe/mote/tree/main/examples/plugins)：`git_guard.js` 与 `release_helper.ts`。

## 声明式命令钩子（hooks.json）

当需要在工具调用前后运行宿主机工程工具链（如自动执行 `gofmt` / `prettier`、企业合规检查或结束前强制跑验收测试）时，可配置 `~/.config/mote/hooks.json` 或受信任工作区的 `.mote/hooks.json`：

```json
{
  "hooks": {
    "before_tool": [
      {
        "matcher": "delete_file",
        "command": "echo '禁止直接删除文件' >&2; exit 2",
        "timeout_sec": 10
      }
    ],
    "after_tool": [
      {
        "matcher": "write_file|edit_file",
        "command": "gofmt -w . && printf '{\"additional_context\":\"已自动执行 gofmt\"}'"
      }
    ],
    "stop": [
      {
        "command": "go test ./... >/dev/null || { echo '单测未通过，请继续修复' >&2; exit 2; }"
      }
    ]
  }
}
```

- 钩子进程以 JSON 从 `stdin` 接收事件负载，并自动获得 `MOTE_HOOK_EVENT`、`MOTE_WORKSPACE`、`MOTE_SESSION_ID` 与 `MOTE_TOOL_NAME` 环境变量；超时或取消时按进程组 / Job Object 完整回收子进程树。
- 退出码 `2` 或输出 JSON `{"block": true, "reason": "..."}` 会拦截当前操作；`before_tool` 返回 `{"updated_args": {...}}` 可在进入权限策略评估前改写工具参数。
- `after_tool` 修改工作区文件后，引擎会自动刷新 `FileStateCache` 防止后续编辑误报并发冲突，并支持通过 `{"additional_context": "..."}` 向模型附加反馈；`stop` 返回 `{"continue": true, "reason": "..."}`（或退出码 `2`）会驱动模型自动续跑（单轮最多 3 次）。

## Codemode：一次工具调用，做完一串事

传统 ReAct 循环里，“找 30 个文件 → 逐个读取 → 汇总 → 调用另一个工具”会消耗大量模型往返与上下文。`codemode` 让模型在**单次工具调用**里写一小段 JS/TS：脚本通过 `callTool(name, args)` 调用当前轮次允许的工具，中间数据留在沙箱内存里，只把最终结果交回模型。

```typescript
const raw = callTool("glob", { pattern: "internal/**/*.go" });
const files = raw.split("\n").filter((f) => f.trim().endsWith(".go"));

let totalLines = 0;
const byPkg: Record<string, number> = {};
for (const f of files) {
  const content = callTool("read_file", { path: f, start_line: 1, end_line: 2000 });
  totalLines += content.split("\n").length;
  const pkg = f.split("/").slice(0, 2).join("/");
  byPkg[pkg] = (byPkg[pkg] || 0) + 1;
}
return { file_count: files.length, total_lines: totalLines, packages: byPkg };
```

| 约定 | 说明 |
| --- | --- |
| 可用全局函数 | `callTool(name, args)`、`print(...args)`、`return value` |
| 执行边界 | 每次调用创建全新 MoeJS 沙箱；默认 30 秒、最长 120 秒，内存 64 MB |
| 权限 | 每一次内部 `callTool` 都重新经过策略引擎、审批、钩子、脱敏与污点包裹 |
| 递归 | 禁止在脚本里再次调用 `callTool("codemode", …)` |
| 不适用 | 独立工作树中的子代理不包含 `codemode`；需要一起预检多个文件时在父会话使用 `apply_patch` |

触发方式很直接：在对话里让模型“用 codemode 统计 `internal/` 下的 Go 文件”，或运行仓库内置的零密钥示例：

```sh
go run ./examples/codemode
```

## 接着读

- [配置、信任与沙箱](/docs/configuration/)：工作区信任、出口域名与权限规则
- [架构与安全](/docs/architecture/)：扩展如何接入运行时与执行循环
- 相关源码与文档：[插件示例](https://github.com/zhimoe/mote/tree/main/examples/plugins) · [Codemode 示例](https://github.com/zhimoe/mote/tree/main/examples/codemode)
