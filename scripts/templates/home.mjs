import { SITE } from "../../content/site.mjs";
import { esc, sparkSvg } from "../layout.mjs";

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

const RELEASE_BASE = `${SITE.releases}/download/v${SITE.downloadVersion}`;

export const INSTALL = [
  {
    id: "mac",
    label: "macOS",
    prompt: "$",
    cmd: `curl -fLo mote ${RELEASE_BASE}/mote-darwin-arm64 && chmod +x mote && ./mote`,
  },
  {
    id: "linux",
    label: "Linux",
    prompt: "$",
    cmd: `curl -fLo mote ${RELEASE_BASE}/mote-linux-amd64 && chmod +x mote && ./mote`,
  },
  {
    id: "win",
    label: "Windows",
    prompt: "PS>",
    cmd: `iwr ${RELEASE_BASE}/mote-windows-amd64.exe -OutFile mote.exe; .\\mote.exe`,
  },
];

// Seven entry points arranged on one ellipse around the runtime core.
export const ENTRIES = [
  {
    id: "tui",
    x: 330,
    y: 92,
    label: "终端 TUI",
    sub: "MOTE",
    cat: "TERMINAL",
    cmd: "mote",
    title: "终端 TUI",
    desc: "完整的交互界面：流式思考、工具时间线、计划看板、审批与提问、@ 文件引用与图片附件。",
    points: [
      "审批模式 auto · yolo（--yolo）· plan（只读）",
      "/goal 写入验收命令，/btw 零上下文污染旁路提问",
      "/undo · /redo 无损步进撤销与 /rewind 快照回退",
    ],
    link: "/docs/tui/",
    linkLabel: "浏览 TUI 命令",
  },
  {
    id: "cli",
    x: 528,
    y: 160,
    label: "CLI",
    sub: "HEADLESS",
    cat: "HEADLESS",
    cmd: "mote -p",
    title: "命令行与脚本",
    desc: "适合脚本与 CI：输出 text、JSON 或逐行 stream-json，可用 JSON Schema 约束最终答案。",
    points: [
      "--output-format json | stream-json",
      "--output-schema 校验失败时自动纠正一次",
      "没有位置参数时从 stdin 读取",
    ],
    link: "/docs/cli/",
    linkLabel: "阅读命令行与脚本",
  },
  {
    id: "bench",
    x: 572,
    y: 324,
    label: "MoteBench",
    sub: "DESKTOP",
    cat: "DESKTOP",
    cmd: "MoteBench",
    title: "MoteBench",
    desc: "原生桌面工作台。内置 Mote 内核，每个工作区独立拉起只监听 127.0.0.1 的 mote serve。",
    points: [
      "Goal 目标验收卡片、顶栏跨工作区待处理收件箱",
      "多标签会话、Git、文件编辑器、Worktree 补丁恢复与 PTY 终端",
      "项目级与全局双层记忆、技能、MCP、规则与定时任务可视化配置",
    ],
    link: "/docs/desktop/",
    linkLabel: "阅读 MoteBench 指南",
  },
  {
    id: "rpc",
    x: 440,
    y: 456,
    label: "ACP · RPC",
    sub: "EDITOR",
    cat: "EDITOR",
    cmd: "mote acp · mote rpc",
    title: "ACP · JSON-RPC",
    desc: "mote acp 支持 ACP v1 会话加载与历史回放；mote rpc 为宿主应用提供双向 JSON-RPC 2.0 stdio 服务。",
    points: [
      "ACP 支持 text 与 image 内容块",
      "RPC 推送流式事件、审批、提问与审计流",
      "与 TUI 共用同一套权限与审计",
    ],
    link: "/docs/cli/",
    linkLabel: "查看命令行参考",
  },
  {
    id: "http",
    x: 220,
    y: 456,
    label: "HTTP · SSE · WS",
    sub: "MOTE SERVE",
    cat: "SERVER",
    cmd: "mote serve",
    title: "HTTP · SSE · WebSocket",
    desc: "一次启动内嵌 Web Terminal、HTTP API、SSE 与同源 WebSocket。断线后按游标续传，任务在后台继续运行。",
    points: [
      "事件带 seq 游标，支持 Last-Event-ID 续传",
      "排队、插话、幂等键与中断重试",
      "可选 --files 开启上传与产物下载",
    ],
    link: "/docs/web-api/",
    linkLabel: "阅读 Web API",
  },
  {
    id: "sdk",
    x: 88,
    y: 324,
    label: "SDK",
    sub: "GO · PY · TS",
    cat: "EMBED",
    cmd: "Go · Python · TypeScript",
    title: "Go · Python · TypeScript SDK",
    desc: "Go SDK 直接嵌入运行时；Python 与 TypeScript 客户端通过 HTTP/SSE 或子进程 RPC 驱动 Mote。",
    points: [
      "Go：会话、分支、压缩、回退与诊断",
      "Python 同步客户端零额外依赖",
      "TypeScript SDK 零运行时依赖",
    ],
    link: "/docs/sdk/",
    linkLabel: "查看 SDK 示例",
  },
  {
    id: "gateway",
    x: 132,
    y: 160,
    label: "Gateway",
    sub: "MULTI-TENANT",
    cat: "MULTI-TENANT",
    cmd: "mote-gateway",
    title: "多租户网关",
    desc: "独立控制面：维护用户、租户、角色、配额与对象存储，只把已授权的请求转发给每个工作区独立的 worker。",
    points: [
      "角色：viewer < member < admin < owner",
      "配额：会话数、存储、每日提示与上传大小",
      "worker 令牌不下发到浏览器",
    ],
    link: "/docs/gateway/",
    linkLabel: "了解多租户网关",
  },
];

