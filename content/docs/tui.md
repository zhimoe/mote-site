---
title: 终端 TUI
description: 在终端里完成对话、审批、计划、审查、回退与后台子代理协作；slash 命令、权限模式、OSC 7501 与快捷操作速查。
group: 使用 Mote
en: TERMINAL TUI
updated: 2026-12-16
---

`mote` 打开交互式 TUI。命令只在单行输入以 `/` 开头时触发；`@path` 和图片附件会随下一次普通 prompt 发送。TUI 与 MoteBench、Web Terminal、HTTP API 共享同一个引擎与会话存储。

## 启动

```sh
mote                       # 打开 TUI 等待输入
mote "检查当前项目"         # 打开 TUI 并按当前审批模式自动发送首条消息
mote -- "doctor"           # 与子命令重名或以 - 开头时用 -- 传入
mote tui --session ID "继续检查"   # 在恢复的会话中发送首条消息
```

已有子命令优先解析，因此 `mote -p "…"` 保持单次执行并退出，不会进入 TUI。当前目录就是工作区，也可用 `--workspace` 指定根目录。

## 帮助、上下文与项目初始化

输入 `/` 查看补全，`/help` 浏览分组和快捷键；用 `/help coding` 查看一组命令，或用 `/help init` 查看单个命令用法。分组包括 `sessions`、`coding`、`models`、`extensions`、`system` 与 `shortcuts`。

- `/context` 估算下一轮加入新问题之前的输入量，按指令、工具定义、对话与工具结果分列。
- `/status` 查看累计用量、工作区、分支、provider / model、mode、sandbox、trust 与工具。
- `/compact` 压缩较早的上下文；自动压缩会保留当前任务、最近一次纠偏与最近一组工具结果。
- `/init` 预览工作区根目录 `AGENTS.md` 的差异，`/init apply` 确认写入，`/init cancel` 丢弃。

## 权限模式

审批模式只有两种：`auto` 与 `yolo`，用 `Shift+Tab` 切换，默认 `auto`。`plan` 是 `/plan` 与 `/review` 使用的只读边界，不参与审批模式循环。

| 模式 | 行为 |
| --- | --- |
| `auto` | 默认。自动放行读、工作区内写、系统临时目录新建文件和普通 Shell 命令；写入工作区外已有路径、敏感文件、破坏性命令、凭据访问和显式 ask 规则需要审批。 |
| `yolo` | 跳过常规文件和命令审批；显式 deny/ask、protected path、危险命令黑名单、敏感文件与凭据访问、`browser eval/download` 仍拦截或要求确认；消费不可信输出后的执行与外部工具调用仍重新要求审批。 |
| `plan` | 只读边界：写和执行直接拒绝。由 `/plan`、`/review` 进入，用 `/plan off` 或 `/plan approve` 恢复到进入前的 `auto` 或 `yolo`。 |

模式随会话保存；用 `mote tui --session ID` 启动会加载当前分支。不保留 `auto-edit`、`read-only`、`full-auto` 等旧别名。

## 会话与工作区命令

| 命令 | 说明 |
| --- | --- |
| `/status` | 工作区、分支、session、provider/model、mode、sandbox、trust、tools 与 usage |
| `/session` | 当前 session 的 ID、标题、时间、消息数与 usage |
| `/name <title>` | 重命名当前 session |
| `/new` | 新建 session，不删除旧 session |
| `/resume [id]` | 打开最近 session picker，或直接恢复指定 ID |
| `/changes [id]` | 列出当前分支每个文件的最新快照；传完整 ID 查看编号代码块 |
| `/changes reject <id> [编号…]` | 撤销快照中的选定代码块，省略编号则撤销整个文件的这次改动 |
| `/rewind [message-id]` | 选择或指定消息，恢复文件快照并把分支移到该消息（plan 模式下禁用） |
| `/diff [staged\|path]` | 显示 `git diff` |
| `/copy [last\|user\|tool\|selection\|code]` | 复制 transcript、选中文本或最近代码块 |
| `/tools [+name\|-name\|reset]` | 列出或切换当前 session 的工具，选择按会话持久化 |
| `/trust [status\|allow\|deny]` | 查看或修改工作区信任；信任后需重启以加载项目配置、插件、MCP |
| `/fork [title]` | 从当前分支创建 fork |
| `/queue [prompt]` | 无参数查看待执行队列；有参数时忙时入队、空闲时作为普通轮次发送 |
| `/login` / `/logout [provider]` | 打开模型登录向导 / 删除已保存的 provider 凭据 |
| `/compact` / `/clear` | 压缩较早上下文 / 清空显示（不创建新 session） |
| `/quit`、`/exit` | 退出 TUI |

