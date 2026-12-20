import { SITE } from "../../content/site.mjs";
import { esc, sparkSvg, windowBar } from "../layout.mjs";

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

export const ORBIT_DATA = [
  {
    id: "bench",
    x: 122,
    y: 108,
    label: "MoteBench",
    sub: "桌面工作台",
    idx: "01",
    cat: "SURFACE / 桌面",
    title: "MoteBench",
    en: "The desk, built around the kernel.",
    desc: "原生桌面工作台。MyGo 打开系统窗口，React 19 承载界面，Go 宿主管理标签、文件、Git、终端与自动化；内置 Mote 2.2.0 runtime，每个工作区按需拉起独立的 mote serve，只监听 127.0.0.1 并使用随机令牌。",
    points: [
      "多标签会话、图片与文件附件、审批卡片与结构化提问同屏呈现",
      "CodeMirror 6 编辑器、PTY 终端、逐 Hunk 暂存与隔离 worktree",
      "技能、MCP、规则、定时任务全部可视化配置，内置 rg / fd / agent-browser",
    ],
    code: "MOTE_BENCH_MOTE=/path/to/mote   # 可选：覆盖内置 runtime",
    link: "/docs/desktop/",
    linkLabel: "阅读 MoteBench 指南",
  },
  {
    id: "tui",
    x: 520,
    y: 92,
    label: "终端 TUI",
    sub: "mote",
    idx: "02",
    cat: "TERMINAL / 交互",
    title: "终端 TUI",
    en: "Your terminal, fully armed.",
    desc: "mote 打开完整的交互界面：流式思考、工具时间线、计划看板、审批与提问、@ 文件引用、图片附件，统一底部状态栏，以及 /rewind、/changes、/settings、/agents 等命令。",
    points: [
      "审批模式：auto · yolo · plan（只读）",
      "底部状态栏：模式、模型、分支、后台徽标、ctx 占比与 token 用量",
      "OSC 7501 状态协议、持久输入历史、Ctrl+R 搜索与 Ctrl+G 外部编辑器",
    ],
    code: "mote            # 进入 TUI\nmote \"检查当前项目\"  # 带首条消息启动",
    link: "/docs/tui/",
    linkLabel: "浏览 TUI 命令",
  },
  {
    id: "ext",
    x: 330,
    y: 46,
    label: "Extensions",
    sub: "Skills · MCP · 插件",
    idx: "03",
    cat: "EXTENSIONS / 扩展",
    title: "Extensions",
    en: "Teach the kernel new tricks.",
    desc: "Skills 按需加载并内置 pdf / docx / xlsx / pptx 文档技能与共享 Python / Node 运行环境；MCP 连通外部工具并支持远程 OAuth 2.1；JS/TS 插件直接跑在纯 Go 的 MoeJS 沙箱里；Codemode 让模型写一小段脚本，在沙箱内完成聚合。",
    points: [
      "内置文档技能 + 托管 Python / Node 运行环境，PDF 与 Office 开箱即用",
      "MCP：stdio / http / sse，支持延迟加载与 OAuth 2.1",
      "MoeJS 插件独立堆限额 64 MB、默认 30 秒超时、禁用 eval",
    ],
    code: "mote mcp status · mote skills · mote plugins",
    link: "/docs/extensions/",
    linkLabel: "查看扩展指南",
  },
  {
    id: "rpc",
    x: 568,
    y: 256,
    label: "ACP · RPC",
    sub: "编辑器 / 宿主",
    idx: "04",
    cat: "EDITOR / 协议",
    title: "ACP · JSON-RPC",
    en: "Meet editors where they are.",
    desc: "mote acp 把 Mote 接到支持 Agent Client Protocol 的编辑器；mote rpc 提供双向 JSON-RPC 2.0 stdio 服务，支持流式事件、审批、提问、计划与实时审计流。",
    points: [
      "ACP 支持 text 与 image 内容块",
      "RPC 支持会话内事件重放与审批回调",
      "同一个引擎，同一套权限与审计",
    ],
    code: "mote acp        # 编辑器\nmote rpc        # 宿主应用",
    link: "/docs/cli/",
    linkLabel: "查看命令行参考",
  },
  {
    id: "http",
    x: 482,
    y: 430,
    label: "HTTP · SSE · WS",
    sub: "mote serve",
    idx: "05",
    cat: "SERVER / 服务",
    title: "HTTP · SSE · WS",
    en: "Headless, or in the browser.",
    desc: "mote serve 一次启动内嵌 Web Terminal、HTTP API、SSE 与同源 WebSocket。断线后按游标续传，任务在后台继续运行；可选 --files 开启上传、产物发布与下载。",
    points: [
      "事件带 seq 游标，支持 Last-Event-ID 续传",
      "排队、插话、幂等键与中断重试",
      "单实例单工作区；多租户请使用独立网关",
    ],
    code: "mote serve --port 4096",
    link: "/docs/web-api/",
    linkLabel: "阅读 Web API",
  },
  {
    id: "cli",
    x: 330,
    y: 500,
    label: "CLI",
    sub: "headless",
    idx: "06",
    cat: "HEADLESS / 脚本",
    title: "CLI",
    en: "Quiet, scriptable, exact.",
    desc: "mote -p 适合脚本与 CI：输出 text、JSON 或逐行 stream-json，可用内联或文件 JSON Schema 约束最终答案，首次校验失败会自动带着错误纠正一次。",
    points: [
      "--output-format json | stream-json",
      "--output-schema 约束结构化输出",
      "无位置参数时从 stdin 读取，上限 2 MiB",
    ],
    code: 'mote -p "Summarize @README.md" --output-format json',
    link: "/docs/cli/",
    linkLabel: "阅读命令行与脚本",
  },
  {
    id: "sdk",
    x: 158,
    y: 432,
    label: "Go · Python · TS SDK",
    sub: "嵌入",
    idx: "07",
    cat: "EMBED / 嵌入",
    title: "Go · Python · TS SDK",
    en: "Put the loop inside your product.",
    desc: "Go SDK 直接嵌入运行时；Python 客户端可选零额外依赖的同步 HTTP、异步 HTTP/SSE、子进程 RPC 与网关客户端；TypeScript SDK 零运行时依赖，覆盖 HTTP/SSE、RPC 与网关。",
    points: [
      "Go：会话、分支、压缩、回退、诊断与文件",
      "Python / TypeScript：HTTP、SSE 与子进程 RPC 客户端",
      "事件透传 queue_update.promoted_id 与 turn_start.user_message_id",
    ],
    code: 'python -m pip install "./sdk/python"  ·  npm install ./sdk/typescript',
    link: "/docs/sdk/",
    linkLabel: "查看 SDK 示例",
  },
  {
    id: "gateway",
    x: 86,
    y: 270,
    label: "Gateway",
    sub: "多租户",
    idx: "08",
    cat: "PLATFORM / 多租户",
    title: "Gateway",
    en: "Many tenants. One front door.",
    desc: "独立控制面 mote-gateway：维护用户、租户、角色、会话归属、配额与对象存储，只把已授权请求转发给每个工作区独立的 mote serve worker。",
    points: [
      "角色：viewer < member < admin < owner",
      "配额：会话数、存储、每日提示与上传大小",
      "worker 令牌只存在于网关与执行环境，不下发浏览器",
    ],
    code: "MOTE_GATEWAY_SIGNING_KEY=… ./bin/mote-gateway --listen 127.0.0.1:8090",
    link: "/docs/gateway/",
    linkLabel: "了解多租户网关",
  },
];