export const TOUR_DATA = [
  {
    id: "chat",
    title: "对话与审批",
    img: "/assets/shots/chat.webp",
    alt: "MoteBench 对话界面：工具调用、计划看板、写入审批卡片与上下文面板",
    caption:
      "思考、工具调用与计划进度都摊开在时间线上。需要你拍板时，审批卡片给出工具、风险、原因与 Diff 预览。",
    chips: ["审批卡片", "计划看板", "队列 · 插话"],
    windowTitle: "MoteBench — aurora",
  },
  {
    id: "changes",
    title: "Git 与改动",
    img: "/assets/shots/changes.webp",
    alt: "MoteBench 更改面板：文件变更列表、Diff 预览、暂存与提交操作",
    caption:
      "工作区变更、会话快照 Diff、逐文件与逐 Hunk 暂存都在右侧面板。提交、回退、开 PR，不必离开任务现场。",
    chips: ["逐 Hunk 暂存", "会话快照 Diff", "创建 PR"],
    windowTitle: "MoteBench — changes",
  },
  {
    id: "files",
    title: "文件与编辑器",
    img: "/assets/shots/files.webp",
    alt: "MoteBench 文件面板：文件树与 CodeMirror 编辑器中的 TypeScript 代码",
    caption:
      "CodeMirror 6 多标签编辑器、懒加载文件树与 ⌘S 保存；保存前做并发校验，CSV / TSV 自动切换为表格视图。",
    chips: ["多标签编辑器", "并发校验", "表格视图"],
    windowTitle: "MoteBench — files",
  },
  {
    id: "agents",
    title: "子代理与产物",
    img: "/assets/shots/agents.webp",
    alt: "MoteBench 子代理面板：子代理报告与会话，可继续引导或停止",
    caption:
      "每个子代理都有独立会话：读报告、实时引导或停止。产物中心统一预览、下载 Markdown、JSON 与生成的文件。",
    chips: ["子代理会话", "实时引导", "产物中心"],
    windowTitle: "MoteBench — agents",
  },
  {
    id: "palette",
    title: "命令面板与自动化",
    img: "/assets/shots/palette.webp",
    alt: "MoteBench 命令面板：按分组展示新建任务、切换终端、打开设置等命令",
    caption:
      "⌘K 一次检索命令、会话、文件名与正文。Cron 定时任务在关窗后驻留托盘继续运行。",
    chips: ["⌘K 命令面板", "Cron 自动化", "托盘常驻"],
    windowTitle: "MoteBench — palette",
  },
];

