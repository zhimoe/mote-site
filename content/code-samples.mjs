// Code samples shown in the homepage kernel panel, keyed by entry id.
export const CODE_SAMPLES = {
  tui: {
    title: "aurora — mote",
    meta: "TUI",
    lang: "bash",
    code: `$ cd ~/aurora && mote
› 修复 refresh 测试里偶发的竞态，并补上回归测试

● 读取 tests/auth.test.ts
● 应用补丁 src/lib/refresh.ts  (+18 −4)
✓ pnpm test · 18 passed in 1.4s

› /btw 为什么 refreshToken 这里要用单飞锁？
  → 复用热缓存只读旁路作答，不写入当前会话上下文
› /undo
  → 无损撤销上一轮消息与文件修改（随时可 /redo 恢复）`,
  },
  cli: {
    title: "script.sh",
    meta: "HEADLESS",
    lang: "bash",
    code: `# 单次执行，返回 JSON
mote -p "Summarize @README.md" --output-format json

# 逐行事件流，方便管道处理
mote -p "List the main packages" --output-format stream-json

# 用 JSON Schema 约束结构化输出
mote -p "Reply as JSON with a summary field" \\
  --output-schema '{"type":"object","required":["summary"]}'`,
  },
  bench: {
    title: "shared-config.sh",
    meta: "DESKTOP",
    lang: "bash",
    code: `# MoteBench 与终端版共用配置、凭据与双层记忆
~/.config/mote/config.json        # 模型、规则、技能与 MCP
~/.config/mote/credentials.json   # 凭据，0600 权限
~/.config/mote/memories.json      # 全局个人记忆（projects/ 下保存项目隔离记忆）

# 可选：用自己构建的 mote 覆盖内置 runtime
MOTE_BENCH_MOTE=/path/to/mote`,
  },
  rpc: {
    title: "integrations.sh",
    meta: "STDIO",
    lang: "bash",
    code: `# 编辑器集成：Agent Client Protocol over stdio
mote acp

# 宿主应用：双向 JSON-RPC 2.0 over stdio
mote rpc`,
  },
  http: {
    title: "api.sh",
    meta: "REST + SSE + WS",
    lang: "bash",
    code: `api=http://127.0.0.1:4096/api/v1
auth="Authorization: Bearer $MOTE_SERVE_TOKEN"

# 1. 创建会话
sid=$(curl -fsS -H "$auth" -H 'Content-Type: application/json' \\
  -d '{"title":"Demo"}' "$api/sessions" | jq -er .id)

# 2. 异步提交一轮请求（幂等键防止重复执行）
curl -fsS -H "$auth" -H 'Content-Type: application/json' \\
  -H 'Idempotency-Key: demo-1' \\
  -d '{"prompt":"请回复 OK","wait":false}' \\
  "$api/sessions/$sid/prompt"`,
  },
  sdk: {
    title: "agent.py",
    meta: "PYTHON 3.10+",
    lang: "python",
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
    agent.run_turn(sess["id"], "Check repo status", on_event=print)`,
  },
  gateway: {
    title: "gateway.sh",
    meta: "MOTE-GATEWAY",
    lang: "bash",
    code: `go build -o bin/mote-gateway ./cmd/mote-gateway

# 示例参数，部署时放在 TLS 反向代理之后
MOTE_GATEWAY_SIGNING_KEY='replace-with-32+-random-bytes' \\
  ./bin/mote-gateway \\
  --listen 127.0.0.1:8090 \\
  --data-dir /var/lib/mote-gateway \\
  --worker-image mote:latest \\
  --secure-cookies`,
  },
};