export const TOUR_DATA = [
  {
    id: "chat",
    num: "01",
    title: "对话与审批",
    tabSub: "流式思考、工具时间线、审批与结构化提问",
    img: "/assets/shots/chat.webp",
    alt: "MoteBench 对话界面：工具调用、计划看板、写入审批卡片与上下文面板",
    caption:
      "Agent 的每一步都摊开在时间线上：思考、工具调用、计划进度。需要你拍板时，审批卡片给出工具、风险、原因与 Diff 预览——允许一次、本会话始终允许，或者拒绝。",
    chips: ["审批卡片", "计划看板", "队列 · 插话"],
    windowTitle: "MoteBench — aurora",
  },
  {
    id: "changes",
    num: "02",
    title: "Git 与改动",
    tabSub: "工作区变更、会话快照、逐文件与逐 Hunk 暂存",
    img: "/assets/shots/changes.webp",
    alt: "MoteBench 更改面板：文件变更列表、Diff 预览、暂存与提交操作",
    caption:
      "工作区变更、会话快照 Diff、逐文件 Stage 与逐 Hunk 暂存都在右侧面板。提交、回退、开 PR，不必离开任务现场；没有 Git 的项目也能审阅 Mote 的会话快照。",
    chips: ["逐 Hunk 暂存", "会话快照 Diff", "创建 PR"],
    windowTitle: "MoteBench — changes",
  },
  {
    id: "files",
    num: "03",
    title: "文件与编辑器",
    tabSub: "CodeMirror 6 多标签、文件树与工作区搜索",
    img: "/assets/shots/files.webp",
    alt: "MoteBench 文件面板：文件树与 CodeMirror 编辑器中的 TypeScript 代码",
    caption:
      "CodeMirror 6 驱动多标签编辑器，懒加载文件树、语法高亮、乐观并发校验与 ⌘S 保存。CSV / TSV 自动切换表格视图，二进制文件给出信息卡片。",
    chips: ["多标签编辑器", "乐观锁", "表格视图"],
    windowTitle: "MoteBench — files",
  },
  {
    id: "agents",
    num: "04",
    title: "子代理与产物",
    tabSub: "查看报告、实时引导、停止与产物预览",
    img: "/assets/shots/agents.webp",
    alt: "MoteBench 子代理面板：子代理报告与会话，可继续引导或停止",
    caption:
      "子代理在右侧拥有独立会话：读它的报告、实时引导或停止。产物中心统一管理 Markdown、JSON 与生成文件，预览、下载、复制一步到位。",
    chips: ["子代理会话", "实时引导", "产物中心"],
    windowTitle: "MoteBench — agents",
  },
  {
    id: "palette",
    num: "05",
    title: "命令面板与自动化",
    tabSub: "⌘K 统一检索、Cron 自动化与托盘常驻",
    img: "/assets/shots/palette.webp",
    alt: "MoteBench 命令面板：按分组展示新建任务、切换终端、打开设置等命令",
    caption:
      "⌘K 一次检索命令、会话、文件名与正文；Cron 自动化在关窗后继续驻留托盘运行；技能、MCP、规则、模型与权限，全部可视化配置并写回同一份 Mote 配置。",
    chips: ["⌘K 命令面板", "Cron 自动化", "托盘常驻"],
    windowTitle: "MoteBench — palette",
  },
];

/* ------------------------------------------------------------------ */
/* Small builders                                                      */
/* ------------------------------------------------------------------ */

const orbitDetail = (n) => `
  <div class="kd-top mono">
    <span class="kd-index">[ ${n.idx} — 08 ]</span>
    <span class="kd-cat">${esc(n.cat)}</span>
  </div>
  <h3 class="kd-title">${esc(n.title)}</h3>
  <p class="kd-en serif">${esc(n.en)}</p>
  <p class="kd-desc">${esc(n.desc)}</p>
  <ul class="kd-points">
    ${n.points.map((p) => `<li><span class="kd-bullet" aria-hidden="true">✦</span><span>${esc(p)}</span></li>`).join("")}
  </ul>
  <div class="kd-foot">
    <code class="kd-code mono">${esc(n.code)}</code>
    <a class="link-arrow" href="${n.link}">${esc(n.linkLabel)} <span aria-hidden="true">→</span></a>
  </div>`;

const tickerItems = [
  ["读仓库", "Read"],
  ["写补丁", "Edit"],
  ["跑测试", "Test"],
  ["看 Diff", "Review"],
  ["批权限", "Approve"],
  ["回退", "Rewind"],
  ["合并", "Merge"],
  ["交给你", "Ship"],
];

function tickerGroup(hidden = false) {
  return `<div class="ticker-group"${hidden ? ' aria-hidden="true"' : ""}>${tickerItems
    .map(
      ([zh, en]) =>
        `<span class="ticker-item"><span class="ticker-zh">${zh}</span><span class="ticker-en serif">${en}</span></span><span class="ticker-star" aria-hidden="true">✦</span>`,
    )
    .join("")}</div>`;
}

