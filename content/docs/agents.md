---
title: 子代理与工作树
description: 同步与后台子代理、独立工作树的创建、审查、摘要校验与合并，以及父会话工具、预算和并发限制。
group: 使用 Mote
en: SUBAGENTS & WORKTREES
updated: 2026-12-26
---

当一个任务可以拆开做，Mote 让子代理在隔离的工作树里并行推进；父会话保持干净，只接收经过审查的改动。

## 三种委派方式

| 方式 | 行为 |
| --- | --- |
| 默认同步 `spawn_agent` | 沿用父工作区同步运行，结果回到当前轮次 |
| 后台只读代理 | `background: true` 且只读约束；不修改文件，只做调研与汇报 |
| 后台可写代理 | 在 Git 根目录从最新提交 `HEAD` 创建独立 detached HEAD 工作树，工作区 `mote/<slug>` 分支互不干扰 |

单次 CLI（`-p`、`run`、`exec`）只支持同步委派；后台代理在 TUI 与 MoteBench 中使用。工作区根目录没有 `.git` 时，后台任务默认降为只读，包括从仓库子目录启动的情况；需要工作树但创建失败时直接报错。

## 父会话工具

| 工具 | 作用 |
| --- | --- |
| `list_agents` | 列出直接子代理的 `agent_id`、profile、状态与待答问题 |
| `wait_agent` | 等待子代理终态或问题；超时返回 `timed_out=true`，任务继续 |
| `agent_changes` | 查看空闲子代理的工作树差异与摘要 |
| `merge_agent` | 传入 `agent_id` 与预览返回的 `digest` 确认合并 |
| `send_agent` | 向空闲子代理追加任务（沿用原始限制与当前权限的交集） |
| `cancel_agent` | 请求取消（按写操作审批） |
| `ask_parent` / `answer_agent` | 后台代理向父会话提问 / 父会话作答（只接受一次） |

在 TUI 中也可以直接操作：

```text
/agents [list]                 列出直接子代理与待答问题
/agents report <id>            查看状态、待答问题或最新报告
/agents wait <id> [秒]         异步等待报告或问题（默认 30 秒，范围 0–120 秒）
/agents answer <id> <问题ID> <回答>
/agents send <id> <任务>       在空闲子会话中开始新的后台轮次
/agents steer <id> <指令>      在下一步边界注入纠偏指令
/agents stop <id>              请求停止运行中或等待回答的代理
/agents diff <id>              查看工作树差异与摘要
/agents merge <id>             审查后合并
/agents discard <id>           丢弃改动
```

## 合并规则

1. **先审查再合并**：`agent_changes` 返回预览与 `digest`；`merge_agent` 必须带上同一摘要，摘要失效时重新审查。
2. **按文件校验原始内容**：合并时逐个文件比对父目录的原始内容；发现冲突则整批拒绝，不做部分合并。两个代理改了同一文件时，需要人工协调。
3. **不自动提交**：合并结果进入父会话的回退记录，但不会自动 `git commit`。
4. **清理**：退出时清理空工作树；仍有未解决修改的工作树会保留并记录临时路径，可用 `git worktree list` 找回。

> [!WARNING]
> 工作树隔离的是文件写入，不能用来分隔互不信任的租户。子代理也不继承绑定到父目录的插件与 MCP 工具；需要这些工具时，请在父会话审查合并后再执行。

## 限制与预算

| 配置项 | 默认 | 说明 |
| --- | --- | --- |
| `agent.max_parallel_agents` | 4 | 每个根轮次的活跃子代理上限（同步、后台与嵌套都计入）；达到上限立即返回工具错误 |
| `agent.max_subagent_depth` | 2 | 子代理嵌套深度；`0` 禁用委派 |
| `agent.max_cost_usd` | 0 | 非零时同一任务树一次只允许一个模型请求，按估算扣费后放行下一次；单次请求可能超额 |
| `agent.max_turns` | 50 | 根代理的最大步数；子任务 front matter 可用 `max_turns` 覆盖（默认 15） |

- 后台任务与父会话共享根轮次预算，但分开记录用量；汇总时不要重复累加同步子任务（同步用量已计入父 trace）。
- 子任务 front matter 可指定同一 provider 的 `model`、`allowed_tools` 与 `max_turns`；省略白名单时继承父级，空数组禁用全部工具。
- 后台可写代理不能使用父轮次的审批或问答回调；需要审批的操作会被拒绝，需要澄清时通过 `ask_parent` 提问。
- 重启后，非隔离的旧代理仍可继续追加任务；独立工作树代理需要重新委派，临时目录与私有工具目录不会跨重启恢复。

## 在 MoteBench 中

右侧工具面板的 **Agents** 页签列出所有子代理：读取其完整报告、在运行时继续引导（Steer）或停止，不会打断主会话。后台任务完成或等待审批时，侧栏标签、系统通知与 Dock 角标会提醒你。

## 接着读

- [配置、信任与沙箱](/docs/configuration/#运行参数速查)：并发、预算、沙箱与工作区信任
- [终端 TUI](/docs/tui/)：`/agents` 与后台任务管理
- 相关源码与文档：[子代理实现](https://github.com/zhimoe/mote/blob/main/internal/core/runtime/agents.go)
