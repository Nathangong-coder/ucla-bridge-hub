// Checks every https link in src/lib/resources.ts actually loads.
// Usage: node scripts/check-links.mjs   (exits 1 if any link fails)
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../src/lib/resources.ts", import.meta.url), "utf8");

// Expand the `${RP}` / `${BUM}` / BBO_PRACTICE shorthands used in the file.
const consts = Object.fromEntries(
  [...src.matchAll(/const (\w+) = "(https:\/\/[^"]+)";/g)].map(([, k, v]) => [k, v]),
);
const expanded = src
  .replace(/`\$\{(\w+)\}([^`]*)`/g, (_, k, rest) => `"${consts[k]}${rest}"`)
  .replace(/href: (\w+),/g, (_, k) => `href: "${consts[k]}",`);

const urls = [...new Set([...expanded.matchAll(/"(https:\/\/[^"\s]+)"/g)].map((m) => m[1]))];

const check = async (url) => {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: ctrl.signal,
      headers: { "user-agent": "Mozilla/5.0 (link check)" },
    });
    return { url, status: res.status, ok: res.ok };
  } catch (e) {
    return { url, status: e.name === "AbortError" ? "timeout" : e.message, ok: false };
  } finally {
    clearTimeout(t);
  }
};

const results = await Promise.all(urls.map(check));
for (const r of results) console.log(`${r.ok ? "OK  " : "FAIL"} ${r.status}  ${r.url}`);
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} links OK`);
process.exit(failed.length ? 1 : 0);
