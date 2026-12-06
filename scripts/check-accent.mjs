// Every accent colour must come from the --coral tokens, so the colour a visitor picks
// in Settings reaches every button, outline and highlight (see DESIGN.md › Color).
// Flags a literal #FF7E7E or 255,126,126 outside the :root token definitions.
// A deliberate default (e.g. a script's fallback when the token is unreadable) is allowed
// when its line carries the comment "accent fallback".
// Run: node scripts/check-accent.mjs   (exit 1 when anything is found)
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dirs = ["assets/css", "assets/js"];
const literal = /#ff7e7e\b|255\s*,\s*126\s*,\s*126|255\s+126\s+126/i;

const files = [];
const walk = (d) => {
  for (const name of readdirSync(d)) {
    const p = join(d, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(css|js|mjs)$/.test(name)) files.push(p);
  }
};
dirs.forEach((d) => walk(join(root, d)));

const hits = [];
for (const file of files) {
  const lines = readFileSync(file, "utf8").split("\n");
  let depth = 0, rootDepth = -1;
  lines.forEach((line, i) => {
    if (file.endsWith(".css") && rootDepth < 0 && /^\s*:root\s*\{/.test(line)) rootDepth = depth;
    const inRoot = rootDepth >= 0;
    if (!inRoot && literal.test(line) && !/accent fallback/.test(line)) {
      hits.push(`${relative(root, file).replace(/\\/g, "/")}:${i + 1}  ${line.trim().slice(0, 110)}`);
    }
    if (file.endsWith(".css")) {
      depth += (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
      if (inRoot && depth <= rootDepth) rootDepth = -1;
    }
  });
}

if (hits.length) {
  console.log(`Accent colour hard-coded in ${hits.length} place(s); use the --coral tokens instead:`);
  hits.forEach((h) => console.log("  " + h));
  process.exit(1);
}
console.log("Accent check passed: every accent colour comes from the --coral tokens.");
