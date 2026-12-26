// Build the self-hosted, subsetted WOFF2 fonts into public/assets/fonts.
// Usage: node scripts/build-fonts.mjs
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "public", "assets", "fonts");
const CACHE = path.join(os.tmpdir(), "mote-fonts");

const SOURCES = {
  "InstrumentSans[wdth,wght].ttf":
    "https://raw.githubusercontent.com/google/fonts/main/ofl/instrumentsans/InstrumentSans%5Bwdth%2Cwght%5D.ttf",
  "JetBrainsMono[wght].ttf":
    "https://raw.githubusercontent.com/google/fonts/main/ofl/jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf",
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
  subset(p("InstrumentSans[wdth,wght].ttf"), path.join(OUT, "instrument-sans.woff2"), [
    `--unicodes=${LATIN}`,
  ]);
  subset(p("JetBrainsMono[wght].ttf"), path.join(OUT, "jetbrains-mono.woff2"), [
    `--unicodes=${MONO}`,
  ]);

  for (const f of fs.readdirSync(OUT).sort()) {
    const size = fs.statSync(path.join(OUT, f)).size;
    console.log(`  ${f.padEnd(34)} ${(size / 1024).toFixed(1)} KB`);
  }
}

main();