const STAGES = [
  {
    key: "POLICY",
    title: "策略引擎",
    desc: "deny › ask › allow 规则在执行前判定；命令按 glob 匹配，文件按路径匹配。",
  },
  {
    key: "APPROVAL",
    title: "人工审批",
    desc: "写入、执行与外部访问交给你决定：允许一次、本会话始终允许，或者拒绝。",
  },
  {
    key: "SANDBOX",
    title: "OS 沙箱",
    desc: "Shell、Git、浏览器与 stdio MCP 默认在 workspace-write 沙箱中运行。",
    pills: ["macOS · Seatbelt", "Linux · bubblewrap", "Windows · 建议 WSL2"],
  },
  {
    key: "SNAPSHOT",
    title: "快照回退",
    desc: "写文件前记录快照；支持 /undo · /redo 无损步进撤销，/rewind 先预览差异再移动会话分支。",
  },
];

// state: pass | ask | block | warn | skip
export const SCENARIOS = [
  {
    tool: "run_command",
    arg: "git status",
    hint: "只读命令",
    steps: [
      ["pass", "命中 allow 规则"],
      ["skip", "只读操作，无需审批"],
      ["pass", "在沙箱内执行"],
      ["skip", "没有文件改动"],
    ],
    result: ["pass", "已执行 · 决定写入本地审计"],
  },
  {
    tool: "write_file",
    arg: ".mote/schedules.json",
    hint: "工作区外写入",
    steps: [
      ["ask", "不在可编辑源集内 → ask"],
      ["pass", "你选择：允许一次"],
      ["pass", "写入限定在工作区"],
      ["pass", "已记录快照，可 /rewind"],
    ],
    result: ["pass", "已写入 · 随时可以回退"],
  },
  {
    tool: "run_command",
    arg: "git push --force origin main",
    hint: "破坏性命令",
    steps: [
      ["block", "命中 deny · git push --force*"],
      ["skip", "未执行"],
      ["skip", "未执行"],
      ["skip", "未执行"],
    ],
    result: ["block", "已拦截 · 原因返回给模型"],
  },
  {
    tool: "run_command",
    arg: "npm install left-pad",
    hint: "读过网页之后",
    steps: [
      ["warn", "本轮含不可信输出 → auto 下升级为 ask"],
      ["ask", "跨源外发或执行命令需你确认"],
      ["skip", "等待审批"],
      ["skip", "Shell 副作用不在回退范围"],
    ],
    result: ["ask", "等待你的确认"],
  },
];

/* ------------------------------------------------------------------ */
/* Builders                                                            */
/* ------------------------------------------------------------------ */

const kicker = (num, en) => `<span class="kicker">${num} / <em>${en}</em></span>`;

function entryPane(n, codeHtml, active) {
  return `
          <div class="kd-pane${active ? " is-active" : ""}" id="kd-${n.id}" role="tabpanel" aria-labelledby="node-${n.id}" data-pane="${n.id}"${active ? "" : " hidden"}>
            <div class="kd-top mono"><span class="kd-cat">${esc(n.cat)}</span><span>${esc(n.cmd)}</span></div>
            <h3 class="kd-title">${esc(n.title)}</h3>
            <p class="kd-desc">${esc(n.desc)}</p>
            <ul class="kd-points">
              ${n.points.map((p) => `<li>${esc(p)}</li>`).join("")}
            </ul>
            ${codeHtml}
            <a class="link-arrow" href="${n.link}">${esc(n.linkLabel)} <span aria-hidden="true">→</span></a>
          </div>`;
}

function entryButton(n, active, mobile) {
  const pos = mobile
    ? ""
    : ` style="left:${((n.x / 660) * 100).toFixed(2)}%;top:${((n.y / 560) * 100).toFixed(2)}%"`;
  const id = mobile ? "" : ` id="node-${n.id}"`;
  return `<button class="orbit-node${active ? " is-active" : ""}"${id} type="button" role="tab" data-node="${n.id}" aria-controls="kd-${n.id}" aria-selected="${active}" tabindex="${active ? 0 : -1}"${pos}>
            <span class="on-dot" aria-hidden="true"></span>
            <span class="on-text"><span class="on-label">${esc(n.label)}</span><span class="on-sub mono">${esc(n.sub)}</span></span>
          </button>`;
}

const core = () => `<span class="oc-sun" aria-hidden="true"></span>
              <span class="oc-star" aria-hidden="true">${sparkSvg()}</span>
              <span class="oc-label mono">MOTE<br>RUNTIME</span>`;

