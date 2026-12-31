import { readFileSync, readdirSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
const root = "dist/",
  origin = "https://www.bsntech.co.kr";
const read = (f) => readFileSync(root + f, "utf8");
const files = readdirSync(root, { recursive: true })
  .filter((f) => f.endsWith(".html"))
  .map((x) => x.replaceAll("\\", "/"));
const locs = new Set(
  [...read("sitemap-0.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]),
);
const titles = new Set(),
  links = new Map();
let count = 0;
for (const f of files) {
  const html = read(f),
    url = origin + "/" + f.replace(/index\.html$/, "");
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  assert(title && !titles.has(title), "중복 또는 누락된 제목 " + f);
  titles.add(title);
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, f);
  assert(html.includes('name="description"'), f);
  assert(
    !/drive\.google\.com|docs\.google\.com|시안에서는|localhost:/.test(
      html,
    ),
    f,
  );
  const privatePage = ["thanks/index.html", "404.html"].includes(f);
  assert.equal(locs.has(url), !privatePage, url);
  if (privatePage) assert(html.includes("noindex"), f);
  else assert(html.includes('rel="canonical" href="' + url + '"'), f);
  const edges = [];
  for (const [, v] of html.matchAll(/\s(?:href|src|action)="([^"]+)"/g)) {
    const u = new URL(v, url);
    if (u.origin !== origin) continue;
    const target =
      u.pathname.slice(1) + (u.pathname.endsWith("/") ? "index.html" : "");
    assert(existsSync(root + target), f + " → " + v);
    if (u.hash)
      assert(
        read(target).includes('id="' + u.hash.slice(1) + '"'),
        f + " → " + v,
      );
    if (target.endsWith(".html")) edges.push(target);
    if (u.pathname === "/contact/" && u.searchParams.has("topic"))
      assert(
        read("contact/index.html").includes(
          'value="' + u.searchParams.get("topic") + '"',
        ),
        v,
      );
    count++;
  }
  links.set(f, edges);
}
const seen = new Set(["index.html"]);
for (const file of seen)
  for (const child of links.get(file) || []) seen.add(child);
for (const f of files)
  if (f !== "404.html") assert(seen.has(f), "고립된 페이지 " + f);
assert.equal(locs.size, files.length - 2);
for (const token of [
  'data-netlify="true"',
  'netlify-honeypot="website"',
  'name="form-name"',
  'name="agree"',
  'action="/thanks/"',
])
  assert(read("contact/index.html").includes(token), token);
for (const entry of read("_redirects").trim().split("\n"))
  assert(existsSync(root + entry.split(" ")[1].slice(1) + "index.html"), entry);
console.log(
  "PASS",
  files.length,
  "HTML",
  locs.size,
  "sitemap URLs",
  count,
  "local links/assets",
);
