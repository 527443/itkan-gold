// Assembles index.html from src/shell.html + src/sections/*.html,
// and assets/css/sections.css from src/sections/*.css.
// Usage: node build.mjs
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const dir = join(root, "src", "sections");
const files = readdirSync(dir).sort();

const html = files
  .filter((f) => f.endsWith(".html"))
  .map((f) => readFileSync(join(dir, f), "utf8").trim())
  .join("\n\n");
const css = files
  .filter((f) => f.endsWith(".css"))
  .map((f) => `/* ${f} */\n${readFileSync(join(dir, f), "utf8").trim()}`)
  .join("\n\n");

const shell = readFileSync(join(root, "src", "shell.html"), "utf8");
const page = shell.replace("<!--SECTIONS-->", html);
writeFileSync(join(root, "index.html"), page);
writeFileSync(join(root, "assets", "css", "sections.css"), css + "\n");

// Report image references that do not exist on disk.
const missing = [...page.matchAll(/(?:src|content)="(assets\/img\/[^"]+)"/g)]
  .map((m) => m[1])
  .filter((p) => !existsSync(join(root, p)));
console.log(`built index.html from ${files.filter((f) => f.endsWith(".html")).length} sections`);
if (missing.length) {
  console.error("missing images:", [...new Set(missing)]);
  process.exitCode = 1;
}
