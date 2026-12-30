import { SITE } from "../../content/site.mjs";
import { esc, sparkSvg } from "../layout.mjs";

export const REPO_MODULES = [
  {
    id: "runtime",
    path: "internal/core/runtime",
    short: "runtime",
    tag: "CORE",
    title: "运行时装配",
    desc: "解析配置、装配工具与扩展、管理模型与子代理，并生成带 <tools> / <tool_rules> 的结构化系统提示，把模型、工具、策略和存储接成一条可执行的运行时。",
    entries: ["runtime.go", "goal.go", "submit.go", "prompt.go", "agents.go", "worktree.go", "sessions.go", "queue.go"],
    href: `${SITE.github}/tree/main/internal/core/runtime`,
  },
  {
    id: "engine",
    path: "internal/core/engine",
    short: "engine",
    tag: "CORE",
    title: "执行循环",
    desc: "多步模型调用、工具门控、审批、上下文压缩、/btw 旁路问答、/undo + /redo 无损回退与追踪。一次常规轮次从 turn_start（携带 user_message_id）开始，到 done 结束。",
    entries: ["engine.go", "context.go", "gate.go", "files.go", "side.go", "run.go", "budget.go"],
    href: `${SITE.github}/tree/main/internal/core/engine`,
  },
  {
    id: "transport",
    path: "internal/transport",
    short: "transport",
    tag: "INTERFACE",
    title: "交互协议",
    desc: "TUI、headless CLI、HTTP/SSE/WS、JSON-RPC 与 ACP 五种传输。HTTP 为事件分配递增 seq 并支持持久化重放；队列快照带 promoted_id；ACP 支持 text 与 image 内容块。",
    entries: ["tui/goal.go", "httpapi/", "rpc/rpc.go", "acp/acp.go", "headless/headless.go"],
    href: `${SITE.github}/tree/main/internal/transport`,
  },
  {
    id: "tools",
    path: "internal/tools",
    short: "tools",
    tag: "CAPABILITY",
    title: "工具注册",
    desc: "编码（含常驻增量 LSPPool、repo_map、project_check）、搜索、网页抓取、外部 agent-browser 与 Codemode 都在这里注册并携带 PromptSnippet / PromptGuidelines 元数据，接受同一套工具门控与审计。",
    entries: ["coding/", "coding/lsp.go", "web/", "browser/", "codemode/", "registry.go"],
    href: `${SITE.github}/tree/main/internal/tools`,
  },
  {
    id: "security",
    path: "internal/security · internal/sandbox",
    short: "security + sandbox",
    tag: "SAFETY",
    title: "权限与沙箱",
    desc: "规则引擎、工作区信任、出口域名策略、污点追踪、凭据脱敏与审计；macOS Seatbelt、Linux bubblewrap + prlimit 子进程沙箱，并只读挂载共享运行环境、仅允许写 runtime/cache。",
    entries: ["policy.go", "rules.go", "egress.go", "trust.go", "redact.go", "sandbox/"],
    href: `${SITE.github}/tree/main/internal/security`,
  },
  {
    id: "store",
    path: "internal/store · internal/protocol",
    short: "store + protocol",
    tag: "CORE",
    title: "会话与存储",
    desc: "SQLite 与内存存储、会话分支、队列 revision / 编辑 / 撤回、幂等键、事件持久化与重放，以及各传输共享的协议契约。",
    entries: ["sqlite.go", "memory.go", "events.go", "protocol.go"],
    href: `${SITE.github}/tree/main/internal/store`,
  },
  {
    id: "extensions",
    path: "internal/mcp · plugins · skills · memory · runtimeenv · instructions",
    short: "mcp + plugins + skills + memory",
    tag: "EXTENSIONS",
    title: "记忆、钩子与扩展",
    desc: "项目级与全局双层记忆、声明式 hooks.json 命令钩子与 MoeJS 插件宿主、MCP 客户端（资源、提示模板与远程 OAuth 2.1）、内置 pdf / docx / xlsx / pptx 技能、按路径匹配的 rules/*.md 指令加载，以及共享 Python / Node 环境。",
    entries: ["memory/", "plugins/cmd_hooks.go", "mcp/", "skills/", "runtimeenv/", "instructions/"],
    href: `${SITE.github}/tree/main/internal/mcp`,
  },
  {
    id: "gateway",
    path: "platform/gateway · cmd/mote-gateway",
    short: "gateway",
    tag: "PLATFORM",
    title: "多租户控制面",
    desc: "用户、租户、RBAC、会话归属、配额、SSE/审批代理、本地对象存储与签名 URL、每工作区 Docker 容器运行器。",
    entries: ["gateway.go", "auth.go", "runner.go", "stream.go", "objects.go", "files.go", "store.go"],
    href: `${SITE.github}/tree/main/platform/gateway`,
  },
  {
    id: "sdk",
    path: "pkg/mote · sdk/python · sdk/typescript",
    short: "sdk",
    tag: "EMBED",
    title: "客户端 SDK",
    desc: "Go SDK 直接嵌入运行时；Python 包提供同步 HTTP、异步 HTTP/SSE、子进程 RPC 与网关客户端；TypeScript 包零运行时依赖，覆盖 HTTP/SSE、RPC 与网关。",
    entries: ["pkg/mote/sdk.go", "sdk/python/mote_sdk/", "sdk/typescript/src/"],
    href: `${SITE.github}/tree/main/pkg/mote`,
  },
  {
    id: "docs",
    path: "docs · examples",
    short: "docs + examples",
    tag: "KNOWLEDGE",
    title: "工程记录",
    desc: "从架构和接口契约入手，再阅读长任务验收、上下文恢复与 TUI 交互规范。历史回归原因和复测方法收录在 pitfalls.md。",
    entries: ["architecture.md", "web-api.md", "goal-and-recovery-spec.md", "tui-activity-spec.md", "pitfalls.md"],
    href: `${SITE.github}/tree/main/docs`,
  },
];