function trustTabs() {
  const items = [
    ["policy", "01", "策略引擎", "先判定，再动手"],
    ["approval", "02", "审批与提问", "把决定权留在你手里"],
    ["sandbox", "03", "OS 沙箱", "在边界内执行"],
    ["rewind", "04", "快照与回退", "每一步都可撤回"],
    ["worktree", "05", "隔离工作树", "并行，但不互相踩踏"],
  ];
  return items
    .map(
      ([id, num, title, sub], i) => `
      <button class="trust-tab${i === 0 ? " is-active" : ""}" type="button" role="tab" id="trust-tab-${id}" data-trust="${id}" aria-controls="demo-${id}" aria-selected="${i === 0 ? "true" : "false"}" tabindex="${i === 0 ? "0" : "-1"}">
        <span class="tt-num mono">${num}</span>
        <span class="tt-copy"><strong>${title}</strong><small>${sub}</small></span>
        <span class="tt-arrow" aria-hidden="true">→</span>
      </button>`,
    )
    .join("");
}

/* ------------------------------------------------------------------ */
/* Home body                                                           */
/* ------------------------------------------------------------------ */

export function homeBody({ codePanes }) {
  const orbitButtons = (mobile = false) =>
    ORBIT_DATA.map((n, i) => {
      const isFirst = i === 0;
      const style = mobile
        ? ""
        : ` style="left:${((n.x / 660) * 100).toFixed(2)}%;top:${((n.y / 560) * 100).toFixed(2)}%"`;
      return `<button class="orbit-node${isFirst ? " is-active" : ""}" type="button" data-node="${n.id}"${style} aria-pressed="${isFirst ? "true" : "false"}">
          <span class="on-dot" aria-hidden="true"></span>
          <span class="on-text"><span class="on-label">${esc(n.label)}</span><span class="on-sub mono">${esc(n.sub)}</span></span>
        </button>`;
    }).join("\n        ");

  const tourTabs = TOUR_DATA.map(
    (t, i) => `
        <button class="tour-tab${i === 0 ? " is-active" : ""}" type="button" role="tab" id="tour-tab-${t.id}" data-tour="${t.id}" aria-controls="tour-panel" aria-selected="${i === 0 ? "true" : "false"}" tabindex="${i === 0 ? "0" : "-1"}">
          <span class="tt-num mono">${t.num}</span>
          <span class="tt-copy"><strong>${esc(t.title)}</strong><small>${esc(t.tabSub)}</small></span>
          <span class="tt-arrow" aria-hidden="true">→</span>
        </button>`,
  ).join("");

  const tourImages = TOUR_DATA.map(
    (t, i) =>
      `<img src="${t.img}" width="1512" height="786" alt="${esc(t.alt)}" class="tour-img${i === 0 ? " is-active" : ""}" data-tour-img="${t.id}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`,
  ).join("\n          ");

  const surfaceTabs = codePanes
    .map(
      (p, i) => `
        <button class="surface-tab${i === 0 ? " is-active" : ""}" type="button" role="tab" id="surface-tab-${p.id}" data-surface="${p.id}" aria-controls="surface-pane-${p.id}" aria-selected="${i === 0 ? "true" : "false"}" tabindex="${i === 0 ? "0" : "-1"}">
          <span class="st-num mono">${String(i + 1).padStart(2, "0")}</span>
          <span class="st-text"><strong>${esc(p.tab)}</strong><small>${esc(p.sub)}</small></span>
        </button>`,
    )
    .join("");

  const surfacePanes = codePanes
    .map(
      (p, i) => `
      <div class="surface-pane${i === 0 ? " is-active" : ""}" role="tabpanel" id="surface-pane-${p.id}" aria-labelledby="surface-tab-${p.id}" data-pane="${p.id}"${i === 0 ? "" : " hidden"}>
        ${p.html}
        <div class="surface-note mono">
          <span class="sn-index">[ ${String(i + 1).padStart(2, "0")} / ${String(codePanes.length).padStart(2, "0")} ]</span>
          <p>${esc(p.note)}</p>
        </div>
      </div>`,
    )
    .join("");

  return `
<main id="main">
  <!-- ============================== HERO ============================== -->
  <section class="hero" id="top" aria-labelledby="hero-title">
    <div class="hero-grid-bg" aria-hidden="true"></div>
    <canvas class="hero-canvas" id="mote-field" aria-hidden="true"></canvas>
    <div class="container hero-inner">
      <div class="hero-copy">
        <p class="hero-meta">
          <span class="pill pill-red"><i class="pill-dot" aria-hidden="true"></i>MOTE ${SITE.moteVersion}</span>
          <span class="pill">MOTEBENCH ${SITE.benchVersion}</span>
          <span class="hero-meta-text mono">GO ${SITE.goVersion} · TERMINAL / DESKTOP / WEB</span>
        </p>
        <h1 class="hero-title" id="hero-title">
          <span class="title-line"><span class="title-inner">一粒微尘，</span><span class="title-star" aria-hidden="true">✦</span></span>
          <span class="title-line"><span class="title-inner">落成<em>整个</em>工作台。</span></span>
        </h1>
        <p class="hero-lede">Mote 是用 Go 写成的 Agent 运行时，MoteBench 是长在它上面的原生桌面工作台。同一颗内核：在终端里雷厉风行，也能把对话、Diff、终端、Git 与自动化，安静地摆进一张桌面。</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="/docs/quickstart/" data-magnetic>开始使用 <span class="btn-arrow" aria-hidden="true">→</span></a>
          <a class="btn btn-ghost" href="#workbench" data-magnetic>探索 MoteBench <span class="btn-arrow" aria-hidden="true">↓</span></a>
        </div>
        <ul class="hero-facts" aria-label="支持平台与模型">
          <li><strong>macOS</strong> arm64</li>
          <li><strong>Windows</strong> x64</li>
          <li><strong>Linux</strong> amd64</li>
          <li><strong>模型</strong> DeepSeek · OpenAI · Anthropic · 兼容端点</li>
        </ul>
      </div>

      <div class="hero-stage" id="hero-stage">
        <div class="hero-sun" aria-hidden="true"></div>
        <div class="hero-ring hero-ring-a" aria-hidden="true"></div>
        <div class="hero-ring hero-ring-b" aria-hidden="true"></div>
        <div class="hero-word serif" aria-hidden="true">mote</div>
        <span class="hero-spark hero-spark-a" aria-hidden="true">${sparkSvg()}</span>
        <span class="hero-spark hero-spark-b" aria-hidden="true">${sparkSvg()}</span>

        <figure class="hero-window" id="hero-window" aria-label="MoteBench 浅色界面预览">
          ${windowBar("MoteBench — aurora", "macOS · 2.2")}
          <img src="/assets/shots/changes.webp" width="1512" height="786" alt="MoteBench 浅色界面：对话与审批卡片、Git 文件列表和逐行 Diff 并列展示" fetchpriority="high" decoding="async">
        </figure>

        <div class="float-card float-terminal" aria-hidden="true">
          <div class="ft-top mono"><span class="ft-dot"></span><span>mote — zsh</span><span class="ft-top-right">auto</span></div>
          <div class="ft-body mono">
            <p><span class="prompt">›</span> 修复 refresh 测试的竞态，补上回归测试</p>
            <p class="dim"><span class="ok">✓</span> 读取 tests/auth.test.ts <span class="dur">12ms</span></p>
            <p class="dim"><span class="ok">✓</span> 应用补丁 src/lib/refresh.ts <span class="add">+18</span> <span class="del">−4</span></p>
            <p><span class="ok">✓</span> pnpm test <span class="ok">18 passed</span></p>
          </div>
        </div>

        <div class="float-card float-badge" aria-hidden="true">
          <span class="fb-kicker mono">SESSION · s1</span>
          <strong class="fb-num serif">3<span>/5</span></strong>
          <span class="fb-label">计划推进中</span>
          <span class="fb-bar"><i></i></span>
        </div>
      </div>

      <div class="hero-foot">
        <a href="#kernel" class="scroll-cue mono"><span class="scroll-dot" aria-hidden="true"></span> SCROLL · 向下看看内核</a>
        <div class="hero-foot-index mono" aria-hidden="true">
          <span>01 内核</span><span>02 工作台</span><span>03 边界</span><span>04 入口</span>
        </div>
      </div>
    </div>
  </section>

  <!-- ============================== TICKER ============================== -->
  <div class="marquee" aria-hidden="true">
    <div class="ticker">
      <div class="ticker-track">
        ${tickerGroup(false)}
        ${tickerGroup(true)}
      </div>
    </div>
  </div>

  <!-- ============================== KERNEL ============================== -->
  <section class="section kernel" id="kernel" aria-labelledby="kernel-title">
    <div class="container">
      <header class="section-head">
        <span class="kicker">01 / 内核 <em>THE KERNEL</em></span>
        <h2 id="kernel-title" data-reveal>一粒微尘里，<br>藏着整套<em class="serif">执行循环。</em></h2>
        <div class="section-side" data-reveal>
          <p>Mote 是一枚 Go 运行时。模型、工具、权限、沙箱、会话与回退都在同一个循环里发生——用终端、桌面还是 API 进来，都只是换了一扇门。</p>
          <a class="link-arrow" href="/docs/architecture/">深入架构 <span aria-hidden="true">→</span></a>
        </div>
      </header>

      <div class="kernel-stage">
        <div class="orbit-panel" data-reveal>
          <div class="orbit-map" id="orbit-map">
            <svg class="orbit-svg" viewBox="0 0 660 560" aria-hidden="true">
              <g class="orbit-rings">
                <ellipse cx="330" cy="280" rx="132" ry="88" transform="rotate(-12 330 280)"/>
                <ellipse cx="330" cy="280" rx="234" ry="160" transform="rotate(-12 330 280)"/>
                <ellipse class="is-dash" cx="330" cy="280" rx="312" ry="234" transform="rotate(-12 330 280)"/>
                <ellipse class="is-dash" cx="330" cy="280" rx="60" ry="40" transform="rotate(-12 330 280)"/>
              </g>
              <g class="orbit-ticks">
                <circle cx="92" cy="230" r="3"/><circle cx="212" cy="446" r="3.5" class="red"/><circle cx="498" cy="410" r="2.5"/><circle cx="562" cy="176" r="3" class="red"/><circle cx="392" cy="72" r="2.5"/><circle cx="188" cy="120" r="2.5" class="red"/>
              </g>
              <g class="orbit-links">
                ${ORBIT_DATA.map(
                  (n) =>
                    `<line data-line="${n.id}" x1="330" y1="280" x2="${n.x}" y2="${n.y}"/>`,
                ).join("\n                ")}
              </g>
            </svg>
            <div class="orbit-core">
              <span class="oc-sun" aria-hidden="true"></span>
              <span class="oc-star" aria-hidden="true">${sparkSvg()}</span>
              <span class="oc-label mono">MOTE<br>RUNTIME</span>
            </div>
            ${orbitButtons(false)}
          </div>

          <div class="orbit-mobile" aria-label="接入内核的方式">
            <div class="orbit-mobile-core" aria-hidden="true"><span class="oc-sun"></span><span class="oc-star">${sparkSvg()}</span><span class="oc-label mono">MOTE<br>RUNTIME</span></div>
            <div class="orbit-mobile-list">
              ${orbitButtons(true)}
            </div>
          </div>
          <p class="orbit-hint mono"><span class="hint-pulse" aria-hidden="true"></span>点击节点 / 看它如何接入同一颗内核</p>
        </div>

        <aside class="kernel-detail" id="kernel-detail" aria-live="polite">
          ${orbitDetail(ORBIT_DATA[0])}
        </aside>
      </div>

      <div class="figures" data-reveal>
        <div class="figure">
          <span class="figure-num serif">01</span>
          <div class="figure-copy"><strong>单二进制</strong><p>循环、工具与插件运行时都在一个可执行文件里，MoeJS 纯 Go、无 CGO。</p></div>
        </div>
        <div class="figure">
          <span class="figure-num serif">04</span>
          <div class="figure-copy"><strong>模型适配</strong><p>DeepSeek、OpenAI、Anthropic 与任意 OpenAI 兼容端点，按 profile 切换。</p></div>
        </div>
        <div class="figure">
          <span class="figure-num serif">∞</span>
          <div class="figure-copy"><strong>同一会话</strong><p>桌面、终端、编辑器与 HTTP 客户端共享引擎、权限与会话存储。</p></div>
        </div>
        <div class="figure">
          <span class="figure-num serif">0</span>
          <div class="figure-copy"><strong>Node 运行时</strong><p>MoteBench 运行时不依赖 Node.js；构建前端时才需要 Node 20+。</p></div>
        </div>
      </div>
    </div>
    <script type="application/json" id="orbit-data">${JSON.stringify(ORBIT_DATA)}</script>
  </section>

  <!-- ============================== WORKBENCH ============================== -->
  <section class="section section--white workbench" id="workbench" aria-labelledby="workbench-title">
    <div class="container">
      <header class="section-head">
        <span class="kicker">02 / 工作台 <em>MOTEBENCH</em></span>
        <h2 id="workbench-title" data-reveal>一块屏幕，<br>接管从想法到<em class="serif">合并</em>的距离。</h2>
        <div class="section-side" data-reveal>
          <p>以 Mote 为内核，MyGo 提供原生窗口，React 19 承载界面。不是把网页塞进壳里：工作区、会话桥、Git、PTY、检查点与定时调度，都由 Go 宿主直接托底。</p>
          <a class="link-arrow" href="/docs/desktop/">MoteBench 完整指南 <span aria-hidden="true">→</span></a>
        </div>
      </header>

      <div class="tour" data-tour-root>
        <div class="tour-tabs" role="tablist" aria-label="MoteBench 功能导览" aria-orientation="vertical">
          ${tourTabs}
        </div>
        <div class="tour-stage">
          <figure class="tour-window" id="tour-panel" role="tabpanel" aria-labelledby="tour-tab-chat" aria-live="polite" tabindex="0">
            <div class="window-bar">
              <span class="window-lights" aria-hidden="true"><i></i><i></i><i></i></span>
              <span class="window-title" data-tour-title>${esc(TOUR_DATA[0].windowTitle)}</span>
              <span class="window-meta mono" data-tour-count>[ 01 / 05 ]</span>
            </div>
            <div class="tour-screen">
          ${tourImages}
            </div>
          </figure>
          <div class="tour-caption" aria-live="polite">
            <span class="tour-caption-index mono" data-tour-index>[ 01 / 05 ]</span>
            <p class="tour-caption-text" data-tour-caption>${esc(TOUR_DATA[0].caption)}</p>
            <div class="tour-chips" data-tour-chips>
              ${TOUR_DATA[0].chips.map((c) => `<span class="chip mono">${esc(c)}</span>`).join("")}
            </div>
          </div>
        </div>
      </div>

      <div class="wb-specs" data-reveal>
        <div class="wb-spec">
          <span class="wb-spec-label mono">NATIVE HOST / 原生宿主</span>
          <strong>Go 宿主直连系统</strong>
          <p>窗口、工作区监听、Git、PTY 终端、SQLite 检查点与托盘调度都在 Go 层完成；WebView 只负责呈现，不持有任何模型密钥。</p>
        </div>
        <div class="wb-spec">
          <span class="wb-spec-label mono">BUNDLED KERNEL / 内置内核</span>
          <strong>开机即用的 Mote Runtime</strong>
          <p>安装包内置 Mote 二进制，首次启动自动解压；每个工作区独立拉起仅监听 127.0.0.1 的 serve 进程，退出时优雅关闭。</p>
        </div>
        <div class="wb-spec">
          <span class="wb-spec-label mono">SINGLE CONFIG / 同一份配置</span>
          <strong>与 CLI 共享一切</strong>
          <p>Providers、API Key、规则、技能与 MCP 都写回 ~/.config/mote；在桌面里配好，回到终端直接继续。</p>
        </div>
      </div>

      <div class="bento">
        <article class="bento-card bento-palette" data-reveal>
          <div class="bento-copy">
            <span class="bento-tag mono">⌘K / COMMAND PALETTE</span>
            <h3>所有东西，<br>都在指尖。</h3>
            <p>命令、会话、文件名与正文一次检索，全键盘操作，不用找。</p>
          </div>
          <div class="mini-palette" aria-hidden="true">
            <div class="mp-input"><span class="mp-search">⌕</span><span class="mp-query">切换</span><i class="mp-caret"></i><kbd>ESC</kbd></div>
            <div class="mp-group mono">命令</div>
            <div class="mp-row is-on"><span class="mp-ico">＋</span><span class="mp-text"><b>新建任务</b><small>在当前工作区开始一段新对话</small></span><kbd>⌘N</kbd></div>
            <div class="mp-row"><span class="mp-ico">›_</span><span class="mp-text"><b>切换终端</b><small>显示或隐藏集成终端</small></span><kbd>⌘J</kbd></div>
            <div class="mp-row"><span class="mp-ico">◇</span><span class="mp-text"><b>权限与沙箱</b><small>审批模式、允许 / 拒绝规则与环境</small></span><kbd>⌘,</kbd></div>
            <div class="mp-foot mono"><span>↑↓ 导航</span><span>↵ 选择</span><span>ESC 关闭</span></div>
          </div>
        </article>

        <article class="bento-card bento-diff" data-reveal>
          <div class="bento-copy">
            <span class="bento-tag mono">HUNK / 逐块暂存</span>
            <h3>逐 Hunk，体面地提交。</h3>
            <p>文件级 Stage / Unstage，代码块级暂存或丢弃；每次提交都经过你的眼睛。</p>
          </div>
          <div class="mini-diff" data-mini-diff>
            <div class="md-head"><span class="mono">src/lib/fuzzy.ts</span><span class="md-stat mono"><i>+20</i><em>−0</em></span></div>
            <div class="md-hunk"><span class="mono">@@ −0,0 +1,6 @@</span><button class="md-stage mono" type="button" data-stage-hunk>暂存此块</button></div>
            <pre class="mono"><span class="md-add">+ export interface Match {</span>
<span class="md-add">+   score: number;</span>
<span class="md-add">+   positions: number[];</span>
<span class="md-add">+ }</span></pre>
          </div>
        </article>

        <article class="bento-card bento-worktree" data-reveal>
          <div class="bento-copy">
            <span class="bento-tag mono">WORKTREE / 互不打扰</span>
            <h3>各干各的，<br>再一起合流。</h3>
            <p>一句话从最新提交切出 mote/&lt;slug&gt; 分支与工作树，任务之间互不踩踏。</p>
          </div>
          <div class="wt-art" aria-hidden="true">
            <svg viewBox="0 0 300 150">
              <path class="wa-line" d="M18 40 H282"/>
              <path class="wa-branch" d="M118 40 C150 40 138 104 170 104 H282"/>
              <path class="wa-merge" d="M246 104 C268 104 262 40 282 40"/>
              <circle class="wa-node" cx="48" cy="40" r="5"/>
              <circle class="wa-node" cx="118" cy="40" r="5"/>
              <circle class="wa-node wa-node-red" cx="196" cy="104" r="6"/>
              <circle class="wa-node wa-node-red" cx="246" cy="104" r="6"/>
              <circle class="wa-node" cx="282" cy="40" r="5"/>
              <text x="18" y="26" class="wa-label">main</text>
              <text x="176" y="132" class="wa-label wa-label-red">mote/palette</text>
            </svg>
          </div>
        </article>

        <article class="bento-card bento-cron" data-reveal>
          <div class="bento-copy">
            <span class="bento-tag mono">AUTOMATIONS / 定时任务</span>
            <h3>关掉窗口，<br>它还在跑。</h3>
            <p>Cron 表达式实时校验下次运行时间，支持复用会话、指定模型，并在关窗后驻留托盘继续调度。</p>
          </div>
          <div class="mini-cron" aria-hidden="true">
            <div class="mc-time serif">09:00</div>
            <div class="mc-side">
              <span class="mc-cron mono">0 9 * * 1–5</span>
              <span class="mc-name">每周依赖巡检</span>
              <span class="mc-status mono"><i></i>已启用 · 下次 明天 09:00</span>
            </div>
            <span class="mc-switch" aria-hidden="true"><i></i></span>
          </div>
        </article>

        <article class="bento-card bento-accent" data-reveal>
          <div class="bento-copy">
            <span class="bento-tag mono">ACCENTS / 五套强调色</span>
            <h3>你的桌面，<br>你的那一点红。</h3>
            <p>默认「招行红 + 白」，可即时切换宝石蓝、翡翠绿、琥珀橙与玫瑰粉；界面语言始终克制。</p>
          </div>
          <div class="accent-demo" data-accent-demo style="--demo-accent:#c7000b">
            <div class="ad-swatches" role="group" aria-label="切换强调色预览">
              <button class="ad-swatch is-active" type="button" data-accent-color="#c7000b" data-accent-name="招行红" aria-label="招行红" style="--sw:#c7000b"></button>
              <button class="ad-swatch" type="button" data-accent-color="#2563d9" data-accent-name="宝石蓝" aria-label="宝石蓝" style="--sw:#2563d9"></button>
              <button class="ad-swatch" type="button" data-accent-color="#157a52" data-accent-name="翡翠绿" aria-label="翡翠绿" style="--sw:#157a52"></button>
              <button class="ad-swatch" type="button" data-accent-color="#a8650a" data-accent-name="琥珀橙" aria-label="琥珀橙" style="--sw:#a8650a"></button>
              <button class="ad-swatch" type="button" data-accent-color="#b83b7a" data-accent-name="玫瑰粉" aria-label="玫瑰粉" style="--sw:#b83b7a"></button>
            </div>
            <div class="ad-preview" aria-hidden="true">
              <div class="adp-rail"><i></i><i></i><i></i><i></i></div>
              <div class="adp-main">
                <div class="adp-line adp-title">把设置页拆成独立面板</div>
                <div class="adp-bubble"><i></i><i></i></div>
                <div class="adp-bubble adp-bubble-short"><i></i></div>
                <div class="adp-diff"><span></span><span></span></div>
                <div class="adp-btn">允许一次</div>
              </div>
            </div>
            <span class="ad-name mono" data-accent-name-label>招行红 · CMB RED</span>
          </div>
        </article>

        <article class="bento-card bento-keys" data-reveal>
          <div class="bento-copy">
            <span class="bento-tag mono">SHORTCUTS / 肌肉记忆</span>
            <h3>指尖，比鼠标快。</h3>
            <p>从命令面板到工具面板，每一步都有快捷键；macOS 用 ⌘，Windows 用 Ctrl。</p>
          </div>
          <div class="keys-grid" aria-hidden="true">
            <div class="key-row"><span>命令面板</span><kbd>⌘</kbd><kbd>K</kbd></div>
            <div class="key-row"><span>新建任务</span><kbd>⌘</kbd><kbd>N</kbd></div>
            <div class="key-row"><span>集成终端</span><kbd>⌘</kbd><kbd>J</kbd></div>
            <div class="key-row"><span>变更面板</span><kbd>⌘</kbd><kbd>⇧</kbd><kbd>G</kbd></div>
            <div class="key-row"><span>文件面板</span><kbd>⌘</kbd><kbd>⇧</kbd><kbd>F</kbd></div>
            <div class="key-row"><span>切换工具面板</span><kbd>⌘</kbd><kbd>⇧</kbd><kbd>E</kbd></div>
          </div>
        </article>
      </div>
    </div>
    <script type="application/json" id="tour-data">${JSON.stringify(TOUR_DATA)}</script>
  </section>

  <!-- ============================== TRUST ============================== -->
  <section class="section trust" id="trust" aria-labelledby="trust-title">
    <div class="trust-sun" aria-hidden="true"></div>
    <div class="container">
      <header class="section-head">
        <span class="kicker">03 / 边界 <em>AUTONOMY, WITH A BRAKE</em></span>
        <h2 id="trust-title" data-reveal>放手，<br>但<em class="serif">不失控。</em></h2>
        <div class="section-side" data-reveal>
          <p>让 Agent 自主工作和让它不闯祸，不该是二选一。Mote 把权限判断、人工审批、OS 沙箱、不可信输出隔离与文件快照回退，焊进每一次工具调用。</p>
          <a class="link-arrow" href="/docs/configuration/">配置、信任与沙箱 <span aria-hidden="true">→</span></a>
        </div>
      </header>

      <div class="trust-deck" data-trust-root>
        <div class="trust-tabs" role="tablist" aria-label="安全边界" aria-orientation="vertical">
          ${trustTabs()}
        </div>
        <div class="trust-panels">
          <!-- 01 policy -->
          <div class="trust-panel is-active" role="tabpanel" id="demo-policy" aria-labelledby="trust-tab-policy" data-trust-panel="policy">
            <div class="demo demo-policy" data-demo="policy">
              <div class="demo-bar"><span class="mono">POLICY ENGINE · 示例规则</span><span class="badge">优先级 deny › ask › allow</span></div>
              <p class="demo-lead">规则匹配 <code>tool</code> 或 <code>tool(pattern)</code>：命令按完整命令做 glob，文件按绝对路径或工作区相对路径匹配。</p>
              <div class="policy-probe">
                <div class="probe-cmds" role="group" aria-label="试试这些示例命令">
                  <span class="probe-label mono">试一条命令</span>
                  <button class="probe-cmd is-active" type="button" data-probe="allow">git status</button>
                  <button class="probe-cmd" type="button" data-probe="deny">git push --force origin main</button>
                  <button class="probe-cmd" type="button" data-probe="ask">cat ~/.ssh/id_rsa</button>
                </div>
                <div class="rule-list">
                  <div class="rule rule-deny" data-rule="deny"><span class="rule-tag mono">deny</span><code>run_command(git push --force*)</code><span class="rule-verdict">拦截</span></div>
                  <div class="rule rule-ask" data-rule="ask"><span class="rule-tag mono">ask</span><code>run_command(cat ~/.ssh/*)</code><span class="rule-verdict">询问</span></div>
                  <div class="rule rule-allow is-hit" data-rule="allow"><span class="rule-tag mono">allow</span><code>run_command(git status)</code><span class="rule-verdict">放行</span></div>
                </div>
                <div class="probe-result mono" data-probe-result aria-live="polite"><span class="pr-dot"></span>决策：<b>allow</b> · 直接放行，写入审计</div>
              </div>
              <p class="demo-note">敏感文件、凭据访问、破坏性命令与消费不可信输出后的执行，即使在 yolo 模式下也会重新要求审批；示例只展示规则优先级，实际以你的 config.json 为准。</p>
            </div>
          </div>

          <!-- 02 approval -->
          <div class="trust-panel" role="tabpanel" id="demo-approval" aria-labelledby="trust-tab-approval" data-trust-panel="approval" hidden>
            <div class="demo demo-approval" data-demo="approval">
              <div class="demo-bar"><span class="mono">APPROVAL REQUIRED</span><span class="badge badge-warn">write_file · 写入</span></div>
              <div class="approval-card">
                <div class="approval-head">
                  <span class="approval-ico" aria-hidden="true">!</span>
                  <div><strong>允许 write_file 写入 <code>.mote/schedules.json</code>？</strong><p>目标不在可编辑源集内，当前策略要求由你确认这次写入。</p></div>
                </div>
                <pre class="approval-diff mono"><span class="d">--- a/.mote/schedules.json</span>
<span class="d">+++ b/.mote/schedules.json</span>
<span class="h">@@ -0,0 +1,6 @@</span>
<span class="add">+ {</span>
<span class="add">+   "palette": {</span>
<span class="add">+     "recencyWeight": 0.35,</span>
<span class="add">+     "maxResults": 24</span>
<span class="add">+   }</span>
<span class="add">+ }</span></pre>
                <div class="approval-actions">
                  <button class="chip-btn chip-deny" type="button" data-approval="deny">拒绝</button>
                  <span class="approval-spacer"></span>
                  <button class="chip-btn" type="button" data-approval="always">本会话始终允许</button>
                  <button class="chip-btn chip-red" type="button" data-approval="allow">允许一次</button>
                </div>
                <div class="approval-result mono is-idle" data-approval-result aria-live="polite"><span class="ar-dot"></span><span data-approval-text>等待你的决定</span></div>
              </div>
              <p class="demo-note">需要澄清时，Agent 会发出结构化提问卡片：单选、多选、自定义输入，多个问题一次问清。持续授权只匹配相同工具与参数。</p>
            </div>
          </div>

          <!-- 03 sandbox -->
          <div class="trust-panel" role="tabpanel" id="demo-sandbox" aria-labelledby="trust-tab-sandbox" data-trust-panel="sandbox" hidden>
            <div class="demo demo-sandbox">
              <div class="demo-bar"><span class="mono">SANDBOX · 执行环境</span><span class="badge">默认 workspace-write · require</span></div>
              <div class="sandbox-layers">
                <div class="sandbox-layer">
                  <span class="sl-idx mono">01</span>
                  <div class="sl-copy"><strong>策略与审批</strong><p>工具风险分为 read / write / exec；deny、ask、allow 规则与受保护路径在工具执行前判定。</p></div>
                  <span class="sl-tag mono">始终生效</span>
                </div>
                <div class="sandbox-layer is-key">
                  <span class="sl-idx mono">02</span>
                  <div class="sl-copy"><strong>OS 子进程沙箱</strong><p>Shell、Git、浏览器与 stdio MCP 共用执行层；默认要求后端可用，否则拒绝受保护命令。</p>
                    <div class="os-pills mono"><span>macOS · Seatbelt</span><span>Linux · bubblewrap + prlimit</span><span class="is-off">Windows · 应用层策略</span></div>
                  </div>
                  <span class="sl-tag mono">workspace-write</span>
                </div>
                <div class="sandbox-layer">
                  <span class="sl-idx mono">03</span>
                  <div class="sl-copy"><strong>出口与污点</strong><p><code>web.allowed_domains</code> / <code>denied_domains</code> 限制外部主机；网页、MCP、插件与脚本输出进入轮次后，后续执行与外部调用重新审批。</p></div>
                  <span class="sl-tag mono">按配置</span>
                </div>
              </div>
              <p class="demo-note">原生 Windows 不提供 OS 沙箱，也不计划实现；需要内核级隔离时请使用 WSL2 或容器。<code>no_network=true</code> 在 Windows 上会被拒绝。</p>
            </div>
          </div>

          <!-- 04 rewind -->
          <div class="trust-panel" role="tabpanel" id="demo-rewind" aria-labelledby="trust-tab-rewind" data-trust-panel="rewind" hidden>
            <div class="demo demo-rewind">
              <div class="demo-bar"><span class="mono">SESSION SNAPSHOT · 回退预检</span><span class="badge">单个文件版本 ≤ 8 MiB</span></div>
              <div class="rewind-files" data-rewind>
                <div class="rw-file" data-file><span class="rw-ico mono">TS</span><div class="rw-copy"><strong>src/lib/fuzzy.ts</strong><small>新建 · +20 −0</small></div><span class="rw-state mono">已修改</span></div>
                <div class="rw-file" data-file><span class="rw-ico mono">TSX</span><div class="rw-copy"><strong>src/components/CommandPalette.tsx</strong><small>更新 · +34 −8</small></div><span class="rw-state mono">已修改</span></div>
                <div class="rw-file" data-file><span class="rw-ico mono">TSX</span><div class="rw-copy"><strong>src/App.tsx</strong><small>更新 · +21 −3</small></div><span class="rw-state mono">已修改</span></div>
              </div>
              <div class="rewind-actions">
                <button class="chip-btn chip-red" type="button" data-rewind-btn>回退到这条消息</button>
                <span class="mono rewind-hint" data-rewind-hint>先核对快照与内容摘要，再恢复文件</span>
              </div>
              <p class="demo-note">并发修改会阻止覆盖，文件全部恢复后才移动会话分支。Shell、上传与外部 MCP 的副作用不在回退范围内。</p>
            </div>
          </div>

          <!-- 05 worktree -->
          <div class="trust-panel" role="tabpanel" id="demo-worktree" aria-labelledby="trust-tab-worktree" data-trust-panel="worktree" hidden>
            <div class="demo demo-worktree">
              <div class="demo-bar"><span class="mono">WORKTREE · 后台子代理</span><span class="badge">从 HEAD 创建 detached worktree</span></div>
              <div class="wt-stage" data-worktree>
                <svg class="wt-graph" viewBox="0 0 420 170" aria-hidden="true">
                  <path class="wtg-main" d="M24 52 H396"/>
                  <path class="wtg-branch" d="M132 52 C174 52 158 120 198 120 H340"/>
                  <path class="wtg-merge" d="M340 120 C386 120 364 52 396 52"/>
                  <circle class="wtg-node" cx="66" cy="52" r="6"/>
                  <circle class="wtg-node" cx="132" cy="52" r="6"/>
                  <circle class="wtg-node wtg-node-red" cx="236" cy="120" r="7"/>
                  <circle class="wtg-node wtg-node-red" cx="340" cy="120" r="7"/>
                  <circle class="wtg-node wtg-node-end" cx="396" cy="52" r="6"/>
                  <text x="24" y="34" class="wtg-label">main</text>
                  <text x="200" y="150" class="wtg-label wtg-label-red">mote/palette · detached</text>
                </svg>
                <div class="wt-side">
                  <div class="wt-stat"><span class="mono">agent_changes</span><strong>+34 −8 · 3 files</strong></div>
                  <button class="chip-btn chip-red" type="button" data-merge-btn>审查摘要并合并</button>
                  <span class="mono wt-result" data-wt-result aria-live="polite">主工作区未被触碰 · 冲突则整批拒绝</span>
                </div>
              </div>
              <p class="demo-note">合并需传入预览返回的同一摘要；合并结果进入父会话的回退记录，不自动提交。独立工作树不能用于分隔互不信任的租户。</p>
            </div>
          </div>
        </div>
      </div>

      <div class="trust-notes" data-reveal>
        <div class="trust-note"><span class="tn-num mono">A</span><strong>敏感操作永远要确认</strong><p>写 .env / 凭据 / .git、访问凭据的命令，在包括 yolo 在内的所有模式下都需要审批，且不会被会话内持续授权绕过。</p></div>
        <div class="trust-note"><span class="tn-num mono">B</span><strong>不可信内容带污点</strong><p>网页抓取、搜索、浏览器、MCP、插件与技能资源输出进入当前轮次后，后续执行与外部访问重新走审批。</p></div>
        <div class="trust-note"><span class="tn-num mono">C</span><strong>每个决定都有记录</strong><p>审批决定、权限判断、内部工具调用与宿主操作写入本地审计记录，可用 mote audit 或 API 查询。</p></div>
      </div>
    </div>
  </section>

  <!-- ============================== SURFACES ============================== -->
  <section class="section section--white surfaces" id="surfaces" aria-labelledby="surfaces-title">
    <div class="container">
      <header class="section-head">
        <span class="kicker">04 / 入口 <em>EVERY DOOR, ONE ENGINE</em></span>
        <h2 id="surfaces-title" data-reveal>从你的终端，<br>到你正在造的<em class="serif">产品。</em></h2>
        <div class="section-side" data-reveal>
          <p>不想换编辑器，就用 ACP；想把 Agent 藏进自己的服务，就调 HTTP 或 SDK。入口不同，落到的是同一套会话引擎、工具与审批。</p>
          <a class="link-arrow" href="/docs/sdk/">查看全部接入方式 <span aria-hidden="true">→</span></a>
        </div>
      </header>

      <div class="surfaces-root" data-surfaces-root>
        <div class="surface-tabs" role="tablist" aria-label="接入形态">
          ${surfaceTabs}
        </div>
        <div class="surface-panes">
          ${surfacePanes}
        </div>
      </div>
    </div>
  </section>

  <!-- ============================== CTA ============================== -->
  <section class="cta" id="start" aria-labelledby="cta-title">
    <div class="cta-sun" aria-hidden="true"></div>
    <div class="cta-orbit cta-orbit-a" aria-hidden="true"></div>
    <div class="cta-orbit cta-orbit-b" aria-hidden="true"></div>
    <div class="container cta-inner">
      <span class="kicker">05 / 开始 <em>START HERE</em></span>
      <h2 id="cta-title" data-reveal>让下一件事，<br>从一粒<span class="serif">微尘</span>开始。</h2>
      <p class="cta-lede" data-reveal>读文档，挑一个入口；或者直接翻开源码，看一颗 Agent 内核如何运转。</p>
      <div class="cta-actions" data-reveal>
        <a class="btn btn-primary" href="/docs/quickstart/" data-magnetic>阅读快速开始 <span class="btn-arrow" aria-hidden="true">→</span></a>
        <a class="btn btn-ghost" href="/source/" data-magnetic>查看 Source <span class="btn-arrow" aria-hidden="true">↗</span></a>
      </div>
      <div class="cta-command" data-reveal>
        <span class="cta-command-prompt mono" aria-hidden="true">$</span>
        <code class="mono">go build -o bin/mote ./cmd/mote</code>
        <button class="copy-code mono" type="button" data-copy-cmd aria-label="复制构建命令"><span>复制</span></button>
      </div>
      <p class="cta-meta mono">MOTE ${SITE.moteVersion} · GO ${SITE.goVersion} · MACOS ARM64 / LINUX AMD64 / WINDOWS AMD64 · <a href="${SITE.releases}" target="_blank" rel="noreferrer">GITHUB RELEASES <span aria-hidden="true">↗</span></a></p>
    </div>
  </section>
</main>`;
}