/* ------------------------------------------------------------------ */
/* Home body                                                           */
/* ------------------------------------------------------------------ */

export function homeBody({ codePanes }) {
  const total = String(TOUR_DATA.length).padStart(2, "0");

  return `
<main id="main">
  <!-- ============================== HERO ============================== -->
  <section class="hero" aria-labelledby="hero-title">
    <div class="container hero-inner">
      <div class="hero-copy">
        <a class="hero-version mono" href="${SITE.latestRelease}" target="_blank" rel="noreferrer">
          <i></i> MOTE v${SITE.downloadVersion} <span>RELEASE NOTES</span> ↗
        </a>
        <h1 id="hero-title">Mote${sparkSvg()}</h1>
        <p class="hero-tag">从终端到工作台。</p>
        <p class="hero-lede">用 Go 编写的 Agent 运行时。在终端处理任务，在 MoteBench 审查改动，或用 SDK 接入你的应用。</p>
        <div class="install" data-install>
          <div class="install-tabs" role="tablist" aria-label="选择操作系统">
            ${INSTALL.map(
              (o, i) =>
                `<button type="button" role="tab" data-os="${o.id}" data-prompt="${esc(o.prompt)}" data-cmd="${esc(o.cmd)}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${o.label}</button>`,
            ).join("")}
          </div>
          <div class="cta-command install-cmd">
            <span class="cta-command-prompt mono" data-install-prompt aria-hidden="true">${esc(INSTALL[0].prompt)}</span>
            <code class="mono" data-install-cmd>${esc(INSTALL[0].cmd)}</code>
            <button class="copy-code mono" type="button" data-copy-cmd aria-label="复制安装命令"><span>复制</span></button>
          </div>
        </div>
        <div class="hero-actions">
          <a class="btn btn-primary" href="/docs/quickstart/">快速开始 <span class="btn-arrow">→</span></a>
          <a class="btn btn-ghost" href="${SITE.github}" target="_blank" rel="noreferrer">GitHub <span class="btn-arrow">↗</span></a>
        </div>
      </div>
      <div class="field">
        <canvas id="mote-field" aria-hidden="true"></canvas>
        <figure class="hero-term" role="img" aria-label="示例：在 Mote TUI 中用 /goal 驱动测试，第二轮通过">
          <div class="ht-bar mono"><span class="window-lights" aria-hidden="true"><i></i><i></i><i></i></span><span>~/aurora — mote</span><span class="ht-mode">AUTO</span></div>
          <div class="ht-body mono" data-hero-term aria-hidden="true">
            <p class="ht-in" data-type><b>›</b> <span>/goal --verify "go test ./..." 修复空输入引发的崩溃</span></p>
            <p class="ht-tool">● 读取 parser/input.go</p>
            <p class="ht-tool">● 应用补丁 parser/input.go <em>+12 −3</em></p>
            <p class="ht-run"><b>01</b> go test ./... <span class="is-fail">FAIL</span></p>
            <p class="ht-tool">● 应用补丁 parser/input_test.go <em>+24</em></p>
            <p class="ht-run"><b>02</b> go test ./... <span class="is-pass">PASS</span></p>
            <p class="ht-done">✓ 验证通过 · 第 2 轮</p>
          </div>
        </figure>
        <div class="field-controls" role="group" aria-label="切换粒子形态" hidden>
          <button type="button" data-form="0" aria-pressed="true" aria-label="环流"><svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="10" ry="6" transform="rotate(-35 12 12)"/><ellipse cx="12" cy="12" rx="6" ry="3" transform="rotate(-35 12 12)"/></svg></button>
          <button type="button" data-form="1" aria-pressed="false" aria-label="波形"><svg viewBox="0 0 24 24"><path d="M2 12Q7 0 12 12T22 12M2 17Q7 5 12 17T22 17"/></svg></button>
          <button type="button" data-form="2" aria-pressed="false" aria-label="星球"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg></button>
          <button type="button" data-pause aria-label="暂停动画"><svg viewBox="0 0 24 24"><path d="M9 6v12m6-12v12" stroke-width="3"/></svg></button>
        </div>
      </div>
    </div>
  </section>

  <!-- ============================== KERNEL ============================== -->
  <section class="section kernel" id="kernel" aria-labelledby="kernel-title">
    <div class="container">
      <header class="section-head">
        ${kicker("01", "THE KERNEL")}
        <h2 id="kernel-title" data-reveal>七个入口，<br>同一套<em class="display-type">执行循环。</em></h2>
        <div class="section-side" data-reveal>
          <p>每个入口共用同一套模型调用、工具、审批与会话存储。Skills、MCP 与插件装在内核里，换个入口也能直接用。</p>
          <a class="link-arrow" href="/docs/architecture/">深入架构 <span aria-hidden="true">→</span></a>
        </div>
      </header>

      <div class="kernel-stage" data-kernel>
        <div class="orbit-panel" data-reveal>
          <div class="orbit-map" role="tablist" aria-label="接入内核的方式">
            <svg class="orbit-svg" viewBox="0 0 660 560" aria-hidden="true">
              <g class="orbit-rings">
                <ellipse cx="330" cy="280" rx="132" ry="88" transform="rotate(-12 330 280)"/>
                <ellipse cx="330" cy="280" rx="246" ry="186"/>
                <ellipse class="is-dash" cx="330" cy="280" rx="312" ry="248" transform="rotate(-12 330 280)"/>
                <ellipse class="is-dash" cx="330" cy="280" rx="60" ry="40" transform="rotate(-12 330 280)"/>
              </g>
              <g class="orbit-links">
                ${ENTRIES.map((n) => `<path id="link-${n.id}" data-line="${n.id}" d="M${n.x} ${n.y}L330 280"/>`).join("\n                ")}
              </g>
              <g class="orbit-packets">
                ${ENTRIES.map(
                  (n, i) =>
                    `<circle r="2.6" data-packet="${n.id}"><animateMotion dur="${(2.6 + (i % 3) * 0.5).toFixed(1)}s" begin="${(i * 0.37).toFixed(2)}s" repeatCount="indefinite"><mpath href="#link-${n.id}"/></animateMotion></circle>`,
                ).join("\n                ")}
              </g>
            </svg>
            <div class="orbit-core">
              ${core()}
            </div>
            <span class="orbit-ext mono">SKILLS · MCP · PLUGINS</span>
            ${ENTRIES.map((n, i) => entryButton(n, i === 0, false)).join("\n            ")}
          </div>

          <div class="orbit-mobile">
            <div class="orbit-mobile-core" aria-hidden="true">${core()}</div>
            <div class="orbit-mobile-list" role="tablist" aria-label="接入内核的方式">
              ${ENTRIES.map((n, i) => entryButton(n, i === 0, true)).join("\n              ")}
            </div>
          </div>
        </div>

        <div class="kernel-detail" aria-live="polite">
          ${ENTRIES.map((n, i) => entryPane(n, codePanes[n.id] || "", i === 0)).join("")}
        </div>
      </div>
    </div>
  </section>

  <!-- ============================== WORKBENCH ============================== -->
  <section class="section section--white workbench" id="workbench" aria-labelledby="workbench-title">
    <div class="container">
      <header class="section-head">
        ${kicker("02", "MOTEBENCH")}
        <h2 id="workbench-title" data-reveal>在桌面上，<br>审查每一处<em class="display-type">改动。</em></h2>
        <div class="section-side" data-reveal>
          <p>以 Mote 为内核的原生工作台。工作区、Git、PTY、检查点与定时调度都由 Go 宿主直接管理，网页界面只负责呈现。</p>
          <a class="link-arrow" href="/docs/desktop/">MoteBench 完整指南 <span aria-hidden="true">→</span></a>
        </div>
      </header>

      <div class="tour" data-tour>
        <div class="tour-steps">
          ${TOUR_DATA.map(
            (t, i) => `
          <article class="tour-step${i === 0 ? " is-active" : ""}" data-step="${t.id}" data-title="${esc(t.windowTitle)}">
            <span class="ts-num mono">${String(i + 1).padStart(2, "0")} / ${total}</span>
            <h3>${esc(t.title)}</h3>
            <p>${esc(t.caption)}</p>
            <div class="tour-chips">${t.chips.map((c) => `<span class="chip mono">${esc(c)}</span>`).join("")}</div>
            <img class="ts-shot" src="${t.img}" width="1512" height="786" alt="${esc(t.alt)}" loading="lazy" decoding="async">
          </article>`,
          ).join("")}
        </div>
        <div class="tour-stage">
          <figure class="tour-window">
            <div class="window-bar">
              <span class="window-lights" aria-hidden="true"><i></i><i></i><i></i></span>
              <span class="window-title" data-tour-title>${esc(TOUR_DATA[0].windowTitle)}</span>
              <span class="tour-dots">
                ${TOUR_DATA.map(
                  (t, i) =>
                    `<button type="button" data-goto="${t.id}" aria-label="${esc(t.title)}"${i === 0 ? ' aria-current="step"' : ""}></button>`,
                ).join("")}
              </span>
              <i class="tour-progress" data-tour-progress aria-hidden="true"></i>
            </div>
            <div class="tour-screen">
              ${TOUR_DATA.map(
                (t, i) =>
                  `<img src="${t.img}" width="1512" height="786" alt="${esc(t.alt)}" class="tour-img${i === 0 ? " is-active" : ""}" data-tour-img="${t.id}" loading="${i === 0 ? "eager" : "lazy"}" decoding="async">`,
              ).join("\n              ")}
            </div>
          </figure>
        </div>
      </div>

      <dl class="wb-specs" data-reveal>
        <div><dt class="mono">NATIVE HOST</dt><dd><strong>Go 宿主直连系统</strong>窗口、Git、PTY、SQLite 检查点与托盘调度都在 Go 层；WebView 不持有模型密钥。</dd></div>
        <div><dt class="mono">BUNDLED RUNTIME</dt><dd><strong>内置 Mote 内核</strong>安装即用；每个工作区独立拉起 mote serve，退出时优雅关闭。</dd></div>
        <div><dt class="mono">SHARED CONFIG</dt><dd><strong>与终端版共用配置</strong>在桌面配好的模型、技能与 MCP，回到终端直接可用。</dd></div>
        <div><dt class="mono">PLATFORMS</dt><dd><strong>macOS 13+ · Windows x64</strong>Apple Silicon DMG 与 NSIS 安装包，${SITE.benchVersion} 已发布。</dd></div>
      </dl>
    </div>
  </section>

  <!-- ============================== TRUST ============================== -->
  <section class="section trust" id="trust" aria-labelledby="trust-title">
    <div class="trust-glow" aria-hidden="true"></div>
    <div class="container">
      <header class="section-head">
        ${kicker("03", "AUTONOMY, WITH A BRAKE")}
        <h2 id="trust-title" data-reveal>每次工具调用，<br>都要过<em class="display-type">四道关。</em></h2>
        <div class="section-side" data-reveal>
          <p>让 Agent 自主工作和让它不闯祸，不必二选一。选一条示例调用，看它如何依次经过策略、审批、沙箱与快照。</p>
          <a class="link-arrow" href="/docs/configuration/">配置、信任与沙箱 <span aria-hidden="true">→</span></a>
        </div>
      </header>

      <div class="pipe" data-pipe>
        <div class="pipe-scenarios" role="tablist" aria-label="示例工具调用">
          ${SCENARIOS.map(
            (s, i) =>
              `<button type="button" role="tab" data-scenario="${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span class="mono">${esc(s.tool)}</span><code>${esc(s.arg)}</code><small>${esc(s.hint)}</small></button>`,
          ).join("\n          ")}
        </div>
        <div class="pipe-track">
          <div class="pipe-rail" aria-hidden="true"><i data-pipe-pulse></i></div>
          <ol class="pipe-stages">
            ${STAGES.map(
              (st, i) => `
            <li class="pipe-stage is-${SCENARIOS[0].steps[i][0]}" data-stage="${i}">
              <span class="ps-key mono">0${i + 1} · ${st.key}</span>
              <strong>${st.title}</strong>
              <p>${st.desc}</p>
              ${st.pills ? `<div class="ps-pills mono">${st.pills.map((p) => `<span>${p}</span>`).join("")}</div>` : ""}
              <div class="ps-status mono" data-status><i aria-hidden="true"></i><span>${esc(SCENARIOS[0].steps[i][1])}</span></div>
            </li>`,
            ).join("")}
          </ol>
        </div>
        <div class="pipe-result mono is-${SCENARIOS[0].result[0]}" data-pipe-result aria-live="polite"><i aria-hidden="true"></i><span>${esc(SCENARIOS[0].result[1])}</span></div>
      </div>

      <div class="trust-facts" data-reveal>
        <div><span class="mono">WORKTREE</span><strong>后台子代理在隔离工作树中改动</strong><p>从 HEAD 创建 detached worktree，审查摘要后再合并，主工作区不被触碰。</p></div>
        <div><span class="mono">PROTECTED</span><strong>默认护栏与可控解锁</strong><p>auto 与 plan 下严格拦截 .git 元数据写入与敏感凭据读取；显式开启 --yolo 解锁完全宿主访问，仍保留毁灭性抹除黑名单与 deny/ask 规则。</p></div>
        <div><span class="mono">AUDIT</span><strong>每个决定都有记录</strong><p>审批、权限判断与宿主操作写入本地审计，可用 mote audit 或 API 查询。</p></div>
      </div>
    </div>
    <script type="application/json" id="pipe-data">${JSON.stringify(SCENARIOS)}</script>
  </section>

  <!-- ============================== START ============================== -->
  <section class="cta" id="start" aria-labelledby="cta-title">
    <div class="cta-sun" aria-hidden="true"></div>
    <div class="cta-orbit cta-orbit-a" aria-hidden="true"></div>
    <div class="cta-orbit cta-orbit-b" aria-hidden="true"></div>
    <div class="container cta-inner">
      ${kicker("04", "START HERE")}
      <h2 id="cta-title" data-reveal>开始第一个<span class="display-type">任务。</span></h2>
      <div class="dl-grid" data-reveal>
        <article class="dl-card">
          <div class="dl-head mono"><span>MOTE v${SITE.downloadVersion}</span><span class="dl-badge">PUBLIC</span></div>
          <h3>Mote 终端版</h3>
          <p>单个可执行文件，包含 TUI、CLI、serve、ACP 与 RPC。下载后用 SHA256SUMS 校验。</p>
          <div class="dl-links">
            <a href="${RELEASE_BASE}/mote-darwin-arm64">macOS <small class="mono">ARM64</small><span aria-hidden="true">↓</span></a>
            <a href="${RELEASE_BASE}/mote-linux-amd64">Linux <small class="mono">AMD64</small><span aria-hidden="true">↓</span></a>
            <a href="${RELEASE_BASE}/mote-windows-amd64.exe">Windows <small class="mono">AMD64</small><span aria-hidden="true">↓</span></a>
          </div>
          <div class="dl-foot mono"><a href="${RELEASE_BASE}/SHA256SUMS">SHA256SUMS</a><a href="/docs/quickstart/#从源码构建">从源码构建 →</a></div>
        </article>
        <article class="dl-card dl-card--bench">
          <div class="dl-head mono"><span>MOTEBENCH v${SITE.benchVersion}</span><span class="dl-badge">ACCESS REQUIRED</span></div>
          <h3>MoteBench 桌面版</h3>
          <p>内置 Mote ${SITE.moteVersion}，可切换最近使用的 5 个会话标签页。安装包发布在私有仓库，需要 mote-bench 访问权限。</p>
          <div class="dl-links">
            <a href="${SITE.latestBenchRelease}" target="_blank" rel="noreferrer">macOS <small class="mono">DMG</small><span aria-hidden="true">↗</span></a>
            <a href="${SITE.latestBenchRelease}" target="_blank" rel="noreferrer">Windows <small class="mono">NSIS</small><span aria-hidden="true">↗</span></a>
          </div>
          <div class="dl-foot mono"><a href="/docs/desktop/">MoteBench 指南 →</a></div>
        </article>
      </div>
      <div class="cta-actions" data-reveal>
        <a class="btn btn-primary" href="/docs/quickstart/" data-magnetic>阅读快速开始 <span class="btn-arrow" aria-hidden="true">→</span></a>
        <a class="btn btn-ghost" href="/source/" data-magnetic>源码导览 <span class="btn-arrow" aria-hidden="true">→</span></a>
      </div>
    </div>
  </section>
</main>`;
}