const moduleDetail = (m, idx) => `
  <div class="rd-top mono">
    <span class="rd-index">[ ${String(idx + 1).padStart(2, "0")} / ${String(REPO_MODULES.length).padStart(2, "0")} ]</span>
    <span class="rd-tag">${esc(m.tag)}</span>
  </div>
  <span class="rd-path mono">${esc(m.path)}</span>
  <h3 class="rd-title">${esc(m.title)}</h3>
  <p class="rd-desc">${esc(m.desc)}</p>
  <div class="rd-entries">
    <span class="rd-entries-label mono">关键入口</span>
    <div class="rd-chips mono">${m.entries.map((e) => `<span>${esc(e)}</span>`).join("")}</div>
  </div>
  <div class="rd-foot">

    <a class="link-arrow" href="${m.href}" target="_blank" rel="noreferrer">在 GitHub 查看 <span aria-hidden="true">↗</span></a>
  </div>`;

export function sourceBody({ codeBuild, codeVerify, codeBench }) {
  const treeButtons = REPO_MODULES.map(
    (m, i) => `
      <button class="repo-node${i === 0 ? " is-active" : ""}" type="button" data-module="${m.id}" aria-pressed="${i === 0 ? "true" : "false"}">
        <span class="rn-branch mono" aria-hidden="true">${i === REPO_MODULES.length - 1 ? "└─" : "├─"}</span>
        <span class="rn-path mono">${esc(m.short)}</span>
        <span class="rn-index mono">${String(i+1).padStart(2,"0")}</span>
      </button>`,
  ).join("");

  return `<main id="main" class="source-main">
  <section class="source-hero">
    <div class="source-hero-grid-bg" aria-hidden="true"></div>
    <div class="container">
      <nav class="breadcrumbs mono" aria-label="面包屑"><a href="/">首页</a><span>/</span><span>Source</span></nav>
      <div class="source-hero-grid">
        <div class="source-hero-copy">
          <span class="kicker">SOURCE / <em>READ THE MACHINE</em></span>
          <h1 data-reveal>从入口读懂<br><em class="display-type">Mote 内核。</em></h1>
          <p class="source-lede" data-reveal>跟随一次请求，从终端输入走到模型调用、工具审批和结果存储。选择模块查看关键文件，或直接构建本地版本。</p>
          <div class="source-actions" data-reveal>
            <a class="btn btn-primary" href="${SITE.github}" target="_blank" rel="noreferrer">GitHub · zhimoe/mote <span class="btn-arrow" aria-hidden="true">↗</span></a>
            <a class="btn btn-ghost" href="/docs/architecture/">阅读架构文档 <span class="btn-arrow" aria-hidden="true">→</span></a>
          </div>
          <div class="source-hero-meta mono">
            <span><i class="dot dot-red"></i>PUBLIC</span><span>BRANCH · main</span><span>TAG · v${SITE.moteVersion}</span><span>GO ${SITE.goVersion}</span>
          </div>
        </div>

        <div class="source-repo-card" data-reveal>
          <div class="src-card-bar">
            <span class="window-lights" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="mono">zhimoe/mote — repository</span>
            <span class="mono src-card-pill">PUBLIC</span>
          </div>
          <div class="src-card-body">
            <div class="src-repo-title">
              <span class="src-mark" aria-hidden="true">${sparkSvg()}</span>
              <div><strong class="mono">zhimoe / mote</strong><p>A Go agent runtime for terminal coding and web applications.</p></div>
            </div>
            <div class="src-stat-grid">
              <div><strong class="display-type">Go</strong><span class="mono">运行内核</span></div>
              <div><strong class="display-type">TUI</strong><span class="mono">交互终端</span></div>
              <div><strong class="display-type">API</strong><span class="mono">HTTP / SSE</span></div>
              <div><strong class="display-type">SDK</strong><span class="mono">GO / PY / TS</span></div>
            </div>
            <div class="src-branch-line mono">
              <span class="sbl-dot"></span>
              <a class="sbl-main" href="${SITE.sourceTag}">源码 v${SITE.moteVersion}</a>
              <span class="sbl-arrow">/</span>
              <a class="sbl-tag" href="${SITE.latestRelease}">v${SITE.downloadVersion}</a>
              <span class="sbl-note">稳定版下载</span>
            </div>
            <div class="src-card-foot mono">
              <span>mote / mote-server / mote-gateway</span>
              <a class="src-live" href="${SITE.github}/commits/main/" target="_blank" rel="noreferrer">查看提交记录 ↗</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="source-section source-repos" aria-labelledby="repos-title">
    <div class="container">
      <header class="section-head">
        <span class="kicker">01 / <em>TWO REPOSITORIES</em></span>
        <h2 id="repos-title" data-reveal>两个仓库，<br>一套<em class="display-type">执行引擎。</em></h2>
        <div class="section-side" data-reveal>
          <p>Mote 与 MoteBench 是两个仓库、同一颗内核。引擎、协议、SDK 与网关都在公开仓库里；MoteBench ${SITE.benchVersion} 已发布 macOS 与 Windows 安装包（仓库仍为私有，需授权访问）。</p>
          <a class="link-arrow" href="/docs/desktop/">MoteBench 指南 <span aria-hidden="true">→</span></a>
        </div>
      </header>
      <div class="repo-cards">
        <article class="repo-card repo-card--public" data-reveal>
          <div class="rc-head"><span class="rc-status mono"><i class="dot dot-red"></i>PUBLIC</span><span class="rc-lang mono">GO 1.27 · PYTHON 3.10+</span></div>
          <div class="rc-body">
            <h3 class="display-type">mote</h3>
            <p class="rc-sub">内核 · 终端 · 服务 · SDK · 网关</p>
            <p class="rc-desc">完整的 Agent 运行时：TUI、headless CLI、HTTP/SSE/WS、ACP、JSON-RPC、Go / Python / TypeScript SDK、多租户网关，以及接口文档和可运行示例。</p>
            <ul class="rc-list">
              <li>cmd/mote · cmd/mote-server · cmd/mote-gateway</li>
              <li>internal/（运行时、引擎、传输、安全、存储、runtimeenv、扩展）</li>
              <li>platform/gateway · pkg/mote · sdk/python · sdk/typescript</li>
              <li>docs/· examples/（Office · 插件 · Codemode）</li>
            </ul>
          </div>
          <div class="rc-foot">
            <a class="rc-link" href="${SITE.github}" target="_blank" rel="noreferrer"><span class="mono">github.com/zhimoe/mote</span><span class="rc-arrow" aria-hidden="true">↗</span></a>
            <div class="rc-tags mono"><span>v${SITE.moteVersion}</span><span>3 个二进制</span><span>Go / Python / TS</span></div>
          </div>
        </article>
        <article class="repo-card repo-card--bench" data-reveal>
          <div class="rc-head"><span class="rc-status mono"><i class="dot dot-ink"></i>PRIVATE · v${SITE.benchVersion}</span><span class="rc-lang mono">MYGO · REACT 19</span></div>
          <div class="rc-body">
            <h3 class="display-type">mote-bench</h3>
            <p class="rc-sub">原生桌面宿主 · WebView 界面 · 打包脚本</p>
            <p class="rc-desc">以 Mote 为内核、MyGo 打开原生窗口的桌面工作台。Go 宿主负责工作区、Git、PTY、检查点、调度与 IPC；React 19 前端承载对话、编辑器与工具面板，内置独立的 Mote 运行时。</p>
            <ul class="rc-list">
              <li>宿主 Go：会话桥、Git、终端、搜索、调度、审计</li>
              <li>前端 React + TypeScript：CodeMirror 6、xterm.js</li>
              <li>打包：macOS 13+ arm64 DMG、Windows x64 安装包（NSIS），内置 rg / fd / agent-browser</li>
              <li>当前版本 MoteBench ${SITE.benchVersion} · <a href="${SITE.latestBenchRelease}" target="_blank" rel="noreferrer">GitHub Release 已发布（私有仓库）</a></li>
            </ul>
          </div>
          <div class="rc-foot">
            <a class="rc-link rc-link--muted" href="/docs/desktop/#构建与打包"><span class="mono">阅读桌面端架构与构建说明</span><span class="rc-arrow" aria-hidden="true">→</span></a>
            <div class="rc-tags mono"><span>${SITE.benchVersion}</span><span>macOS · Windows</span><span>已发布</span></div>
          </div>
        </article>
      </div>
      <p class="repo-footnote">注：公开仓库目前未附带 LICENSE 文件；使用、修改与再分发前请先与作者联系。</p>
    </div>
  </section>

  <section class="source-section source-explorer" aria-labelledby="explorer-title">
    <div class="container">
      <header class="section-head">
        <span class="kicker">02 / <em>READING THE SOURCE</em></span>
        <h2 id="explorer-title" data-reveal>按模块<em class="display-type">读源码。</em></h2>
        <div class="section-side" data-reveal>
          <p>排查长任务时先看 runtime/goal.go，再到 engine 查看工具调用与上下文恢复。</p>
          <a class="link-arrow" href="/docs/architecture/">配合架构文档阅读 <span aria-hidden="true">→</span></a>
        </div>
      </header>
      <div class="repo-explorer" data-repo-explorer>
        <div class="repo-tree" role="group" aria-label="源码模块">
          <div class="repo-tree-head mono"><span>MODULE</span><span>INDEX</span></div>
          ${treeButtons}
          <div class="repo-tree-foot mono"><span>zhimoe/mote · main</span></div>
        </div>
        <div class="repo-detail" id="repo-detail" aria-live="polite">
          ${moduleDetail(REPO_MODULES[0], 0)}
        </div>
      </div>
      <script type="application/json" id="repo-modules-data">${JSON.stringify(REPO_MODULES)}</script>
    </div>
  </section>

  <section class="source-section source-build" aria-labelledby="build-title">
    <div class="container">
      <header class="section-head">
        <span class="kicker">03 / <em>FROM SOURCE TO BINARY</em></span>
        <h2 id="build-title" data-reveal>在本地<br>把内核<em class="display-type">跑起来。</em></h2>
        <div class="section-side" data-reveal>
          <p>需要 Go 1.27 或更高版本。TUI、服务器与网关都由同一个仓库构建；Mote 的插件运行时是纯 Go 的 MoeJS，不需要 Node.js。</p>
          <a class="link-arrow" href="/source/#verify">先看怎么验证 <span aria-hidden="true">→</span></a>
        </div>
      </header>
      <div class="build-grid">
        <div class="build-copy" data-reveal>
          <div class="build-step"><span class="bs-num mono">01</span><div><strong>克隆并构建</strong><p>Go 1.27+ 与 Git 即可。三个入口分别对应交互终端、独立服务与多租户网关。</p></div></div>
          <div class="build-step"><span class="bs-num mono">02</span><div><strong>登录与自检</strong><p>支持 DeepSeek、OpenAI、Anthropic 与 OpenAI 兼容端点；<code>mote doctor</code> 检查 provider、沙箱与工具。</p></div></div>
          <div class="build-step"><span class="bs-num mono">03</span><div><strong>从源码到桌面</strong><p>MoteBench 构建前端需要 Node.js 22；打包脚本会内置所选平台的 Mote runtime，并生成 DMG 或 NSIS 安装包。</p></div></div>
          <div class="build-reqs mono">
            <span>GO 1.27+</span><span>GIT</span><span>NODE 22（仅桌面构建）</span><span>MACOS 13+ / WINDOWS X64</span>
          </div>
        </div>
        <div class="build-code" data-reveal>
          <div class="build-pane is-active" data-build-pane="mote">
            <span class="build-pane-label mono">MOTE — BUILD</span>
            ${codeBuild}
          </div>
          <div class="build-pane" data-build-pane="bench">
            <span class="build-pane-label mono">MOTEBENCH — PACKAGE</span>
            ${codeBench}
          </div>
          <div class="build-switch" role="group" aria-label="切换构建说明">
            <button class="build-switch-btn is-active" type="button" data-build-tab="mote" aria-pressed="true">Mote 内核</button>
            <button class="build-switch-btn" type="button" data-build-tab="bench" aria-pressed="false">MoteBench 桌面端</button>
          </div>
        </div>
      </div>

      <div class="verify-block" id="verify" data-reveal>
        <div class="verify-copy">
          <span class="kicker">VERIFY</span>
          <h3>证据，比口号重要。</h3>
          <p>CI 在 Linux 与 Windows 上运行格式检查、golangci-lint、<code>go test ./...</code>、<code>go vet ./...</code> 与竞态测试；脚本与文档引用也有独立校验。真实容器端到端、出口网络策略与压力测试仍待验收——路线图把它们写得清清楚楚。</p>
          <div class="verify-badges mono"><span>gofmt</span><span>golangci-lint</span><span>go test -race</span><span>Windows smoke</span><span>verify-refs.py</span></div>
        </div>
        <div class="verify-code">
          ${codeVerify}
        </div>
      </div>
    </div>
  </section>

  <section class="source-section source-release" aria-labelledby="release-title">
    <div class="container">
      <div class="release-card" data-reveal>
        <div class="release-copy">
          <span class="kicker">04 / <em>RELEASES</em></span>
          <h2 id="release-title">Mote <span class="display-type">${SITE.moteVersion}</span></h2>
          <p>下载对应平台的程序并用 SHA256SUMS 校验。输入 /goal 即可开始长任务，详见<a href="/docs/tui/#用目标和测试驱动长任务">长任务指南</a>。MoteBench 安装包仅对获授权用户开放。</p>
          <div class="release-actions">
            <a class="btn btn-primary" href="${SITE.latestRelease}" target="_blank" rel="noreferrer">下载 v${SITE.downloadVersion} <span class="btn-arrow" aria-hidden="true">↗</span></a>
            <a class="btn btn-ghost" href="${SITE.releases}" target="_blank" rel="noreferrer">全部版本 <span class="btn-arrow" aria-hidden="true">↗</span></a>
            <a class="btn btn-ghost" href="${SITE.latestBenchRelease}" target="_blank" rel="noreferrer">桌面版 · 需授权 <span class="btn-arrow" aria-hidden="true">↗</span></a>
          </div>
        </div>
        <div class="release-assets">
          <div class="ra-row mono"><span>mote-darwin-arm64</span><span>macOS · Apple Silicon</span><span>二进制</span></div>
          <div class="ra-row mono"><span>mote-linux-amd64</span><span>Linux · x86_64</span><span>二进制</span></div>
          <div class="ra-row mono"><span>mote-windows-amd64.exe</span><span>Windows · x64</span><span>二进制</span></div>
          <div class="ra-row mono"><span>mote-bench-${SITE.benchVersion}-arm64.dmg</span><span>MoteBench · macOS</span><span>二进制</span></div>
          <div class="ra-row mono"><span>mote-bench-setup-${SITE.benchVersion}-amd64.exe</span><span>MoteBench · Windows</span><span>二进制</span></div>
          <div class="ra-row mono ra-row--dim"><span>SHA256SUMS</span><span>校验和</span><span>SHA-256</span></div>
        </div>
      </div>
    </div>
  </section>

  <section class="source-cta">
    <div class="container source-cta-inner">
      <span class="source-cta-star" aria-hidden="true">${sparkSvg()}</span>
      <h2 data-reveal>Source 是最诚实的<em class="display-type">文档。</em></h2>
      <p data-reveal>读不懂的地方，提 Issue；看得顺眼的地方，点个 Star。</p>
      <div class="source-cta-actions" data-reveal>
        <a class="btn btn-primary" href="${SITE.github}" target="_blank" rel="noreferrer">在 GitHub 打开 <span class="btn-arrow" aria-hidden="true">↗</span></a>
        <a class="btn btn-ghost" href="${SITE.github}/issues" target="_blank" rel="noreferrer">提交 Issue <span class="btn-arrow" aria-hidden="true">↗</span></a>
      </div>
    </div>
  </section>
</main>`;
}
