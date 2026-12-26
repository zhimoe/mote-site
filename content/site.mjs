// Shared site metadata. Imported by build scripts and templates.

// A Git tag can precede the downloadable release. Track the two separately.
const moteVersion = "2.4.2";
const downloadVersion = moteVersion;
const benchVersion = moteVersion;
export const SITE = {
  name: "Mote",
  title: "Mote · 从终端到工作台",
  domain: "mote.zhi.moe",
  url: "https://mote.zhi.moe",
  description:
    "Mote 是用 Go 编写的 Agent 运行时。通过终端、MoteBench 桌面工作台、编辑器和 SDK 使用同一套工具、审批与会话机制。",
  moteVersion,
  downloadVersion,
  sourceTag: `https://github.com/zhimoe/mote/tree/v${moteVersion}`,
  benchVersion,
  goVersion: "1.27",
  github: "https://github.com/zhimoe/mote",
  releases: "https://github.com/zhimoe/mote/releases",
  latestRelease: `https://github.com/zhimoe/mote/releases/tag/v${downloadVersion}`,
  benchReleases: "https://github.com/zhimoe/mote-bench/releases",
  latestBenchRelease: `https://github.com/zhimoe/mote-bench/releases/tag/v${benchVersion}`,
};

export const NAV = [
  { id: "home", href: "/", label: "首页", index: "01" },
  { id: "docs", href: "/docs/", label: "文档", index: "02" },
  { id: "source", href: "/source/", label: "源码", index: "03" },
];

export const DOC_GROUPS = [
  {
    label: "开始",
    en: "START",
    items: [
      { slug: "", href: "/docs/", title: "文档首页" },
      { slug: "quickstart", href: "/docs/quickstart/", title: "快速开始" },
    ],
  },
  {
    label: "桌面工作台",
    en: "MOTEBENCH",
    items: [{ slug: "desktop", href: "/docs/desktop/", title: "MoteBench 指南" }],
  },
  {
    label: "使用 Mote",
    en: "MOTE",
    items: [
      { slug: "tui", href: "/docs/tui/", title: "终端 TUI" },
      { slug: "cli", href: "/docs/cli/", title: "命令行与脚本" },
      { slug: "agents", href: "/docs/agents/", title: "子代理与工作树" },
      { slug: "extensions", href: "/docs/extensions/", title: "扩展：Skills · MCP · 插件" },
    ],
  },
  {
    label: "接入与部署",
    en: "BUILD & SHIP",
    items: [
      { slug: "web-api", href: "/docs/web-api/", title: "Web Terminal 与 HTTP API" },
      { slug: "sdk", href: "/docs/sdk/", title: "Go、Python 与 TypeScript SDK" },
      { slug: "gateway", href: "/docs/gateway/", title: "多租户网关" },
      { slug: "configuration", href: "/docs/configuration/", title: "配置、信任与沙箱" },
      { slug: "architecture", href: "/docs/architecture/", title: "架构与安全" },
    ],
  },
  {
    label: "参考",
    en: "REFERENCE",
    items: [{ slug: "faq", href: "/docs/faq/", title: "常见问题" }],
  },
];

export const DOC_ORDER = DOC_GROUPS.flatMap((g) => g.items.map((i) => i.slug)).filter(Boolean);
