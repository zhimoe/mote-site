export const CODE_SAMPLES = [
  {
    id: "tui",
    tab: "终端 TUI",
    sub: "交互式开工",
    title: "aurora — mote",
    meta: "TUI",
    lang: "bash",
    note: "在 auto 模式下完成一次完整回合：读文件、改代码、跑测试；再用 /review 做只读审查。Shift+Tab 可在 auto 与 yolo 间切换。",
    code: `$ cd ~/aurora && mote
› 修复 refresh 测试里偶发的竞态，并补上回归测试

● 读取 tests/auth.test.ts
● 应用补丁 src/lib/refresh.ts  (+18 −4)
✓ pnpm test · 18 passed in 1.4s

› /review
  → 只读审查当前 Diff，不改动文件
› /rewind
  → 选择消息，恢复文件快照并回退分支`,
  },
  {
    id: "cli",
    tab: "命令行",
    sub: "脚本与 CI",
    title: "script.sh",
    meta: "HEADLESS",
    lang: "bash",
    note: "文本、JSON 或逐行 stream-json 三种输出；--output-schema 约束最终答案，首次校验失败会带着错误自动纠正一次。",
    code: `# 单次执行，返回 JSON
mote -p "Summarize @README.md" --output-format json

# 逐行事件流，方便管道处理
mote -p "List the main packages" --output-format stream-json

# 用 JSON Schema 约束结构化输出
mote -p "Reply as JSON with a summary field" \\
  --output-schema '{"type":"object","required":["summary"]}'

# 自检与审计
mote doctor && mote audit`,
  },
  {
    id: "sdk",
    tab: "SDK · Python / TS",
    sub: "嵌进你的服务",
    title: "agent.py",
    meta: "PYTHON 3.10+ · NODE 20+",
    lang: "python",
    note: "Python 同步客户端零额外依赖，也提供异步 HTTP/SSE 与子进程 RPC；TypeScript SDK 零运行时依赖，覆盖 HTTP/SSE、RPC 与网关，事件透传 queue_update.promoted_id 与 turn_start.user_message_id。",
    code: `from mote_sdk import MoteHTTPClient, MoteSubprocessClient

# A. 通过 HTTP + SSE 驱动本机的 mote serve
client = MoteHTTPClient("http://127.0.0.1:4096")
session = client.create_session(title="Support Agent")
res = client.run_turn(session["id"], "Analyze today's logs", wait=True)

# B. 把 mote rpc 作为子进程嵌入，并接管审批回调
with MoteSubprocessClient(
    binary="./bin/mote",
    on_approval=lambda req: req["risk_level"] == "read",
) as agent:
    sess = agent.create_session("Embedded Task")
    agent.run_turn(sess["id"], "Check repo status", on_event=print)

# C. TypeScript（mote-sdk）同样覆盖 HTTP/SSE、RPC 与网关客户端：
#    import { MoteClient } from "mote-sdk";
#    const client = new MoteClient("http://127.0.0.1:4096", { token });
#    const result = await client.run(sessionId, "Analyze logs", { onApproval: () => true });`,
  },
  {
    id: "http",
    tab: "HTTP · SSE",
    sub: "无头服务",
    title: "api.sh",
    meta: "REST + SSE + WS",
    lang: "bash",
    note: "异步提交一轮请求后立即返回 202 与 turn_id；SSE 用 Last-Event-ID 续传，WebSocket 游标失效时会收到 resync_required。",
    code: `api=http://127.0.0.1:4096/api/v1
auth="Authorization: Bearer $MOTE_SERVE_TOKEN"

# 1. 创建会话
sid=$(curl -fsS -H "$auth" -H 'Content-Type: application/json' \\
  -d '{"title":"Demo"}' "$api/sessions" | jq -er .id)

# 2. 异步提交一轮请求（幂等键防止重复执行）
curl -fsS -H "$auth" -H 'Content-Type: application/json' \\
  -H 'Idempotency-Key: demo-1' \\
  -d '{"prompt":"请回复 OK","wait":false}' \\
  "$api/sessions/$sid/prompt"

# 3. 查询状态，或订阅 /events（SSE）与 /ws（WebSocket）
curl -fsS -H "$auth" "$api/sessions/$sid/state"`,
  },
  {
    id: "rpc",
    tab: "ACP · RPC",
    sub: "接进编辑器",
    title: "integrations.sh",
    meta: "STDIO",
    lang: "bash",
    note: "ACP 面向支持 Agent Client Protocol 的编辑器，声明 image 内容块支持；JSON-RPC 则提供双向事件、审批、提问与实时 audit 流。",
    code: `# 编辑器集成：Agent Client Protocol over stdio
mote acp

# 宿主应用：双向 JSON-RPC 2.0 over stdio
mote rpc

# 内嵌 Web Terminal + HTTP API（按工作区启动独立实例）
mote serve --port 0 --token "$TOKEN" --files \\
  --print-ready --exit-on-stdin-close

# 检查运行环境、沙箱与工具状态
mote doctor`,
  },
  {
    id: "gateway",
    tab: "多租户网关",
    sub: "独立控制面",
    title: "gateway.sh",
    meta: "MOTE-GATEWAY",
    lang: "bash",
    note: "每个工作区调度独立的 mote serve worker；角色、归属、配额与对象存储由网关维护，worker 令牌不下发浏览器。",
    code: `# 构建独立的控制面
go build -o bin/mote-gateway ./cmd/mote-gateway

# 启动网关（示例参数，部署时放在 TLS 反向代理之后）
MOTE_GATEWAY_SIGNING_KEY='replace-with-32+-random-bytes' \\
  ./bin/mote-gateway \\
  --listen 127.0.0.1:8090 \\
  --data-dir /var/lib/mote-gateway \\
  --worker-image mote:latest \\
  --worker-network mote-workers \\
  --worker-bind 127.0.0.1 \\
  --secure-cookies`,
  },
];
