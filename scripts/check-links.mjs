// Validate the built site offline, including URLs emitted into the search index.
// When a Mote checkout is available, also check links into its main branch.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE } from "../content/site.mjs";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const mote = fileURLToPath(new URL("../../mote/", import.meta.url));
const checkSource = fs.existsSync(path.join(mote, "go.mod"));
const pages = new Map();
const errors = new Set();
for (const name of fs.readdirSync(dist, { recursive: true })) {
  if (!name.endsWith(".html")) continue;
  const html = fs.readFileSync(path.join(dist, name), "utf8");
  const url = "/" + name.split(path.sep).join("/").replace(/index\.html$/, "");
  const anchors = new Set();
  for (const [, id] of html.matchAll(/\sid="([^"]+)"/g)) {
    if (anchors.has(id)) errors.add(`${url} duplicate id: ${id}`);
    anchors.add(id);
  }
  pages.set(url, { html, anchors });
}

function check(from, href) {
  const url = new URL(href, SITE.url + from);
  if (url.origin !== SITE.url) {
    const match = href.match(/^https:\/\/github\.com\/zhimoe\/mote\/(?:tree|blob)\/main\/([^#?]+)/);
    if (match && checkSource && !fs.existsSync(path.join(mote, decodeURIComponent(match[1])))) {
      errors.add(`${from} → missing source: ${href}`);
    }
    return;
  }
  const target = decodeURIComponent(url.pathname);
  const page = pages.get(target);
  if (!page && !fs.existsSync(path.join(dist, target))) errors.add(`${from} → missing file: ${href}`);
  if (page && url.hash && !page.anchors.has(decodeURIComponent(url.hash.slice(1)))) {
    errors.add(`${from} → missing anchor: ${href}`);
  }
}

for (const [url, { html }] of pages) {
  for (const [, href] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) check(url, href);
}
const index = JSON.parse(fs.readFileSync(path.join(dist, "assets/search-index.json"), "utf8"));
for (const entry of index) check("/assets/search-index.json", entry.url);
if (errors.size) throw new Error([...errors].join("\n"));
console.log(`Verified ${pages.size} pages and ${index.length} search targets` +
  (checkSource ? " including links to the local Mote checkout" : ""));
