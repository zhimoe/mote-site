// Build the self-hosted, subsetted WOFF2 fonts into public/assets/fonts.
// Usage: node scripts/build-fonts.mjs   (run a site build first so dist/ exists)
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const OUT = path.join(ROOT, "public", "assets", "fonts");
const CACHE = path.join(os.tmpdir(), "mote-fonts");

const SOURCES = {
  "InstrumentSerif-Regular.ttf":
    "https://raw.githubusercontent.com/google/fonts/main/ofl/instrumentserif/InstrumentSerif-Regular.ttf",
  "InstrumentSerif-Italic.ttf":
    "https://raw.githubusercontent.com/google/fonts/main/ofl/instrumentserif/InstrumentSerif-Italic.ttf",
  "InstrumentSans[wdth,wght].ttf":
    "https://raw.githubusercontent.com/google/fonts/main/ofl/instrumentsans/InstrumentSans%5Bwdth%2Cwght%5D.ttf",
  "JetBrainsMono[wght].ttf":
    "https://raw.githubusercontent.com/google/fonts/main/ofl/jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf",
  "NotoSerifSC[wght].ttf":
    "https://raw.githubusercontent.com/google/fonts/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf",
};

const LATIN =
  "U+0020-007E,U+00A0-00FF,U+2010-2027,U+2030-205E,U+2190-2193,U+2212,U+221E";
const MONO =
  "U+0020-007E,U+00A0-00FF,U+2000-206F,U+2190-21FF,U+2300-23FF,U+25A0-25FF,U+2700-27BF";

function ensureSources() {
  fs.mkdirSync(CACHE, { recursive: true });
  for (const [name, url] of Object.entries(SOURCES)) {
    const dest = path.join(CACHE, name);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) continue;
    console.log(`Downloading ${name}…`);
    execFileSync("curl", ["-sL", "--fail", "-m", "180", url, "-o", dest], { stdio: "inherit" });
  }
}

function listHtml(dir) {
  let out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out = out.concat(listHtml(p));
    else if (ent.name.endsWith(".html")) out.push(p);
  }
  return out;
}

function stripTags(s) {
  return s
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

function collectDisplayChars() {
  const htmlFiles = listHtml(DIST);
  const chunks = [];
  const patterns = [
    /<title[^>]*>([\s\S]*?)<\/title>/g,
    /<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/g,
    /<strong[^>]*>([\s\S]*?)<\/strong>/g,
    /<em[^>]*>([\s\S]*?)<\/em>/g,
    /<span class="ticker-zh[^"]*">([\s\S]*?)<\/span>/g,
    /<p class="footer-tagline[^"]*">([\s\S]*?)<\/p>/g,
    /<summary[^>]*>([\s\S]*?)<\/summary>/g,
    /<span class="figure-num[^"]*">([\s\S]*?)<\/span>/g,
    /<span class="ticker-en[^"]*">([\s\S]*?)<\/span>/g,
    /<p class="rc-sub[^"]*">([\s\S]*?)<\/p>/g,
    /<b>([\s\S]*?)<\/b>/g,
  ];
  for (const file of htmlFiles) {
    let html = fs.readFileSync(file, "utf8");
    html = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<pre[\s\S]*?<\/pre>/gi, " ")
      .replace(/<code[\s\S]*?<\/code>/gi, " ")
      .replace(/<svg[\s\S]*?<\/svg>/gi, " ");
    for (const re of patterns) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(html))) chunks.push(stripTags(m[1]));
    }
  }
  // Characters that only appear in CSS/JS driven states or decorative copy.
  chunks.push("执行循环整个工作台落成一粒微尘隐藏演示重置已恢复已暂存合并撤销拒绝允许一次会话始终等待你的决定策略拦截询问放行直接写入审计失败冲突整批目标消息关闭窗口它还在跑关掉");

  const set = new Set();
  for (const chunk of chunks) {
    for (const ch of chunk) {
      const code = ch.codePointAt(0);
      if (
        (code >= 0x2e80 && code <= 0x9fff) ||
        (code >= 0x3000 && code <= 0x303f) ||
        (code >= 0xff00 && code <= 0xffef) ||
        (code >= 0x2000 && code <= 0x206f && ch !== " " && ch !== " ")
      ) {
        set.add(ch);
      }
    }
  }
  return [...set].sort().join("");
}

function subset(input, output, args) {
  execFileSync(
    "pyftsubset",
    [input, "--output-file=" + output, "--flavor=woff2", "--layout-features=*", ...args],
    { stdio: ["ignore", "ignore", "inherit"] },
  );
}

function main() {
  fs.mkdirSync(OUT, { recursive: true });
  ensureSources();
  const p = (name) => path.join(CACHE, name);

  console.log("Subsetting Latin fonts…");
  subset(p("InstrumentSerif-Regular.ttf"), path.join(OUT, "instrument-serif-regular.woff2"), [
    `--unicodes=${LATIN}`,
  ]);
  subset(p("InstrumentSerif-Italic.ttf"), path.join(OUT, "instrument-serif-italic.woff2"), [
    `--unicodes=${LATIN}`,
  ]);
  subset(p("InstrumentSans[wdth,wght].ttf"), path.join(OUT, "instrument-sans.woff2"), [
    `--unicodes=${LATIN}`,
  ]);
  subset(p("JetBrainsMono[wght].ttf"), path.join(OUT, "jetbrains-mono.woff2"), [
    `--unicodes=${MONO}`,
  ]);

  const chars = collectDisplayChars();
  const charsFile = path.join(CACHE, "display-chars.txt");
  fs.writeFileSync(charsFile, chars);
  console.log(`Noto Serif SC display glyphs: ${[...chars].length}`);

  for (const weight of [400, 700, 900]) {
    const inst = path.join(CACHE, `NotoSerifSC-${weight}.ttf`);
    execFileSync(
      "fonttools",
      ["varLib.instancer", p("NotoSerifSC[wght].ttf"), `wght=${weight}`, "-o", inst, "-q"],
      { stdio: ["ignore", "ignore", "inherit"] },
    );
    subset(inst, path.join(OUT, `noto-serif-sc-${weight}.woff2`), [`--text-file=${charsFile}`]);
  }

  for (const f of fs.readdirSync(OUT).sort()) {
    const size = fs.statSync(path.join(OUT, f)).size;
    console.log(`  ${f.padEnd(34)} ${(size / 1024).toFixed(1)} KB`);
  }
}

main();