## 计划、审查、任务与子代理

| 命令 | 说明 |
| --- | --- |
| `/plan` | 进入或显示 plan mode |
| `/plan <task>` | 以只读方式生成计划，模型会调用 `update_plan` |
| `/plan approve` | 恢复原权限模式，并启动执行计划的普通轮次（仍走审批） |
| `/plan off` | 退出 plan mode，恢复进入前的权限模式 |
| `/review [staged\|path]` | 生成 diff 并启动只读 review 轮次，不修改文件 |
| `/tasks [list\|log <id> [page]\|stop <id>\|run <cmd>]` | 管理当前 session 的后台 shell 任务；`run` 先走权限策略 |
| `/tasks tty <命令>` | 启动 Unix 交互终端 |
| `/agents diff <id>` | 查看后台子代理工作树的差异与摘要 |
| `/agents merge <id>` | 在审查后合并子代理的改动 |
| `/agents discard <id>` | 丢弃子代理工作树中的改动 |

交互式 TUI 中 `update_plan` 默认可用（无需进入 `/plan`）：模型会在输入框上方实时维护最多 12 步的任务清单，显示 `N/M steps`、失败/跳过计数与当前焦点；全部进入终态后自动隐藏。

## 本地修改与回退

先用 `/changes` 查看当前分支的文件快照：

1. **代码块级撤销**：`/changes reject <id> [编号…]` 撤销选定代码块；省略编号撤销整个文件的这次改动。
2. **回到指定消息**：`/rewind [message-id]` 选择消息，先校验必需快照与内容摘要，再恢复文件并把会话分支移到该消息。
3. **冲突保护**：若文件被并发修改，Mote 会阻止覆盖；如果替换或分支更新失败，会尝试逆序恢复已写入内容。
4. **回退边界**：每个文件版本最多 8 MiB；Shell、上传与外部 MCP 的副作用不在回退范围内。

非交互场景可以用 CLI 精确回退：

```sh
mote sessions rewind "$SESSION_ID" "$MESSAGE_ID"
```

> [!WARNING]
> 恢复历史会话或回退前，先核对当前工作区是否已有新的改动。未完成的编辑记录、缺少摘要的旧快照与进程崩溃都可能留下部分改动，需要人工确认。

## 终端状态协议（OSC 7501）

TUI 支持 Program Status Protocol（OSC 7501，由 Rex 提出），向兼容终端上报 `idle`、`working`、`blocked`（`permission` / `question` / `auth`）、`done` 与 `error`。

- 在直连 Rex 窗格（未设置 `TMUX` / `STY` 且 `REX_BLOCK` 以 `block:` 开头）中自动开启。
- 其他终端可用 `MOTE_PROGRAM_STATUS=1 mote` 开启，`MOTE_PROGRAM_STATUS=0` 关闭。
- `-p`、`run`、`rpc`、`acp` 与 `serve` 不发送该记录；退出时保留最后的 `done` / `error`。

## 思考摘要与工具分组

- 思考行折叠时显示耗时、工具活动摘要与思考预览，例如 `▸ Thought for 4s, searched for 2 patterns, read 2 files · 1 failed · Let me inspect…`。
- 连续的同类型工具调用合并为一行摘要，例如 `✓ Explored 1 file, 1 search`、`✓ Ran 2 commands`、`✓ Edited 2 files`。
- 运行中的命令显示实时输出尾部，失败的工具单独以红色显示。
- `Ctrl+O` 展开或折叠最近一条思考 / 工具活动组；`/expand all`、`/expand collapse` 批量切换。恢复历史会话时同样按消息重建思考摘要、工具分组与耗时。

## 接着读

- 想让多个任务并行：看 [子代理与工作树](/docs/agents/)。
- 想把它写进脚本：看 [命令行与脚本](/docs/cli/)。
- 想接入 MCP 或写插件：看 [扩展指南](/docs/extensions/)。
- 完整命令细节以仓库中的 [TUI 命令文档](https://github.com/zhimoe/mote/blob/main/docs/tui-commands.md) 为准。
