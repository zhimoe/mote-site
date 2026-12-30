---
title: 终端 TUI
description: 在终端里完成对话、审批、计划、审查、回退与后台子代理协作；底部状态栏、slash 命令、权限模式、OSC 7501 与快捷操作速查。
group: 使用 Mote
en: TERMINAL TUI
updated: 2026-12-30
---

`mote` 打开交互式 TUI。命令只在单行输入以 `/` 开头时触发；`@path` 和图片附件会随下一次普通 prompt 发送。TUI 与 MoteBench、Web Terminal、HTTP API 共享同一个引擎与会话存储。启动时会在后台准备共享 Python / Node 运行环境并发现内置 `pdf` / `docx` / `xlsx` / `pptx` 技能（见[配置、信任与沙箱](/docs/configuration/#共享运行环境与内置技能)）。

首条消息发出后，启动横幅会自动隐藏。恢复已有对话时会直接显示历史。运行中提交的排队消息显示在输入框上方，粘贴多行文本时保留换行。

## 启动

```sh
mote                       # 打开 TUI 等待输入
mote "检查当前项目"         # 打开 TUI 并按当前审批模式自动发送首条消息
mote --yolo                # 或 --dangerously-skip-permissions：开启完全宿主访问模式
mote -- "doctor"           # 与子命令重名或以 - 开头时用 -- 传入
mote tui --session ID "继续检查"   # 在恢复的会话中发送首条消息
```

已有子命令优先解析，因此 `mote -p "…"` 保持单次执行并退出，不会进入 TUI。当前目录就是工作区，也可用 `--workspace` 指定根目录。

## 用目标和测试驱动长任务

> [!NOTE]
> 在 TUI 输入 `/help` 查看可用命令。如果找不到 `/goal`，请[更新 Mote](/docs/quickstart/#获取-mote)。

例如，在一个 Go 仓库里，先确认测试能复现问题，再把验收命令和改动范围一起交给 Mote。在 TUI 中输入下面这一行。

```text
/goal --verify "go test ./..." --cycles 5 修复空输入引发的崩溃，补回归测试，保持现有接口不变
```

Mote 会在多个回合间保留目标和验收结果。测试失败时，下一轮可以根据失败信息继续修复。`--cycles 5` 限制最多执行五轮，可用 `--budget` 设定美元预算。验证命令会实际执行，请先检查命令和工作目录。

- `/goal status` 查看当前进度和最近一次验证结果。
- `/goal stop` 停止目标。达到上限时也可能仍有未完成的工作。
- `/changes` 核对最终文件差异，检查测试是否覆盖了最初的问题。

## 帮助、上下文与项目初始化

输入 `/` 查看补全，`/help` 浏览分组和快捷键；用 `/help coding` 查看一组命令，或用 `/help init` 查看单个命令用法，`/help agents`、`/help tasks` 与 `/help context` 提供主题详情。分组包括 `sessions`、`coding`、`models`、`extensions`、`system` 与 `shortcuts`，有自定义或插件命令时还有 `custom`。

- `/context` 估算下一轮加入新问题之前的输入量，按指令、工具定义、对话与工具结果分列。
- `/status` 查看累计用量、工作区、分支、provider / model、mode、sandbox、trust、工具与缓存命中率。
- `/compact` 压缩较早的上下文；自动压缩使用结构化摘要模板并保留当前任务、最近一次纠偏与最近一组工具结果，连续失败达到阈值时熔断并报错。
- `/init` 预览工作区根目录 `AGENTS.md` 的差异，`/init apply` 确认写入，`/init cancel` 丢弃。

## 权限模式

审批模式只有两种：`auto` 与 `yolo`，用 `Shift+Tab` 切换，默认 `auto`。`plan` 是 `/plan` 与 `/review` 使用的只读边界，不参与审批模式循环。

| 模式 | 行为 |
| --- | --- |
| `auto` | 默认。自动放行读、工作区内写、沙箱隔离缓存/临时目录新建文件和普通 Shell 命令；写入工作区外路径、读取或写入敏感凭据（`.env` / `.ssh` 等）、破坏性命令、凭据访问命令、显式 ask 规则以及消费不可信输出后的跨源外发或网络执行命令需要审批；`.git` 元数据写入硬拒绝。 |
| `yolo` | 完全宿主访问模式（`--yolo` / `--dangerously-skip-permissions`）：免除常规文件、命令、敏感路径、`.git`、浏览器动作与污点重审审批，默认绕过 OS 沙箱（显式配置 `sandbox.no_network=true` 除外）、透传完整宿主环境变量并放开工作区外路径读写；**仅保留毁灭性系统抹除黑名单（如 `rm -rf /`、`mkfs.`）与用户显式配置的 `deny` / `ask` 规则**。 |
| `plan` | 只读边界：写和执行直接拒绝。由 `/plan`、`/review` 进入，用 `/plan off` 或 `/plan approve` 恢复到进入前的 `auto` 或 `yolo`。 |

模式随会话保存；用 `mote tui --session ID` 启动会加载当前分支。不保留 `auto-edit`、`read-only`、`full-auto` 等旧别名。

## 底部状态栏

TUI 底部使用统一的一行状态栏：左侧是模式、模型与推理强度、缩短后的工作区路径、Git 分支及可选徽标（运行中的后台任务 `N bg`、运行中的子代理 `N sub`、等待回答的 `N agent?`），右侧是上下文占比 `ctx N%`（70% 起警告色、90% 起错误色）与会话累计 `↑in ↓out tok`。

```text
● auto · deepseek-flash:high · …/code/mote (main) · 2 bg · 1 sub     ctx 12% · ↑12k ↓3.4k tok
```

状态栏保持单行不换行，窄终端按固定顺序降级：先移除提示文本，再缩短路径并移除分支，随后移除徽标与 token 用量，仅保留模式与模型，最终仍超宽时按显示宽度截断。页脚不重复品牌也不显示费用；累计用量、成本与缓存命中用 `/status` 查看。

## 输入历史、设置与阅读态

- **持久输入历史**：已接受的输入按 workspace 哈希保存在数据目录 `history/<sha256>.jsonl`（0600，默认最多 10,000 条 / 2 MiB），可用 `Ctrl+R` 增量搜索，可在 `/settings` 关闭或清空。
- **`Ctrl+G` 外部编辑器**：使用 `$VISUAL` / `$EDITOR` 编辑当前草稿；编辑器失败或非零退出时保留原草稿。
- **`/settings`**：集中查看与修改模型、推理强度、审批模式、思考显示、工具输出折叠、主题与输入历史开关，显示作用范围与生效时间；`s` 保存，`Esc` 零副作用取消。主题、折叠与历史开关写入数据目录 `ui.json`。
- **`/transcript`**：打开冻结的只读 transcript 阅读态，可滚动、跳转用户消息、搜索与复制，不影响后台流式事件。
- **`/queue`**：队列 picker 显示 revision、kind、文本 / 图片预览、入队时间与 ID，可编辑、撤回或清空；编辑时 Enter 保存、Esc 取消并保留队列。

## 快捷键

| 按键 | 行为 |
| --- | --- |
| `Enter` | 发送、接受补全；运行中插话（Steer） |
| `Tab`（运行中） | 将当前输入排队为 follow-up（等同 `/queue <prompt>`） |
| `Ctrl+J` / `Alt+Enter` / `Ctrl+Enter` | 插入换行 |
| `Esc` / `Ctrl+C` | 中断当前轮次；`Ctrl+C` 清空草稿，再按退出 |
| `PgUp` / `PgDn` / `Home` / `End` | 滚动 transcript |
| `Tab` | 补全 `/` 命令或 `@` 文件路径 |
| `Shift+Tab` | 在 `auto` / `yolo` 审批模式间切换 |
| `Ctrl+O` / `Ctrl+T` | 展开或折叠输出 / 切换思考内容可见性 |
| `Ctrl+V` / `Alt+V` | 粘贴剪贴板图片（Windows 使用 `Alt+V`） |
| `↑` / `↓` | 多行输入中移动；首行 / 末行时浏览输入历史 |
| `Ctrl+P` / `Ctrl+N` | 上一条 / 下一条输入历史 |
| `Ctrl+R` | 搜索持久输入历史 |
| `Ctrl+G` | 使用 `$VISUAL` / `$EDITOR` 编辑草稿 |
| 鼠标拖拽 | 选择并复制 transcript 文本 |
| `@path` / `!command` | 附加工作区文件 / 运行本地 shell 命令 |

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
| `/undo` | 无损撤销上一轮用户消息与工作区文件快照（自动将上一轮输入恢复到输入框草稿，可用 `/redo` 还原） |
| `/redo` | 无损重做最近一次 `/undo` 撤销的轮次与文件改动（磁盘被外部并发修改时自动阻止覆盖） |
| `/rewind [message-id]` | 选择或指定消息，恢复文件快照并把分支移到该消息（plan 模式下禁用） |
| `/btw <question>` | 复用当前会话热 KV 缓存前缀发起只读旁路提问，不写入当前对话上下文与历史 |
| `/diff [staged\|path]` | 显示 `git diff` |
| `/copy [last\|user\|tool\|selection\|code]` | 复制 transcript、选中文本或最近代码块 |
| `/tools [+name\|-name\|reset]` | 列出或切换当前 session 的工具，选择按会话持久化 |
| `/model [provider] [model]` | 查看或切换当前模型（随会话保存） |
| `/thinking [level]` | 设置当前模型的推理强度 |
| `/mode <auto\|yolo>` | 切换审批模式（只读规划使用 `/plan`） |
| `/settings` | 集中查看 / 修改模型、推理强度、审批模式、思考显示、工具输出折叠、主题与输入历史 |
| `/init [apply\|cancel]` | 预览、写入或放弃工作区 `AGENTS.md` 初始化建议 |
| `/trust [status\|allow\|deny]` | 查看或修改工作区信任；信任后需重启以加载项目配置、插件、MCP |
| `/fork [title]` | 从当前分支创建 fork |
| `/queue [prompt]` | 无参数打开队列 picker；有参数时忙时入队、空闲时作为普通轮次发送 |
| `/transcript` | 打开冻结的只读 transcript 阅读态 |
| `/search <query>` | 搜索当前活动分支并在 picker 中展示结果 |
| `/export [path]` | 导出当前分支为 `.md`、`.jsonl` 或 `.html`（默认 `mote-session-<id8>.md`，仅写工作区） |
| `/paste [clear]` | 从剪贴板附加 PNG 图片，或清除草稿图片 |
| `/expand [last\|all\|collapse]` | 展开或折叠思考与工具输出 |
| `/skills`、`/plugins`、`/mcp` | 列出已发现的技能、MoeJS 插件或 MCP 服务器 |
| `/reload` | 重新加载技能、插件、MCP 与项目指令，并重建生成的系统提示 |
| `/audit` | 查看最近的安全审计事件 |
| `/doctor` | 查看 provider、沙箱、工具与 MCP 状态 |
| `/login` / `/logout [provider]` | 打开模型登录向导 / 删除已保存的 provider 凭据 |
| `/compact` / `/clear` | 压缩较早上下文 / 清空显示（不创建新 session） |
| `/help [group\|command]` | 浏览分组命令、快捷键与主题详情 |
| `/quit`、`/exit` | 退出 TUI |

## 计划、审查、任务与子代理

| 命令 | 说明 |
| --- | --- |
| `/plan` | 进入或显示 plan mode |
| `/plan <task>` | 以只读方式生成计划，模型会调用 `update_plan` |
| `/plan edit` | 在 `$VISUAL` / `$EDITOR` 中打开并直接编辑当前计划草案 |
| `/plan approve` | 恢复原权限模式，并启动执行计划的普通轮次（仍走审批） |
| `/plan off` | 退出 plan mode，恢复进入前的权限模式 |
| `/review [staged\|path]` | 生成 diff 并启动只读 review 轮次，不修改文件 |
| `/tasks [list\|log <id> [page]\|stop <id>\|run <cmd>]` | 管理当前 session 的后台 shell 任务；`run` 先走权限策略 |
| `/tasks tty <命令>`、`/tasks send <id> <内容>`、`/tasks eof <id>` | 启动 Unix 交互终端、向进程发送一行或 EOF |
| `/agents [list]`、`/agents report <id>`、`/agents wait <id> [秒]` | 列出子代理、读取状态 / 报告、等待终态或问题 |
| `/agents answer <id> <问题ID> <回答>`、`/agents send <id> <任务>`、`/agents steer <id> <指令>`、`/agents stop <id>` | 回答待答问题、追加任务、纠偏或停止子代理 |
| `/agents diff <id>`、`/agents merge <id>`、`/agents discard <id>` | 查看后台子代理工作树的差异与摘要，审查后合并或丢弃 |

交互式 TUI 中 `update_plan` 默认可用（无需进入 `/plan`）：模型会在输入框上方实时维护最多 12 步的任务清单，显示 `N/M steps`、失败/跳过计数与当前焦点；全部进入终态后自动隐藏。

## 本地修改与回退

先用 `/changes` 查看当前分支的文件快照：

1. **无损步进撤销与重做**：`/undo` 一键回退上一轮消息与文件改动并恢复原提问草稿，误撤后可用 `/redo` 无损重放。
2. **代码块级撤销**：`/changes reject <id> [编号…]` 撤销选定代码块；省略编号撤销整个文件的这次改动。
3. **回到指定消息**：`/rewind [message-id]` 选择消息，先校验必需快照与内容摘要，再恢复文件并把会话分支移到该消息。
4. **冲突保护**：若文件被外部并发修改，Mote 会阻止覆盖并同步更新 `FileStateCache`；如果替换或分支更新失败，会尝试逆序恢复已写入内容。
5. **回退边界**：每个文件版本最多 8 MiB；Shell、上传与外部 MCP 的副作用不在回退范围内。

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

## 审批与计划细节

- 审批弹窗显示结构化策略来源（Policy stage，如 `sensitive_path`、`ask_rule`、`destructive_command` 与命中规则）、原因与 diff / 参数；`v` 切换全屏查看长 diff 或长命令，`PgUp` / `PgDn` 滚动，`y` / `a` / `n` / `f` 键位保持不变。后台子代理在父轮次结束后请求工具授权或调用 `ask_parent` 提问时，TUI 也会实时推送独立审批弹窗与通知。
- 在交互式 TUI 中 `update_plan` 无需进入 `/plan` 即可用，模型会在输入框上方实时维护最多 12 步任务清单；`/plan` 草稿、任务清单与进入前的权限模式按会话保存。
- 权限与提问交互排队按到达顺序处理；`Esc` 中断当前轮次，再次 `Ctrl+C` 退出。

## 接着读

- 想让多个任务并行：看 [子代理与工作树](/docs/agents/)。
- 想把它写进脚本：看 [命令行与脚本](/docs/cli/)。
- 想接入 MCP 或写插件：看 [扩展指南](/docs/extensions/)。
- 命令列表以当前版本的 `/help` 为准，界面行为见 [终端交互规范](https://github.com/zhimoe/mote/blob/main/docs/tui-activity-spec.md)。
